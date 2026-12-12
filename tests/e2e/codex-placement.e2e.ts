// Criterion 7, attended paid placement run under the leaf grant: one real codex seat started in an
// hc terminal at folder X with -C <dir>, one prompt, then the guard's placement for its own pid alone.
// Run: akrogon run-check --name codex-placement -- env AKROGON_SESSIONS=1 AKROGON_E2E=placement
//      AKROGON_E2E_ROOT=<leaf temp> AKROGON_E2E_OUT=<leaf>/implementation/codex-placement
//      bun test ./tests/e2e/codex-placement.e2e.ts
import { test, expect } from 'bun:test';
import { existsSync, mkdirSync, readFileSync, readdirSync, readlinkSync, statSync, type Dirent } from 'node:fs';
import { basename, resolve } from 'node:path';
import { z } from 'zod';
import { codexPlacements } from '../../src/transcript';
import { command } from '../../src/shell';
import { answerTrust, engine, realHome, required, reservedSessions, startTier, stopTier, type Tier } from './tier';

const prompt: string = 'Reply with exactly: placed';
const model: string = 'gpt-6.1-sol';

const terminalSchema = z
  .object({
    address: z.string(),
    state: z.string(),
    turn: z.number(),
    cwd: z.string().default(''),
    pid: z.number().int().nullable().default(null),
    foreground: z.object({ pid: z.number().int() }).passthrough().nullable().default(null),
    labels: z.record(z.string(), z.string()),
    status: z.object({ state: z.string() }).passthrough().nullable(),
  })
  .passthrough();
type Seen = z.infer<typeof terminalSchema>;

async function seat(tier: Tier, slug: string): Promise<Seen> {
  const listed = z
    .object({ terminals: z.array(terminalSchema) })
    .parse(await tier.rpc('terminal.list', { labels: { 'akrogon.leaf': slug } }));
  expect(listed.terminals.filter((t) => t.state === 'live')).toHaveLength(1);
  return listed.terminals.filter((t) => t.state === 'live')[0];
}

async function liveSeat(tier: Tier, slug: string): Promise<string | null> {
  const live = z
    .object({ terminals: z.array(terminalSchema) })
    .parse(await tier.rpc('terminal.list', { labels: { 'akrogon.leaf': slug } }))
    .terminals.filter((t) => t.state === 'live');
  return live.length === 1 ? live[0].address : null;
}

// Bounded by hc's own wait (event-driven), never a sleep.
async function turnEnded(tier: Tier, address: string, turn: number): Promise<void> {
  for (let attempt: number = 0; attempt < 10; attempt += 1) {
    const current = terminalSchema.parse(JSON.parse((await tier.hc(['get', '--json', address])).stdout));
    if (current.turn >= turn && current.status?.state !== 'working') return;
    await tier.hc(['wait', address, '--timeout', '60']);
  }
  throw new Error(`${address} did not finish turn ${turn}`);
}

function refusedCode(read: () => unknown): string {
  try {
    read();
    return 'readable';
  } catch (error) {
    return (error as NodeJS.ErrnoException).code ?? 'unknown';
  }
}

// The codex pid alone among the seat pids: the one holding a thread-writer lock.
function codexHolder(seen: Seen): { pid: number; thread: string } {
  const folder: string = resolve(realHome, '.codex', 'thread-writer-locks');
  const pids: number[] = [...new Set([seen.pid, seen.foreground?.pid ?? null].filter((p): p is number => p !== null))];
  const matches = pids.flatMap((pid: number) => {
    const inodes: Set<string | undefined> = new Set(
      readFileSync('/proc/locks', 'utf8')
        .split('\n')
        .flatMap((line: string): (string | undefined)[] => {
          const f: string[] = line.split(/\s+/).filter(Boolean);
          return f[1] === 'FLOCK' && f[3] === 'WRITE' && Number(f[4]) === pid ? [f[5].split(':')[2]] : [];
        }),
    );
    return readdirSync(folder)
      .filter((name: string) => inodes.has(String(statSync(resolve(folder, name)).ino)))
      .map((name: string) => ({ pid, thread: basename(name, '.lock') }));
  });
  expect(matches).toHaveLength(1);
  return matches[0];
}

const rolloutRecord = z
  .object({
    type: z.string(),
    timestamp: z.string().optional(),
    payload: z
      .object({ id: z.string().optional(), timestamp: z.string().optional(), cwd: z.string().optional() })
      .passthrough()
      .optional(),
  })
  .passthrough();
type RolloutRecord = z.infer<typeof rolloutRecord>;

