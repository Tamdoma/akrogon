import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import { z } from 'zod';
import { globalHome } from './config';
import { procRoot, runUnitBase, sliceUnit, stopRunUnits, unitPopulated, type RunUnit } from './scope';
import { CommandError } from './shell';
import { withLock } from './state';
import { listPassRecords, passLive } from './verify-pass';

export interface AdmissionHolder {
  repo: string;
  leaf: string;
  check: string;
  run: string;
  slice: string;
  scope: string;
  unit: string;
  full: boolean;
  attempt?: string;
  land?: true;
}

export type Admission =
  | {
      kind: 'held';
      token: string;
      wait_ms: number;
      record_path: string;
      claim: Pick<RunRecord, 'boot_id' | 'pid' | 'start_time' | 'slice' | 'unit' | 'run'>;
      end: () => Promise<void>;
    }
  | { kind: 'nested'; token: string };

export const recordSchema = z.object({
  token_hash: z.string(),
  pid: z.number().int(),
  start_time: z.string(),
  boot_id: z.string(),
  repo: z.string(),
  leaf: z.string(),
  check: z.string(),
  state: z.enum(['waiting', 'live', 'ended', 'cancelled']),
  run: z.string(),
  slice: z.string(),
  scope: z.string(),
  unit: z.string(),
  full: z.boolean().default(false),
  attempt: z.string().optional(),
  land: z.literal(true).optional(),
  cancel: z.literal(true).optional(),
  since: z.iso.datetime(),
});
export type RunRecord = z.infer<typeof recordSchema>;

const runsDir = (): string => resolve(globalHome(), 'runs');
export const bootId = (): string => readFileSync('/proc/sys/kernel/random/boot_id', 'utf8').trim();

// The state-home move takes the home's admission.lock exclusively, so no
// admission straddles it: each one lands wholly in the old home or the new.
export async function withAdmissionLock<T>(action: () => Promise<T>): Promise<T> {
  return withLock(resolve(globalHome(), 'admission.lock'), action, 'shared');
}

// Field 22 of /proc/<pid>/stat. The command name in field 2 may hold spaces, so split after the last ')'.
function startTime(pid: number): string {
  const stat: string = readFileSync(`/proc/${pid}/stat`, 'utf8');
  return stat.slice(stat.lastIndexOf(')') + 2).split(' ')[19];
}

export function liveStartTime(pid: number): string | undefined {
  try {
    return startTime(pid);
  } catch (error) {
    // ESRCH: the process exited between the open and the read.
    const code: string | undefined = (error as NodeJS.ErrnoException).code;
    if (code === 'ENOENT' || code === 'ESRCH') return undefined;
    throw error;
  }
}

const recordPath = (hash: string): string => resolve(runsDir(), `${hash}.yaml`);

function writeRecord(record: RunRecord): void {
  const path: string = recordPath(record.token_hash);
  const temp: string = `${path}.${process.pid}.tmp`;
  writeFileSync(temp, Bun.YAML.stringify(record));
  renameSync(temp, path);
}

function readRecord(path: string): RunRecord | undefined {
  try {
    return recordSchema.parse(Bun.YAML.parse(readFileSync(path, 'utf8')));
  } catch {
    return undefined;
  }
}

const writerLive = (record: Pick<RunRecord, 'pid' | 'start_time'>): boolean =>
  liveStartTime(record.pid) === record.start_time;

// The guard or the scope still holds a process. The scope requires its guard, so a scope launch
// still pending after its writer died can only start while the guard lives. The guard is read
// first: once it reads empty, any scope that started before it emptied shows in the scope read.
export const unitsPopulated = (record: Pick<RunRecord, 'slice' | 'unit' | 'run'>): boolean =>
  unitPopulated(record.slice, `${runUnitBase(record.run)}-guard.service`) || unitPopulated(record.slice, record.unit);

// A record is live while its writer lives or while its scope or guard still holds a process, so
// work left draining after the writer ends holds what the run held, however its stop went.
export const ownLive = (
  record: Pick<RunRecord, 'boot_id' | 'pid' | 'start_time' | 'slice' | 'unit' | 'run'>,
  boot: string,
): boolean => record.boot_id === boot && (writerLive(record) || unitsPopulated(record));

