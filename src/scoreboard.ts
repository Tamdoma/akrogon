import { z } from 'zod';
import { attemptRecordSchema, readAttempts } from './attempts';
import { readGlobal, requireRepo, type Repo } from './config';
import { readLog, type LogRecord } from './log';
import { readVerifyRuns, type VerifyRun } from './verify';

type AttemptRecord = z.infer<typeof attemptRecordSchema>;

const DAY_MS: number = 24 * 60 * 60000;

type Window = { lo: number; hi: number };

// --since is the UTC midnight of its day inclusive; the window ends before the UTC midnight after
// --until, or never ends when --until is absent.
export function windowOf(since: string, until: string | undefined): Window {
  return {
    lo: Date.parse(`${since}T00:00:00.000Z`),
    hi: until === undefined ? Infinity : Date.parse(`${until}T00:00:00.000Z`) + DAY_MS,
  };
}

function inside(stamp: number, window: Window): boolean {
  return stamp >= window.lo && stamp < window.hi;
}

function pct(k: number, n: number): string {
  return `${k} of ${n} (${((100 * k) / n).toFixed(1)}%)`;
}

type LeafCounts = { slug: string; review: number; merge: number; pairs: number; trips: number; ts: string };

// One merged leaf is one `to: merged` row in the window. Its rounds are the log rows of its slug
// after that slug's previous `to: merged` row and before this merge row, in file order, with `from`
// in {check.review, merge} and `to` in {check.repair, check.fix}; the round's source is its `from`.
// The same pass counts the leaf's B pair repairs (pairs rows inside the window) and A trips (rows
// into check.fix), a `failed -> check.fix` resumption after a failure out of check.fix collapsing
// into the open trip instead of counting again.
function leafRounds(log: LogRecord[], window: Window): LeafCounts[] {
  const pending = new Map<
    string,
    { review: number; merge: number; pairs: number; trips: number; failedFromFix: boolean }
  >();
  const leaves: LeafCounts[] = [];
  const empty = (): { review: number; merge: number; pairs: number; trips: number; failedFromFix: boolean } => ({
    review: 0,
    merge: 0,
    pairs: 0,
    trips: 0,
    failedFromFix: false,
  });
  for (const { record } of log) {
    if (record.to === 'merged') {
      const counts = pending.get(record.slug) ?? empty();
      if (inside(Date.parse(record.ts), window))
        leaves.push({
          slug: record.slug,
          review: counts.review,
          merge: counts.merge,
          pairs: counts.pairs,
          trips: counts.trips,
          ts: record.ts,
        });
      pending.set(record.slug, empty());
      continue;
    }
    const counts = pending.get(record.slug) ?? empty();
    if (
      (record.from === 'check.review' || record.from === 'merge') &&
      (record.to === 'check.repair' || record.to === 'check.fix')
    ) {
      if (record.from === 'check.review') counts.review += 1;
      else counts.merge += 1;
    }
    if (record.pairs !== undefined && inside(Date.parse(record.ts), window)) counts.pairs += record.pairs;
    if (record.to === 'failed') counts.failedFromFix = record.from === 'check.fix';
    else if (record.from === 'failed') {
      const resumption: boolean = record.to === 'check.fix' && counts.failedFromFix;
      counts.failedFromFix = false;
      if (record.to === 'check.fix' && !resumption) counts.trips += 1;
    } else if (record.to === 'check.fix') counts.trips += 1;
    pending.set(record.slug, counts);
  }
  return leaves;
}

function roundsLines(log: LogRecord[], window: Window): string[] {
  const leaves: LeafCounts[] = leafRounds(log, window);
  if (leaves.length === 0)
    return ['repair rounds: no data', 'b pair repairs: no data', 'a trips per merged leaf: no data'];
  const n: number = leaves.length;
  const review: number = leaves.reduce((sum, leaf) => sum + leaf.review, 0);
  const merge: number = leaves.reduce((sum, leaf) => sum + leaf.merge, 0);
  const none: number = leaves.filter((leaf) => leaf.review + leaf.merge === 0).length;
  const line = (label: string, rounds: number): string =>
    `${label}: ${rounds} rounds across ${n} leaves, ${(rounds / n).toFixed(2)} per leaf`;
  const lines: string[] = [
    line('repair rounds', review + merge),
    line('  from review', review),
    line('  from merge', merge),
    `  leaves with no round: ${pct(none, n)}`,
  ];
  const withPairs: LeafCounts[] = leaves.filter((leaf) => leaf.pairs > 0);
  const totalPairs: number = withPairs.reduce((sum, leaf) => sum + leaf.pairs, 0);
  lines.push(`b pair repairs: ${totalPairs} pairs across ${withPairs.length} leaves with pairs`);
  for (const leaf of withPairs) lines.push(`  ${leaf.slug} merged ${leaf.ts}: ${leaf.pairs} pairs`);
  const totalTrips: number = leaves.reduce((sum, leaf) => sum + leaf.trips, 0);
  lines.push(`a trips per merged leaf: ${totalTrips} trips across ${n} merged leaves`);
  for (const leaf of leaves) lines.push(`  ${leaf.slug}: ${leaf.trips} trips`);
  return lines;
}