function threadRollout(thread: string): { path: string; records: RolloutRecord[] } {
  const found: string[] = [];
  const walk = (folder: string): void => {
    for (const entry of readdirSync(folder, { withFileTypes: true }) as Dirent[]) {
      const path: string = resolve(folder, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile() && entry.name.startsWith('rollout-') && entry.name.endsWith(`-${thread}.jsonl`))
        found.push(path);
    }
  };
  walk(resolve(realHome, '.codex', 'sessions'));
  expect(found).toHaveLength(1);
  const records: RolloutRecord[] = readFileSync(found[0], 'utf8')
    .split('\n')
    .filter((line: string) => line.trim() !== '')
    .map((line: string): RolloutRecord => rolloutRecord.parse(JSON.parse(line) as unknown));
  return { path: found[0], records };
}

test('real codex at -C places its own pid at that folder and not at the terminal folder', async () => {
  expect(required('AKROGON_E2E')).toBe('placement');
  const e2eRoot: string = required('AKROGON_E2E_ROOT');
  required('AKROGON_E2E_OUT');
  reservedSessions(1);
  const kind: string = 'placement';
  const slug: string = 'akr-e2e-engine-placement';
  const dir: string = resolve(e2eRoot, `${engine.name}-${kind}-dir`);
  const harnesses: Record<string, string> = {
    codex: `codex --no-daemon -m {model} -c model_reasoning_effort={effort} -a never -s danger-full-access -C ${dir}`,
  };
  let tier: Tier | undefined;
  try {
    tier = await startTier(engine, kind, harnesses, {
      a: { harness: 'codex', model, effort: 'low' },
      b: { harness: 'codex', model, effort: 'low' },
      consultant: { harness: 'codex', model, effort: 'low' },
    });
    process.env.XDG_RUNTIME_DIR = tier.runtime;
    process.env.CODEX_HOME = resolve(realHome, '.codex');
    mkdirSync(dir, { recursive: true });
    await command(['git', 'init', '-b', 'main', dir]);
    await command(['git', 'config', 'user.email', 'e2e@example.invalid'], dir);
    await command(['git', 'config', 'user.name', 'e2e'], dir);
    await Bun.write(resolve(dir, 'file'), 'x\n');
    await command(['git', 'add', '.'], dir);
    await command(['git', 'commit', '-m', 'e2e'], dir);
    const path: string = resolve(tier.root, 'issues/open/e2e', slug);
    mkdirSync(path, { recursive: true });
    await Bun.write(
      resolve(path, 'state.yaml'),
      Bun.YAML.stringify({ slug, phase: 'plan.synthesis', created: '2026-11-07', repo: 'akre2e', 'blocked-by': [] }),
    );
    const starting = tier.akrogon(['seat', slug, 'A', '--task', prompt]);
    const liveTier: Tier = tier;
    await answerTrust(liveTier, 'codex', () => liveSeat(liveTier, slug), 'Trust and continue', starting);
    const started = await starting;
    tier.record('codex-start.txt', `${started.stdout}\n${started.stderr}`);
    expect(started.code).toBe(0);
    const first = await seat(tier, slug);
    await turnEnded(tier, first.address, 1);
    const seen: Seen = await seat(tier, slug);
    const holder = codexHolder(seen);
    const codes = {
      cwd: refusedCode((): string => readlinkSync(`/proc/${holder.pid}/cwd`)),
      fd: refusedCode((): string[] => readdirSync(`/proc/${holder.pid}/fd`)),
    };
    const comm: string = readFileSync(`/proc/${holder.pid}/comm`, 'utf8').trim();
    const rollout = threadRollout(holder.thread);
    const meta: RolloutRecord | undefined = rollout.records.find((record) => record.type === 'session_meta');
    const contexts: RolloutRecord[] = rollout.records.filter((record) => record.type === 'turn_context');
    const placed: string[] | null = codexPlacements(holder.pid);
    const evidence = {
      seatCwd: seen.cwd,
      dir,
      pid: holder.pid,
      thread: holder.thread,
      comm,
      codes,
      rollout: rollout.path,
      sessionMetaCwd: meta?.payload?.cwd ?? null,
      sessionMetaTimestamp: meta?.payload?.timestamp ?? null,
      turnContextCwds: contexts.map((record) => record.payload?.cwd ?? null),
      placed,
    };
    tier.record('codex-placement.txt', evidence);
    expect(seen.cwd).not.toBe(dir);
    expect(dir.startsWith(`${seen.cwd}/`)).toBe(false);
    expect(['EACCES', 'EPERM']).toContain(codes.cwd);
    expect(['EACCES', 'EPERM']).toContain(codes.fd);
    expect(comm).toBe('codex');
    expect(meta?.payload?.cwd).toBe(dir);
    expect(Number.isNaN(Date.parse(meta?.payload?.timestamp ?? ''))).toBe(false);
    expect(contexts.length).toBeGreaterThanOrEqual(1);
    expect(contexts[contexts.length - 1]?.payload?.cwd).toBe(dir);
    expect(placed).toEqual([dir]);
  } finally {
    if (tier !== undefined) {
      const left: string[] = await stopTier(tier, [dir]);
      tier.record('absence.txt', JSON.stringify({ left, dirExists: existsSync(dir) }));
      expect(left).toEqual([]);
    }
  }
}, 1_800_000);