// A land hold also stays live while a verify pass or a check run of its leaf still runs, so its line
// outlasts a land service stopped before them. Leaf, not attempt: a land that joins a live pass
// carries no attempt in the join key. Each run counts by its own process only, never through a hold.
const live = (record: RunRecord, boot: string): boolean =>
  ownLive(record, boot) ||
  (record.land === true &&
    (listPassRecords().some(
      ({ record: pass }) => pass.repo === record.repo && pass.caller.slug === record.leaf && passLive(pass),
    ) ||
      readdirSync(runsDir())
        .filter((name) => name.endsWith('.yaml'))
        .some((name) => {
          const run: RunRecord | undefined = readRecord(resolve(runsDir(), name));
          return (
            run !== undefined &&
            run.land !== true &&
            run.state === 'live' &&
            run.repo === record.repo &&
            run.leaf === record.leaf &&
            ownLive(run, boot)
          );
        })));

// A run named in its repo's `full` list counts as nested only under a run that
// itself holds its repo's line or a land run of its repo: under any other run
// it takes its own turn.
function nested(token: string, repo: string, full: boolean): boolean {
  const hash: string = createHash('sha256').update(token).digest('hex');
  const record: RunRecord | undefined = readRecord(recordPath(hash));
  return (
    record !== undefined &&
    record.token_hash === hash &&
    record.state === 'live' &&
    (((record.full || record.attempt !== undefined) && record.repo === repo) || !full) &&
    live(record, bootId())
  );
}

export function liveRuns(): RunRecord[] {
  const dir: string = runsDir();
  if (!existsSync(dir)) return [];
  const boot: string = bootId();
  return readdirSync(dir)
    .filter((name) => name.endsWith('.yaml'))
    .flatMap((name) => {
      const record: RunRecord | undefined = readRecord(resolve(dir, name));
      return record !== undefined && (record.state === 'live' || record.state === 'waiting') && live(record, boot)
        ? [record]
        : [];
    });
}

// A live land record holds its repo: a run of that repo that arrived after it
// and carries no attempt or another one waits until it ends.
function holds(hold: RunRecord, run: RunRecord): boolean {
  return (
    hold.land === true &&
    hold.state === 'live' &&
    hold.repo === run.repo &&
    hold.attempt !== run.attempt &&
    (hold.since.localeCompare(run.since) || hold.token_hash.localeCompare(run.token_hash)) < 0
  );
}

// Runs named in a `full` list, land records and every waiting run, from
// every repo, sorted for each repo's line: the holders (live or ended, whose
// units may still be stopping) before waiters in arrival order. Cancelled and
// unreadable records never join.
export function lineRuns(): RunRecord[] {
  const dir: string = runsDir();
  if (!existsSync(dir)) return [];
  const boot: string = bootId();
  return readdirSync(dir)
    .filter((name) => name.endsWith('.yaml'))
    .flatMap((name) => {
      const record: RunRecord | undefined = readRecord(resolve(dir, name));
      return record !== undefined &&
        (record.full || record.land === true || record.state === 'waiting') &&
        record.state !== 'cancelled' &&
        live(record, boot)
        ? [record]
        : [];
    })
    .sort(
      (a, b) =>
        a.repo.localeCompare(b.repo) ||
        Number(a.state === 'waiting') - Number(b.state === 'waiting') ||
        a.since.localeCompare(b.since) ||
        a.token_hash.localeCompare(b.token_hash),
    );
}

const lineLock = (repo: string): string => resolve(runsDir(), 'locks', `line-${repo}`);
const POLL_MS: number = 1000;