// One run counts when it is merge-scope, completed, setup 0, holds no compares, windows by its start
// and keeps at least one command neither reused nor blocked. A command's first run is red when its
// exit is non-zero or it holds a rerun (the rerun leg records the first leg's failure); a run is
// first-run red, final red or rescued on any counted command, rescued being first-red and not final.
function verifyMeasures(
  runs: VerifyRun[],
  window: Window,
): { first: number; final: number; rescued: number; n: number } {
  let first: number = 0;
  let final: number = 0;
  let rescued: number = 0;
  let n: number = 0;
  for (const run of runs) {
    if (
      run.scope !== 'merge' ||
      run.compares !== undefined ||
      run.end === undefined ||
      run.setup !== 0 ||
      !inside(Date.parse(run.start), window)
    )
      continue;
    const counted: VerifyRun['commands'] = run.commands.filter(
      (command) => command.reused === undefined && command.blocked === undefined,
    );
    if (counted.length === 0) continue;
    n += 1;
    const firstRed: boolean = counted.some((command) => command.exit !== 0 || command.rerun !== undefined);
    const finalRed: boolean = counted.some((command) => command.exit !== 0);
    if (firstRed) first += 1;
    if (finalRed) final += 1;
    if (firstRed && !finalRed) rescued += 1;
  }
  return { first, final, rescued, n };
}

// The row time of one ledger row: `ts` for log rows, `start` for verify runs, `start` else `end` for
// attempt rows, the same stamp that windows the row.
function attemptStamp(row: AttemptRecord): string {
  return row.start ?? row.end;
}

export async function scoreboardCommand(cwd: string, since: string, until: string | undefined): Promise<void> {
  const repo: Repo = await requireRepo(readGlobal(), cwd);
  const window: Window = windowOf(since, until);
  const log: LogRecord[] = readLog(repo.root);
  const runs: VerifyRun[] = readVerifyRuns(repo);
  const attempts: AttemptRecord[] = readAttempts(repo);
  const lines: string[] = [`window: ${since} .. ${until ?? 'open'}`];
  lines.push(...roundsLines(log, window));
  const measure: { first: number; final: number; rescued: number; n: number } = verifyMeasures(runs, window);
  if (measure.n === 0)
    lines.push(
      'merge verify first-run red: no data',
      'merge verify final red: no data',
      'merge verify rescued: no data',
    );
  else {
    lines.push(`merge verify first-run red: ${pct(measure.first, measure.n)}`);
    lines.push(`merge verify final red: ${pct(measure.final, measure.n)}`);
    lines.push(`merge verify rescued: ${pct(measure.rescued, measure.n)}`);
  }
  const rows: AttemptRecord[] = attempts.filter((row) => inside(Date.parse(attemptStamp(row)), window));
  if (rows.length === 0) lines.push('merge attempts red: no data');
  else {
    const red: AttemptRecord[] = rows.filter((row) => row.outcome === 'red' || row.outcome === 'ejected');
    lines.push(`merge attempts red: ${pct(red.length, rows.length)}`);
    const causes = new Map<string, number>();
    for (const row of red) {
      const cause: string = row.cause ?? 'unknown';
      causes.set(cause, (causes.get(cause) ?? 0) + 1);
    }
    for (const [cause, count] of [...causes].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])))
      lines.push(`  cause ${cause}: ${count} of ${red.length} red rows (${((100 * count) / red.length).toFixed(1)}%)`);
  }
  lines.push('attempt rows are retained rows');
  const earliest = (rows2: string[]): string => (rows2.length === 0 ? 'empty' : rows2[0]);
  lines.push(`earliest log row: ${earliest(log.map(({ record }) => record.ts))}`);
  lines.push(`earliest verify run: ${earliest(runs.map((run) => run.start))}`);
  lines.push(`earliest attempt row: ${earliest(attempts.map(attemptStamp))}`);
  console.log(lines.join('\n'));
}
