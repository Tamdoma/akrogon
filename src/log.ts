import { appendFileSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { z } from 'zod';
import { base, type Repo } from './config';
import { trackingRef } from './preflight';
import { command } from './shell';
import { transcriptFor } from './transcript';
import { type State } from './state';
import { historicalPhaseSchema, slotSchema, verdictSchema, type Slot } from './routing';

export const logSchema = z.object({
  ts: z.iso.datetime(),
  repo: z.string(),
  slug: z.string(),
  from: historicalPhaseSchema,
  to: historicalPhaseSchema,
  slot: slotSchema.nullable(),
  attempts: z.object({
    A: z.number().int().nonnegative(),
    B: z.number().int().nonnegative(),
    C: z.number().int().nonnegative().optional(),
    D: z.number().int().nonnegative().optional(),
  }),
  fix_rounds: z.number().int().nonnegative(),
  verdict: z.object({
    A: verdictSchema.optional(),
    B: verdictSchema.optional(),
    C: verdictSchema.optional(),
    D: verdictSchema.optional(),
  }),
  harden_drop: z.string().optional(),
  head: z.string(),
  diff: z.string(),
  session: z.string().nullable(),
});
export type LogRecord = { record: z.infer<typeof logSchema>; text: string };

export function readLog(root: string): LogRecord[] {
  const issues: string = resolve(root, 'issues');
  if (!readdirSync(issues).includes('log.jsonl')) return [];
  const content: string = readFileSync(resolve(issues, 'log.jsonl'), 'utf8').replace(/(?:\r?\n)+$/, '');
  return content === '' ? [] : content.split('\n').map((text) => ({ record: logSchema.parse(JSON.parse(text)), text }));
}

// Slugs with a to: merged row: the merged-leaf evidence that survives prune's deletion of the
// closed folder, so dependency readers and name reservation keep treating a cut slug as merged.
export function mergedSlugs(root: string): Set<string> {
  return new Set(
    readLog(root)
      .filter(({ record }) => record.to === 'merged')
      .map(({ record }) => record.slug),
  );
}

export async function logMove(repo: Repo, before: State, after: State, slot: Slot | null): Promise<void> {
  const cwd: string = after.worktree ?? repo.root;
  const noCheckout: boolean = after.worktree === undefined && after.harden !== undefined;
  const head: string = await command(['git', 'rev-parse', noCheckout ? `refs/heads/${after.slug}` : 'HEAD'], cwd);
  const range: string = noCheckout ? `${trackingRef(repo)}...${head}` : await base(repo, cwd);
  const diff: string = await command(['git', 'diff', '--shortstat', range], cwd);
  const seat: { session: string; address: string } | undefined = slot === null ? undefined : before.seat[slot];
  // The session field is diagnostic only: an hc failure must not fail a move that already committed.
  const session: string | null =
    seat === undefined
      ? null
      : await transcriptFor(seat).catch((error: unknown) => {
          console.warn(
            JSON.stringify({
              warning: 'transcript lookup failed',
              slug: after.slug,
              error: error instanceof Error ? error.message : String(error),
            }),
          );
          return null;
        });
  appendFileSync(
    resolve(repo.root, 'issues/log.jsonl'),
    JSON.stringify({
      ts: new Date().toISOString(),
      repo: repo.name,
      slug: after.slug,
      from: before.phase,
      to: after.phase,
      slot,
      harden_drop: before.phase === 'harden' ? after.harden?.dropped : undefined,
      attempts: before.attempts,
      fix_rounds: after.fix_rounds,
      verdict: before.verdict,
      head,
      diff,
      session,
      ...(after.failure === undefined ? {} : { failure: after.failure }),
    }) + '\n',
  );
}