// A run waits while a merge attempt holds its repo, and a listed run also
// until it is the oldest listed run of its repo that nothing holds. The turn
// check and the switch to live share one exclusive lock, so two waiters of the
// same repo never both start; a cancel write takes the same lock pair.
async function awaitTurn(record: RunRecord, skip: ReadonlySet<string>): Promise<void> {
  let shown: string = '';
  for (;;) {
    await sweepStale(skip);
    const started: boolean = await withAdmissionLock(() =>
      withLock(lineLock(record.repo), async (): Promise<boolean> => {
        const mine: RunRecord | undefined = readRecord(recordPath(record.token_hash));
        if (mine === undefined) writeRecord(record);
        else if (mine.state === 'cancelled') throw new Error(`run ${record.run} cancelled by akrogon stop-run`);
        const runs: RunRecord[] = lineRuns().filter((entry) => entry.repo === record.repo);
        // akrogon stop marked its leaf's land hold: a run of that leaf arriving later never starts.
        if (runs.some((hold) => hold.land === true && hold.cancel === true && hold.leaf === record.leaf)) {
          writeRecord({ ...record, state: 'cancelled' });
          throw new Error(`run ${record.run} cancelled by akrogon stop`);
        }
        const held = (run: RunRecord): RunRecord | undefined => runs.find((hold) => holds(hold, run));
        // A waiting run of the holding attempt goes ahead of the line's other waiters.
        const holding = (run: RunRecord): boolean =>
          run.attempt !== undefined &&
          runs.some((hold) => hold.land === true && hold.state === 'live' && hold.attempt === run.attempt);
        // Started listed runs stay ahead whatever their arrival; a hold only filters waiters.
        const line: RunRecord[] = runs.filter(
          (entry) => entry.full && (entry.state !== 'waiting' || held(entry) === undefined),
        );
        const ahead: RunRecord | undefined =
          held(record) ??
          (record.full ? (line.find((entry) => entry.state !== 'waiting') ?? line.find(holding) ?? line[0]) : record);
        if (ahead === undefined || ahead.token_hash !== record.token_hash) {
          const holder: string = ahead === undefined ? 'the line' : `${ahead.repo}/${ahead.leaf} ${ahead.check}`;
          if (holder !== shown) process.stderr.write(`waiting for ${holder}\n`);
          shown = holder;
          return false;
        }
        writeRecord({ ...record, state: 'live' });
        return true;
      }),
    );
    if (started) return;
    await Bun.sleep(POLL_MS);
  }
}

// Cancel a waiting record under the lock pair its promotion uses, so the two
// serialize. 'gone' covers a vanished record and one already cancelled; 'live'
// means a promotion won and the caller should stop the run's units instead.
export async function cancelWaitingRun(record: RunRecord): Promise<'cancelled' | 'gone' | 'live'> {
  return withAdmissionLock(() =>
    withLock(lineLock(record.repo), async (): Promise<'cancelled' | 'gone' | 'live'> => {
      const current: RunRecord | undefined = readRecord(recordPath(record.token_hash));
      if (current === undefined || current.state === 'cancelled') return 'gone';
      if (current.state !== 'waiting') return 'live';
      writeRecord({ ...current, state: 'cancelled' });
      return 'cancelled';
    }),
  );
}

// akrogon stop's form, for every run record of one leaf, under the lock pair promotion writes
// under: a waiting record is cancelled and leaves the line. A live record only gets a cancel mark:
// it keeps the line and stays in liveRuns until its own end path removes it, so a stop retry still
// finds its units. A live run that has not launched its scope yet reads the mark through
// runCancelled and never launches; the live records are returned for the caller to stop.
export async function cancelLeafRuns(repo: string, leaf: string): Promise<RunRecord[]> {
  return withAdmissionLock(() =>
    withLock(lineLock(repo), async (): Promise<RunRecord[]> => {
      const records: RunRecord[] = liveRuns().filter((record) => record.repo === repo && record.leaf === leaf);
      for (const record of records)
        writeRecord(record.state === 'waiting' ? { ...record, state: 'cancelled' } : { ...record, cancel: true });
      return records.filter((record) => record.state === 'live');
    }),
  );
}

// Read under the same locks cancelLeafRuns writes under, after the run's guard is
// registered and before its scope launches.
export async function runCancelled(record: string, repo: string): Promise<boolean> {
  return withAdmissionLock(() =>
    withLock(lineLock(repo), async (): Promise<boolean> => readRecord(record)?.cancel === true),
  );
}

export const recordUnits = (record: RunRecord): RunUnit[] => [
  sliceUnit(record.slice, record.unit),
  sliceUnit(record.slice, `${runUnitBase(record.run)}-guard.service`),
];

