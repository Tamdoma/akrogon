#!/usr/bin/env bun
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { readRepo, type Repo } from '../../../src/config';
import { repoSpace, type Seen, type SpaceResolution } from '../../../src/hc';
import { isPaused } from '../../../src/pause';
import { leafSeats, type Seats } from '../../../src/reconcile';
import { transcriptFor } from '../../../src/transcript';
import {
  repoInventory,
  RepoMismatchError,
  type Inventory,
  type Leaf,
  type LeafFailure,
  type State,
} from '../../../src/state';
import { requiredSlots } from '../../../src/routing';
import { resolveRepoKey } from './repo';

// A finished seat or hc's keep shell (a lost program, status cleared) is absent; a live seat that never
// reported prints unknown.
function statusWord(t: Seen | undefined): string {
  if (t === undefined || t.state === 'finished' || (t.keep && t.status === null)) return '-';
  return t.status === null ? 'unknown' : t.status.state;
}

async function logPath(session: string, address: string): Promise<string> {
  const path: string | null = await transcriptFor({ session, address });
  return path !== null && existsSync(path) ? path : '-';
}

function ageSuffix(value: string | undefined, now: number): string {
  if (value === undefined) return '';
  const parsed: number = Date.parse(value);
  if (Number.isNaN(parsed)) return '';
  let diff: number = now - parsed;
  if (diff < 0) diff = 0;
  const h: number = Math.floor(diff / 3600000);
  const m: number = Math.floor((diff % 3600000) / 60000);
  return ` busy=${h}h${String(m).padStart(2, '0')}m`;
}

async function formatLeaf(leaf: Leaf, session: string, repo: Repo, now: number): Promise<string> {
  const s: State = leaf.state;
  const seats: Seats = await leafSeats(session, repo, s);
  const field = async (slot: 'A' | 'B' | 'C'): Promise<string> => {
    const address: string = s.seat[slot]?.address ?? '-';
    const status: string = statusWord(seats[slot]);
    const log: string = status === 'working' ? ` log${slot}=${await logPath(session, address)}` : '';
    return `${slot}=${address}/${status}${ageSuffix(s.busy_since[slot], now)}${log}`;
  };
  const notified: string = (['A', 'B', 'C'] as const)
    .filter((seat) => s.busy_notified[seat] !== undefined)
    .join(',');
  // C shows beside A and B only where a C visit or seat is in play, and waits= then names
  // every required seat that still owes a report (plan D7); other leaves keep their line.
  const required: readonly string[] = requiredSlots(s.phase, s.fix_rounds, s.direct === true ? 'direct' : 'lifecycle', s.c_recipe !== undefined);
  const hasC: boolean = s.c_recipe !== undefined || s.seat.C !== undefined || required.includes('C');
  const waits: string[] = (hasC || s.seat.C !== undefined
    ? [...required, ...(s.seat.C !== undefined && !required.includes('C') ? ['C'] : [])]
    : required
  ).filter((seat) => !s.done.includes(seat as 'A' | 'B' | 'C'));
  const attempts: string = `A${s.attempts.A},B${s.attempts.B}${hasC ? `,C${s.attempts.C ?? 0}` : ''}`;
  const base: string = `slug=${s.slug} phase=${s.phase} attempts=${attempts} blocked=${s['blocked-by'].join(',')} ${await field('A')} ${await field('B')}${hasC ? ` ${await field('C')}` : ''} notified=${notified}${hasC ? ` waits=${waits.length === 0 ? '-' : waits.join(',')}` : ''}`;
  if (s.phase !== 'failed') return base;
  if (s.failure === undefined) return `${base} failed=unknown`;
  return `${base} failed=${s.failure.cause}@${s.failure.phase} delivery=${s.failure.delivery ?? '-'} reason="${s.failure.reason}"`;
}

async function main(): Promise<void> {
  const root: string | undefined = process.argv[2];
  if (root === undefined || process.argv.length !== 3) {
    console.error('Usage: observe.ts <root>');
    process.exit(1);
  }
  const akrogonBin: string = process.env.OBSERVE_AKROGON ?? 'akrogon';
  const { repo: repoKey } = await resolveRepoKey(root, akrogonBin);
  const repo: Repo = readRepo(repoKey, root);
  const resolved: SpaceResolution = await repoSpace(repo);
  if (!resolved.ok) throw new Error(resolved.reason);
  const paused: boolean = isPaused(repoKey);
  console.log(`session=${resolved.session}`);
  console.log(`paused=${paused}`);
  if (paused) return;
  const inv: Inventory = repoInventory({ name: repoKey, root }, ['open']);
  const leaves: Leaf[] = inv.leaves;
  const failures: LeafFailure[] = [
    ...inv.unreadable.map((f): LeafFailure => ({
      path: resolve(f.path, 'state.yaml'),
      error: f.error.replaceAll('\n', ' '),
    })),
    ...inv.foreign.map((f): LeafFailure => ({
      path: resolve(f.path, 'state.yaml'),
      error: new RepoMismatchError(f.path, f.stored, repoKey).message,
    })),
    ...inv.unknown.map((f): LeafFailure => ({ path: f.path, error: f.error.replaceAll('\n', ' ') })),
  ].sort((a, b) => a.path.localeCompare(b.path));
  const reportFailures = (): void => {
    for (const failure of failures) console.log(`unreadable=${failure.path} error=${failure.error}`);
  };
  if (leaves.length === 0) {
    reportFailures();
    return;
  }
  const now: number = Date.now();
  const sorted: Leaf[] = [...leaves].sort((a, b) => a.state.slug.localeCompare(b.state.slug));
  for (const leaf of sorted) {
    console.log(await formatLeaf(leaf, resolved.session, repo, now));
  }
  reportFailures();
}

if (import.meta.main) {
  try {
    await main();
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}