// A record that is no longer live, or whose file is unreadable, goes. A scope or
// guard left populated after its writer died is stopped, and a refused stop only
// warns: the record goes once both are empty. The sweep never writes a record, so sweeps
// racing each other cannot bring one back. A land hold's units are never started,
// so they are never stopped. Hashes in skip name records the caller still owns.
async function sweepStale(skip: ReadonlySet<string>): Promise<void> {
  const dir: string = runsDir();
  if (!existsSync(dir)) return;
  const boot: string = bootId();
  for (const name of readdirSync(dir)) {
    if (!name.endsWith('.yaml') || skip.has(name.slice(0, -'.yaml'.length))) continue;
    const path: string = resolve(dir, name);
    const record: RunRecord | undefined = readRecord(path);
    if (record === undefined) {
      rmSync(path, { force: true });
      continue;
    }
    if (record.land !== true && !(record.boot_id === boot && writerLive(record)) && unitsPopulated(record))
      await stopRunUnits(...recordUnits(record)).catch((error: unknown): void => {
        if (!(error instanceof CommandError)) throw error;
        process.stderr.write(
          `${JSON.stringify({ warning: 'stale run units refused their stop', run: record.run, error: error.message })}\n`,
        );
      });
    if (!live(record, boot)) rmSync(path, { force: true });
  }
}

export function callerScope(): string {
  // A verify pass service carries its starting caller's scope under its own
  // name: the cgroup holds only akrogon-verify-*.service and AKROGON_RUN stays
  // reserved for the nested-run case.
  const carried: string | undefined = process.env.AKROGON_SCOPE;
  if (carried !== undefined && carried !== '') return carried;
  const token: string | undefined = process.env.AKROGON_RUN;
  if (token !== undefined && token !== '') {
    const hash: string = createHash('sha256').update(token).digest('hex');
    const record: RunRecord | undefined = readRecord(recordPath(hash));
    if (record !== undefined && live(record, bootId())) return record.scope;
  }
  const selfCgroup: string = resolve(procRoot(), 'self', 'cgroup');
  if (!existsSync(selfCgroup)) return '';
  const scopes: string[] = [...readFileSync(selfCgroup, 'utf8').matchAll(/\/([^/]+\.scope)/g)].map((match) => match[1]);
  return scopes[scopes.length - 1] ?? '';
}

// Admission registers the run and starts it at once: the memory reading, the
// 48 GiB limit, per-run reservations and the 30 s start spacing were dropped
// by the operator on 2026-10-14 (run-units brief criterion 5). Runs the repo
// names in `full` start one at a time per repo, in arrival order (operator
// 2026-10-24, host-run-load; per-repo 2026-10-26), and a land run holds its
// repo for its whole attempt (#147: leaf runs beside it failed its suite).
export async function withAdmission<T>(holder: AdmissionHolder, fn: (admission: Admission) => Promise<T>): Promise<T> {
  const inherited: string | undefined = process.env.AKROGON_RUN;
  if (inherited !== undefined && inherited !== '' && nested(inherited, holder.repo, holder.full))
    return fn({ kind: 'nested', token: inherited });
  mkdirSync(runsDir(), { recursive: true });
  const token: string = randomUUID();
  const ownHash: string = createHash('sha256').update(token).digest('hex');
  const skip: ReadonlySet<string> = new Set([
    ownHash,
    ...(inherited === undefined || inherited === '' ? [] : [createHash('sha256').update(inherited).digest('hex')]),
  ]);
  const record: RunRecord = {
    token_hash: ownHash,
    pid: process.pid,
    start_time: startTime(process.pid),
    boot_id: bootId(),
    ...holder,
    state: 'waiting',
    since: new Date().toISOString(),
  };
  const begun: number = Date.now();
  try {
    await awaitTurn(record, skip);
    process.stderr.write(`run ${holder.run}\n`);
    return await fn({
      kind: 'held',
      token,
      wait_ms: Date.now() - begun,
      record_path: recordPath(record.token_hash),
      claim: {
        boot_id: record.boot_id,
        pid: record.pid,
        start_time: record.start_time,
        slice: record.slice,
        unit: record.unit,
        run: record.run,
      },
      // The run's units stop before its record says ended, so work left draining
      // in the scope keeps the record live. A refused stop leaves the record as it is.
      end: () => stopRunUnits(...recordUnits(record)).then(() => writeRecord({ ...record, state: 'ended' })),
    });
  } finally {
    // A record whose scope or guard still holds a process stays and holds, until a sweep finds both empty.
    if (!unitsPopulated(record)) rmSync(recordPath(record.token_hash), { force: true });
  }
}
