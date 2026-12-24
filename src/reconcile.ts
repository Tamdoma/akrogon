import {
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
  type Dirent,
  type Stats,
} from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import {
  globalHome,
  homePath,
  leafTemp,
  leafTempRoot,
  retiredLeafTempRoot,
  target,
  within,
  worktreeStore,
  type Repo,
} from './config';
import { readVerifyRuns, type VerifyRun } from './verify';
import { passLive, readPassRecord } from './verify-pass';
import {
  broadcastPending,
  inventoryUnder,
  predatesHc,
  readState,
  repoInventory,
  saveState,
  type Inventory,
  type Leaf,
  type Prompted,
  type SeatRef,
  type State,
  withLock,
  worktreeLock,
} from './state';
import { cgroupRoot, leafSlice, ownSlices, procRoot, sessionBusEnv } from './scope';
import { liveRuns, liveStartTime } from './admission';
import { codexPlacements, codexRolloutListing, gone, harnessKind, refused } from './transcript';
import { readTimings, type TimingEvent } from './timing';
import { CommandError, command, run, spawnCaptured, type Result } from './shell';
import {
  closeTab,
  end,
  HcError,
  repoSpace,
  terminalIfPresent,
  terminals,
  windowOpen,
  type Seen,
  type SpaceResolution,
} from './hc';

export type Reconciled = { removed: string[]; kept: { path: string; reason: string; clears?: string }[] };

export type KeptEntry = { path: string; reason: string; clears?: string };

export type RemovedRecord = { path: string; head: string; rule: string; branch?: string };

type WorktreeRow = { head: string; branch?: string; locked: string | false };

const removedRecordSchema = z.strictObject({
  path: z.string(),
  head: z.string(),
  rule: z.string(),
  branch: z.string().optional(),
});

const keptReportSchema = z.strictObject({
  kept: z.array(z.strictObject({ path: z.string(), reason: z.string(), clears: z.string().optional() })),
  removed: z.array(removedRecordSchema).optional(),
});

export function keptReportPath(repo: Repo): string {
  return resolve(globalHome(), 'reconcile', `${repo.name}.json`);
}

function readReport(file: string): z.infer<typeof keptReportSchema> {
  let raw: string;
  try {
    raw = readFileSync(file, 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return { kept: [] };
    throw error;
  }
  try {
    return keptReportSchema.parse(JSON.parse(raw));
  } catch (error) {
    throw new Error(`invalid kept report ${file}: ${error instanceof Error ? error.message : String(error)}`, {
      cause: error,
    });
  }
}

export function readKept(repo: Repo): KeptEntry[] {
  return readReport(keptReportPath(repo)).kept;
}

export function readRemoved(repo: Repo): RemovedRecord[] {
  return readReport(keptReportPath(repo)).removed ?? [];
}

// Entries naming paths that no longer exist carry no signal for anyone reading
// the report; unit names are not paths, so only absolute paths are pruned.
function writeKept(file: string, kept: KeptEntry[], removed?: RemovedRecord[]): void {
  mkdirSync(dirname(file), { recursive: true });
  const pruned: KeptEntry[] = kept.filter(
    (entry) => !entry.path.startsWith('/') || lstatSync(entry.path, { throwIfNoEntry: false }) !== undefined,
  );
  const temporary: string = `${file}.${process.pid}.tmp`;
  writeFileSync(
    temporary,
    JSON.stringify(removed === undefined ? { kept: pruned } : { kept: pruned, removed }, null, 2) + '\n',
  );
  renameSync(temporary, file);
}

function writeKeptReport(repo: Repo, kept: KeptEntry[], removed: RemovedRecord[]): void {
  writeKept(keptReportPath(repo), kept, removed);
}

const hostReportPath = (): string => resolve(globalHome(), 'reconcile-host.json');

export function readHostKept(): KeptEntry[] {
  return readReport(hostReportPath()).kept;
}

// The manager's bus address is pinned because callers inside a run-check cut
// DBUS_SESSION_BUS_ADDRESS; a spawn failure counts as a failed call, never a throw.
async function systemctl(...args: string[]): Promise<Result> {
  try {
    return await spawnCaptured(['systemctl', '--user', ...args], {
      env: sessionBusEnv(),
    });
  } catch (error) {
    return { code: 1, stdout: '', stderr: error instanceof Error ? error.message : String(error) };
  }
}

// Loaded units matching a pattern; null means the manager could not be asked,
// which callers treat as "stop nothing" rather than "nothing is loaded".
async function loadedUnits(pattern: string, ...extra: string[]): Promise<Set<string> | null> {
  const result: Result = await systemctl('list-units', ...extra, pattern, '--output=json');
  if (result.code !== 0) return null;
  try {
    return new Set(
      z
        .array(z.object({ unit: z.string() }))
        .parse(JSON.parse(result.stdout))
        .map((row) => row.unit),
    );
  } catch {
    return null;
  }
}

const loadedLeafSlices = (): Promise<Set<string> | null> => loadedUnits('akrogon-l*.slice', '--all');

async function sliceControlGroup(slice: string): Promise<string | null> {
  const result: Result = await systemctl('show', slice, '-p', 'ControlGroup', '--value');
  const group: string = result.stdout.trim();
  return result.code === 0 && group !== '' ? group : null;
}

// cgroup.procs files under the slice's cgroupfs subtree; an unreadable subtree
// is treated as occupied so an unprovable slice is never stopped.
function subtreeHasProcess(root: string): boolean {
  let entries: Dirent[];
  try {
    entries = readdirSync(root, { withFileTypes: true });
  } catch {
    return true;
  }
  for (const entry of entries) {
    const path: string = join(root, entry.name);
    if (entry.isDirectory() && subtreeHasProcess(path)) return true;
    if (entry.name === 'cgroup.procs')
      try {
        if (readFileSync(path, 'utf8').trim() !== '') return true;
      } catch {
        return true;
      }
  }
  return false;
}

async function sliceHasProcess(slice: string): Promise<boolean> {
  const group: string | null = await sliceControlGroup(slice);
  if (group === null) return true;
  return subtreeHasProcess(join(cgroupRoot(), group));
}

async function broadcastInProgress(state: State, live: Seen[] | null): Promise<boolean> {
  if (state.phase !== 'merged' || state.broadcast === undefined) return false;
  if (broadcastPending(state)) return true;
  // The repo's session list cannot identify a direct reviewer. Probe the recorded session,
  // keeping cleanup on hold for an unreadable reviewer but not one that has gone away.
  if (state.direct === true) {
    const ref: SeatRef | undefined = state.seat.B;
    if (ref === undefined) return false;
    let seat: Seen | null;
    try {
      seat = await terminalIfPresent(ref.session, ref.address);
    } catch (error) {
      if (error instanceof HcError) return true;
      throw error;
    }
    if (seat === null || seat.state === 'finished') return false;
    const prompted: Prompted | string | undefined = state.prompted.B;
    return typeof prompted !== 'object' || seat.turn <= prompted.turn;
  }
  return (
    live === null ||
    live.some(
      (t: Seen) => t.address === state.seat.B?.address && t.status?.state !== 'idle' && t.status?.state !== 'done',
    )
  );
}

// Why a leaf-matched slice survives this pass, or null when it may stop.
async function sliceKeepReason(
  slice: string,
  leaf: Leaf,
  live: Seen[] | null,
  own: Set<string>,
  runs: Set<string>,
): Promise<string | null> {
  if (own.has(slice)) return 'own slice';
  if (runs.has(slice)) return 'live run record';
  if (await broadcastInProgress(leaf.state, live)) return 'broadcast in progress';
  // A merge batch can hold a running land unit inside the slice even with every seat gone.
  if (leaf.state.phase === 'merge' && leaf.state.batch !== undefined) return 'merge batch';
  if (leaf.state.tab === undefined && !finished(leaf)) return 'unfinished leaf';
  // An old herdr tab cannot be seen from hc, so a pre-hc leaf's seat may still run in its slice.
  if (predatesHc(leaf.state)) return 'state predates hc';
  if (leaf.state.tab !== undefined) {
    if (live === null) return 'pane list unavailable';
    if (tabLive(live, leaf.state.tab)) return 'live tab';
  }
  return null;
}

async function stopSlice(slice: string): Promise<string | null> {
  return withLock(resolve(globalHome(), 'admission.lock'), async (): Promise<string | null> => {
    if (liveRuns().some((record) => record.slice === slice)) return 'live run record';
    const result: Result = await systemctl('stop', slice);
    return result.code === 0 ? null : result.stderr || `systemctl stop exited ${result.code}`;
  });
}

const finished = (leaf: Leaf): boolean => leaf.state.phase === 'merged' || leaf.state.phase === 'failed';

export async function worktreeRemovable(
  repo: Repo,
  path: string,
): Promise<{ ok: true } | { ok: false; reason: string }> {
  const status: Result = await run(['git', '-C', path, 'status', '--porcelain'], repo.root);
  if (status.code !== 0) return { ok: false, reason: status.stderr || `git status exited ${status.code}` };
  if (status.stdout !== '') return { ok: false, reason: 'uncommitted changes' };
  const gitPath = async (name: string): Promise<string> =>
    resolve(path, await command(['git', '-C', path, 'rev-parse', '--git-path', name], repo.root));
  if (existsSync(await gitPath('rebase-merge')) || existsSync(await gitPath('rebase-apply')))
    return { ok: false, reason: 'rebase in progress' };
  for (const marker of ['MERGE_HEAD', 'CHERRY_PICK_HEAD', 'REVERT_HEAD'])
    if (existsSync(await gitPath(marker))) return { ok: false, reason: 'merge in progress' };
  const unreachable: Result = await run(
    ['git', '-C', path, 'rev-list', '--count', 'HEAD', '--not', '--branches', '--remotes'],
    repo.root,
  );
  const count: number = unreachable.code === 0 ? Number.parseInt(unreachable.stdout, 10) : Number.NaN;
  if (!Number.isSafeInteger(count) || count < 0)
    return { ok: false, reason: unreachable.stderr || `git rev-list exited ${unreachable.code}` };
  if (count > 0) return { ok: false, reason: `${count} unreachable commits` };
  return { ok: true };
}

function livePaneInside(live: Seen[], path: string): boolean {
  return live.some((t: Seen) => within(t.cwd, path));
}

// A terminal parked at the worktree root in the leaf's own tab is the leaf's
// seat being torn down, not a squatter; anything else inside blocks removal.
function foreignPaneInside(live: Seen[], foreign: Seen[], path: string, tab: string | undefined): boolean {
  return (
    livePaneInside(foreign, path) ||
    live.some((t: Seen) => within(t.cwd, path) && (t.cwd !== path || t.labels['herdr.tab'] !== tab))
  );
}

// A live tab is a live terminal labelled with it (plan D20).
function tabLive(live: Seen[], tab: string | undefined): boolean {
  return tab !== undefined && live.some((t: Seen) => t.labels['herdr.tab'] === tab);
}

// Mirrors completeOwner: would the leaf's owner move to issues/closed this
// pass? Any inventory failure inside the owner's subtree blocks it — an
// unproven owner never completes.
function ownerCompletes(repo: Repo, leaf: Leaf): boolean {
  const issue: string = dirname(leaf.path);
  const parent: string = dirname(issue);
  const owner: string = basename(parent) === 'open' ? issue : parent;
  const ownerInv: Inventory = inventoryUnder(repoInventory(repo), owner);
  if (ownerInv.unreadable.length + ownerInv.unknown.length + ownerInv.foreign.length > 0) return false;
  return ownerInv.leaves.every((item) => item.state.phase === 'merged');
}

const ownerSchema = z.object({
  pid: z.number().int(),
  boot_id: z.string(),
  started: z.string(),
});

export type Owner = z.infer<typeof ownerSchema>;

export function readOwner(path: string): Owner | undefined {
  try {
    return ownerSchema.parse(JSON.parse(readFileSync(path, 'utf8')));
  } catch {
    return undefined;
  }
}

export function writeOwner(path: string): void {
  const record: Owner = { pid: process.pid, boot_id: currentBoot(), started: new Date().toISOString() };
  const temporary: string = `${path}.${process.pid}.tmp`;
  writeFileSync(temporary, JSON.stringify(record) + '\n');
  renameSync(temporary, path);
}

function currentBoot(): string {
  const file: string = '/proc/sys/kernel/random/boot_id';
  return existsSync(file) ? readFileSync(file, 'utf8').trim() : '';
}

function pidAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return !(error instanceof Error && 'code' in error && error.code === 'ESRCH');
  }
}

function ownerDead(owner: { pid: number; boot_id: string }): boolean {
  return !pidAlive(owner.pid) || (owner.boot_id !== '' && owner.boot_id !== currentBoot());
}

function ownerKeeps(path: string): KeptEntry[] {
  const stat: Stats | undefined = lstatSync(path, { throwIfNoEntry: false });
  if (stat === undefined || stat.isSymbolicLink()) return [];
  const name: string = basename(path);
  const ownerFile: string | undefined = /^batch-.*\.owner$/.test(name)
    ? path
    : stat.isDirectory() && name.startsWith('batch-')
      ? `${path}.owner`
      : stat.isDirectory() && name.startsWith('run-')
        ? resolve(path, '.owner')
        : undefined;
  if (ownerFile !== undefined) {
    const owner: Owner | undefined = readOwner(ownerFile);
    if (owner !== undefined && !ownerDead(owner))
      return [{ path, reason: 'live owner', clears: 'removed once the owner exits' }];
    if (stat.isDirectory() && name.startsWith('run-') && owner === undefined) {
      if (existsSync(ownerFile))
        return [
          { path, reason: 'invalid .owner record', clears: 'repair the owner record so ownership can be checked' },
        ];
      const created: number = stat.birthtimeMs > 0 ? stat.birthtimeMs : stat.mtimeMs;
      if (Date.now() - created < 60_000)
        return [{ path, reason: 'run younger than 60s', clears: 'removed once it outlives the owner-record gap' }];
    }
  }
  return stat.isDirectory() ? readdirSync(path).flatMap((entry) => ownerKeeps(resolve(path, entry))) : [];
}

type ProcRead<T> = { state: 'ok'; value: T } | { state: 'refused' } | { state: 'gone' };

function tryRead<T>(run: () => T): ProcRead<T> {
  try {
    return { state: 'ok', value: run() };
  } catch (error) {
    if (refused(error)) return { state: 'refused' };
    if (gone(error)) return { state: 'gone' };
    throw error;
  }
}

type ProcScan = { targets: Map<number, string[]>; unknown: Map<number, string> };

// One scan of this uid's processes: pid to the targets of its cwd and open
// fds, plus every live non-zombie pid whose cwd or fd read was refused
// (EACCES or EPERM) mapped to its comm. Refused is its own state, never
// folded into empty; gone (ENOENT or ESRCH) pids are skipped. Readable links
// of a refused pid still count as targets; fd targets like "socket:[123]"
// that never resolve simply match no path. Pid dirs are reached by stat
// through the path, so a symlinked pid dir scans like the real one.
function procScan(): ProcScan {
  const targets: Map<number, string[]> = new Map();
  const unknown: Map<number, string> = new Map();
  let entries: Dirent[];
  try {
    entries = readdirSync(procRoot(), { withFileTypes: true });
  } catch (error) {
    if (gone(error)) return { targets, unknown };
    throw error;
  }
  for (const entry of entries) {
    if (!/^\d+$/.test(entry.name)) continue;
    const pid: number = Number(entry.name);
    if (!pidAlive(pid)) continue;
    const dir: string = resolve(procRoot(), entry.name);
    const stat: ProcRead<Stats> = tryRead((): Stats => statSync(dir));
    if (stat.state !== 'ok' || !stat.value.isDirectory() || stat.value.uid !== process.getuid!()) continue;
    const statRead: ProcRead<string> = tryRead((): string => readFileSync(resolve(dir, 'stat'), 'utf8'));
    const state: string | undefined =
      statRead.state === 'ok' ? statRead.value.slice(statRead.value.lastIndexOf(')') + 2).split(' ')[0] : undefined;
    let isRefused: boolean = false;
    const found: string[] = [];
    const cwd: ProcRead<string> = tryRead((): string => readlinkSync(resolve(dir, 'cwd')));
    if (cwd.state === 'refused') isRefused = true;
    if (cwd.state === 'ok') found.push(cwd.value);
    const fds: ProcRead<string[]> = tryRead((): string[] => readdirSync(resolve(dir, 'fd')));
    if (fds.state === 'refused') isRefused = true;
    if (fds.state === 'ok')
      for (const fd of fds.value) {
        const link: ProcRead<string> = tryRead((): string => readlinkSync(resolve(dir, 'fd', fd)));
        if (link.state === 'refused') isRefused = true;
        else if (link.state === 'ok') found.push(link.value);
      }
    targets.set(pid, found);
    if (isRefused && state !== 'Z' && state !== 'X') {
      const comm: ProcRead<string> = tryRead((): string => readFileSync(resolve(dir, 'comm'), 'utf8').trim());
      unknown.set(pid, comm.state === 'ok' ? comm.value : '');
    }
  }
  return { targets, unknown };
}

function procTargets(): Map<number, string[]> {
  return procScan().targets;
}

function pidsInside(targets: Map<number, string[]>, path: string): number[] {
  return [...targets.entries()].filter(([, found]) => found.some((target) => within(target, path))).map(([pid]) => pid);
}

export function processesInside(paths: string[]): Set<string> {
  const targets: Map<number, string[]> = procTargets();
  return new Set(paths.filter((path) => pidsInside(targets, path).length > 0));
}

export type Seats = { A: Seen | undefined; B: Seen | undefined; C: Seen | undefined; D: Seen | undefined };

// A terminal is the leaf's seat only when its labels name the repo, leaf and seat and its address is
// the one state recorded (plan D4); finished seats are listed too.
export async function leafSeats(session: string, repo: Repo, state: State): Promise<Seats> {
  if (
    state.seat.A === undefined &&
    state.seat.B === undefined &&
    state.seat.C === undefined &&
    state.seat.D === undefined
  )
    return { A: undefined, B: undefined, C: undefined, D: undefined };
  const listed: Seen[] = await terminals(
    session,
    { akrogon: '1', 'akrogon.repo': repo.name, 'akrogon.leaf': state.slug },
    true,
  );
  const owned = (slot: 'A' | 'B' | 'C' | 'D'): Seen | undefined => {
    const ref: SeatRef | undefined = state.seat[slot];
    return ref === undefined || ref.session !== session
      ? undefined
      : listed.find((t: Seen) => t.address === ref.address && t.labels['akrogon.seat'] === slot.toLowerCase());
  };
  return { A: owned('A'), B: owned('B'), C: owned('C'), D: owned('D') };
}

// Teardown (plan D19): each recorded seat terminal is killed and removed.
export async function endSeats(session: string, repo: Repo, state: State): Promise<void> {
  const found: Seats = await leafSeats(session, repo, state);
  for (const t of [found.A, found.B, found.C, found.D]) if (t !== undefined) await end(session, t.address);
}

// A finished leaf's close: its seats end, then its tab closes when a window shows it.
async function closeLeaf(session: string, repo: Repo, state: State, tab: string): Promise<void> {
  await endSeats(session, repo, state);
  if (await windowOpen(session)) await closeTab(session, tab);
}

// The close runs only in the session holding the repo space: every recorded seat terminal, live or
// finished, is killed and removed, then a tab a live terminal still held closes when a window shows it.
export async function closeMergedTab(repo: Repo, leaf: Leaf, live: Seen[] | null): Promise<boolean> {
  const tab: string | undefined = leaf.state.tab;
  if (tab === undefined || live === null || (await broadcastInProgress(leaf.state, live))) return false;
  const resolved: SpaceResolution = await repoSpace(repo);
  if (!resolved.ok) return false;
  const seats: Seats = await leafSeats(resolved.session, repo, leaf.state);
  const open: boolean = tabLive(live, tab);
  if (!open && seats.A === undefined && seats.B === undefined && seats.C === undefined && seats.D === undefined)
    return false;
  for (const t of [seats.A, seats.B, seats.C, seats.D])
    if (t !== undefined) await end(resolved.session, t.address);
  if (open && (await windowOpen(resolved.session))) await closeTab(resolved.session, tab);
  return true;
}

// A pass only lists hc terminals when a terminal-dependent candidate exists: a
// leaf worktree that is not plainly active under the store, a finished-leaf
// scratch dir, a finished leaf whose recorded tab or loaded slice must be
// checked against live terminals, or anything else whose keep/remove choice
// needs live terminal state.
export async function reconcileNeedsPanes(repo: Repo, leaves: Leaf[]): Promise<boolean> {
  const store: string = worktreeStore(repo);
  const oldRoot: string = resolve(repo.root, 'issues/worktrees');
  // A registered Claude agent worktree is a pane-dependent candidate. The
  // directory check stands in for listing registered worktree paths.
  const agentRoot: string = resolve(repo.root, '.claude/worktrees');
  if (
    existsSync(agentRoot) &&
    readdirSync(agentRoot).some((name) => name.startsWith('agent-') && existsSync(resolve(agentRoot, name)))
  )
    return true;
  for (const leaf of leaves) {
    if (existsSync(leafTemp(repo, leaf.state.slug))) return true;
    const worktree: string | undefined = leaf.state.worktree;
    if (worktree === undefined || !existsSync(worktree)) continue;
    if (leaf.state.batch !== undefined) continue;
    if (leaf.state.phase === 'merged' || leaf.state.phase === 'failed') return true;
    if (!within(worktree, store) && within(worktree, oldRoot)) return true;
  }
  const recorded: Set<string> = new Set(
    leaves.flatMap((leaf) => (leaf.state.worktree === undefined ? [] : [leaf.state.worktree])),
  );
  // Any unrecorded entry — file, dir or link — can end up a pane-dependent
  // candidate (unowned veto, leaf-owned tab check, orphan .owner record).
  if (
    [store, oldRoot].some(
      (root) => existsSync(root) && readdirSync(root).some((name) => !recorded.has(resolve(root, name))),
    )
  )
    return true;
  // Anything inside a leaf's repo-hash dir is a candidate: leaf temps need tab
  // and slice judgement, strays and ownerless run dirs need the unowned veto.
  const tempDir: string = dirname(leafTemp(repo, 'x'));
  if (existsSync(tempDir) && readdirSync(tempDir).length > 0) return true;
  // A retired lock file is deletable only once panes are available.
  if (
    existsSync(resolve(repo.root, 'issues/.lock')) ||
    existsSync(
      resolve(repo.root, await command(['git', 'rev-parse', '--git-path', 'akrogon-base-runs.lock'], repo.root)),
    )
  )
    return true;
  // A leaf with a recorded tab can only be judged with live panes; a leaf
  // that is finished or has a recorded tab is a slice-stop candidate either
  // way, and an unreadable unit inventory forces the conservative fetch.
  if (
    leaves.some(
      (leaf) => (leaf.state.phase === 'merged' || leaf.state.phase === 'failed') && leaf.state.tab !== undefined,
    )
  )
    return true;
  const candidates: Leaf[] = leaves.filter((leaf) => finished(leaf) || leaf.state.tab !== undefined);
  if (candidates.length === 0) return false;
  const loaded: Set<string> | null = await loadedLeafSlices();
  if (loaded === null) return true;
  return candidates.some((leaf) => loaded.has(leafSlice(repo, leaf.state.slug, homePath())));
}

export async function registeredWorktrees(root: string): Promise<Map<string, WorktreeRow>> {
  const listed: string = await command(['git', 'worktree', 'list', '--porcelain'], root);
  return new Map(
    listed
      .split('\n\n')
      .filter((stanza) => stanza.startsWith('worktree '))
      .map((stanza): [string, WorktreeRow] => {
        const lines: string[] = stanza.split('\n');
        const branchLine: string | undefined = lines.find((line) => line.startsWith('branch refs/heads/'));
        const lockLine: string | undefined = lines.find((line) => line === 'locked' || line.startsWith('locked '));
        return [
          lines[0].slice('worktree '.length),
          {
            head: lines.find((line) => line.startsWith('HEAD '))!.slice('HEAD '.length),
            ...(branchLine === undefined ? {} : { branch: branchLine.slice('branch refs/heads/'.length) }),
            locked: lockLine === undefined ? false : lockLine.slice('locked '.length),
          },
        ];
      }),
  );
}

export async function reconcile(
  repo: Repo,
  leaves: Leaf[],
  live: Seen[] | null,
  union?: Seen[] | null,
  failures?: { ownedNames: ReadonlySet<string>; incomplete: boolean },
): Promise<Reconciled> {
  const removed: string[] = [];
  const removedWorktrees: RemovedRecord[] = [];
  const kept: KeptEntry[] = [];
  const keep = (path: string, reason: string, clears: string): void => {
    kept.push({ path, reason, clears });
  };

  const registered: Map<string, WorktreeRow> = await registeredWorktrees(repo.root);

  const keepLocked = (path: string, locked: string): void =>
    keep(
      path,
      locked === '' ? 'locked worktree' : `locked worktree (${locked})`,
      'removed once the worktree is unlocked and the pass retries',
    );

  const store: string = worktreeStore(repo);
  const oldRoot: string = resolve(repo.root, 'issues/worktrees');
  const roots: string[] = [store, oldRoot];
  const underRoot = (path: string): boolean => roots.some((root) => path !== root && within(path, root));
  const openRoot: string = resolve(repo.root, 'issues/open');

  // A leaf folder that will not parse still owns its names: the folder
  // basename joins the slugs its worktree, tab and slice answer to.
  const leafSlugs: Set<string> = new Set(leaves.map((leaf) => leaf.state.slug));
  const knownSlugs: Set<string> = new Set([...leafSlugs, ...(failures?.ownedNames ?? [])]);

  const verifyRuns: VerifyRun[] = readVerifyRuns(repo);
  const leafBySlug: Map<string, Leaf> = new Map(leaves.map((leaf) => [leaf.state.slug, leaf]));

  // The slice step runs before leaf temp and unowned-item checks so a later
  // sweep in the same pass already sees stopped slices. A loaded leaf slice is
  // stopped outright — killing leftovers is the point — unless it is the
  // pass's own, a live run names it, or its tab cannot be proven gone.
  const loadedSlices: Set<string> | null = await loadedLeafSlices();
  const stoppedSlices: Set<string> = new Set();
  {
    const own: Set<string> = ownSlices();
    const runs: Set<string> = new Set(liveRuns().map((record) => record.slice));
    for (const leaf of leaves) {
      const slice: string = leafSlice(repo, leaf.state.slug, homePath());
      if (loadedSlices === null || !loadedSlices.has(slice)) continue;
      const reason: string | null = await sliceKeepReason(slice, leaf, live, own, runs);
      if (reason !== null) {
        keep(slice, reason, 'removed once the pass, recorded run or live tab ends and pane inventory is available');
        continue;
      }
      const error: string | null = await stopSlice(slice);
      if (error === null) {
        removed.push(slice);
        stoppedSlices.add(slice);
      } else keep(slice, error, 'resolve the systemd stop error and retry cleanup');
    }
  }

  // `unlock` carries a git lock reason: present means the worktree is git
  // locked, unlocks after the veto and cleanliness checks, and re-locks with
  // that reason when the unlocked removal fails.
  async function removeWorktree(path: string, force: boolean, rule: string, unlock?: string): Promise<boolean> {
    const inside: number[] = pidsInside(targets(), path);
    if (inside.length > 0) {
      keep(
        path,
        `process ${inside.join(', ')} inside`,
        'removed once these processes close their files or leave this path',
      );
      return false;
    }
    const owners: KeptEntry[] = ownerKeeps(path);
    if (owners.length > 0) {
      kept.push(...owners);
      if (!owners.some((entry) => entry.path === path))
        keep(path, 'live owner inside', 'removed once contained owners clear');
      return false;
    }
    if (holdKeep(path)) return false;
    if (!force) {
      const verdict: { ok: true } | { ok: false; reason: string } = await worktreeRemovable(repo, path);
      if (!verdict.ok) {
        keep(
          path,
          verdict.reason,
          'resolve the Git status error, save changes and finish pending Git operations before retrying cleanup',
        );
        return false;
      }
    }
    if (unlock !== undefined) {
      const unlocked: Result = await run(['git', 'worktree', 'unlock', path], repo.root);
      if (unlocked.code !== 0) {
        keep(
          path,
          unlocked.stderr || `git worktree unlock exited ${unlocked.code}`,
          'resolve the Git unlock error and retry cleanup',
        );
        return false;
      }
    }
    const result: Result = await withLock(await worktreeLock(repo.root), () =>
      run(['git', 'worktree', 'remove', ...(force ? ['--force'] : []), path], repo.root),
    );
    if (result.code !== 0) {
      // Best-effort re-lock: a remove that unregistered first has nothing to
      // lock, and the removal error is already the recorded keep reason.
      if (unlock !== undefined) await run(['git', 'worktree', 'lock', '--reason', unlock, path], repo.root);
      keep(
        path,
        result.stderr || `git worktree remove exited ${result.code}`,
        'resolve the Git removal error or worktree lock and retry cleanup',
      );
      return false;
    }
    removed.push(path);
    const row: WorktreeRow = registered.get(path)!;
    removedWorktrees.push({ path, head: row.head, rule, ...(row.branch === undefined ? {} : { branch: row.branch }) });
    return true;
  }

  async function removeMergedWorktree(leaf: Leaf, worktree: string): Promise<void> {
    if (!(await removeWorktree(worktree, false, 'merged leaf'))) return;
    saveState(leaf.path, { ...readState(leaf.path), worktree: undefined });
    const slug: string = leaf.state.slug;
    const branch: Result = await run(['git', 'show-ref', '--verify', '--quiet', `refs/heads/${slug}`], repo.root);
    if (branch.code === 0) {
      const dropped: Result = await run(['git', 'branch', '-d', slug], repo.root);
      if (dropped.code !== 0)
        keep(
          worktree,
          dropped.stderr || `git branch -d exited ${dropped.code}`,
          'resolve the branch deletion error and retry cleanup',
        );
    }
  }

  // A registered Claude Code agent worktree at <repo>/.claude/worktrees/agent-<id>
  // whose `claude agent` lock owner is provably dead — pid gone or start time
  // changed — and whose commits all landed on the target is removed and its
  // branch deleted bound to the proven head. Returns true when the path is an
  // agent candidate this rule handled (removed or vetoed); false falls the
  // caller through to today's `unmanaged worktree` keep. A /proc read error
  // counts as a live owner: an unprovable lock is honored, never bypassed.
  async function endedAgentWorktree(path: string): Promise<boolean> {
    const agentRoot: string = resolve(repo.root, '.claude/worktrees');
    if (dirname(path) !== agentRoot) return false;
    const id: string | undefined = basename(path).match(/^agent-([0-9a-z]+)$/)?.[1];
    if (id === undefined) return false;
    const row: WorktreeRow | undefined = registered.get(path);
    if (row === undefined || row.locked === false) return false;
    const lock: RegExpMatchArray | null = row.locked.match(
      /^claude agent agent-([0-9a-z]+) \(pid (\d+) start (\d+)\)$/,
    );
    if (lock === null || lock[1] !== id) return false;
    const released: boolean = ((): boolean => {
      try {
        return liveStartTime(Number(lock[2])) !== lock[3];
      } catch {
        return false;
      }
    })();
    if (!released) return false;
    if (row.branch === undefined || row.branch === repo.config.default_branch) return false;
    const targetRef: string = `refs/remotes/${target(repo)}`;
    const merges: Result = await run(
      ['git', '-C', path, 'rev-list', '--merges', '--count', `${targetRef}..HEAD`],
      repo.root,
    );
    if (merges.code !== 0 || Number.parseInt(merges.stdout.trim(), 10) !== 0) return false;
    const landed: Result = await run(['git', '-C', path, 'cherry', targetRef, 'HEAD'], repo.root);
    if (landed.code !== 0 || landed.stdout.split('\n').some((line) => line.startsWith('+'))) return false;
    if (live === null) {
      keep(path, 'pane list unavailable', 'restore hc terminal reads and retry cleanup');
      return true;
    }
    if (union === null) {
      keep(path, 'pane union unavailable', 'restore hc terminal reads and retry cleanup');
      return true;
    }
    if (livePaneInside(panesUnion, path)) {
      keep(path, 'live pane inside', 'removed once the pane closes or leaves this path');
      return true;
    }
    if (!(await removeWorktree(path, false, 'ended agent worktree', row.locked))) return true;
    const dropped: Result = await run(['git', 'update-ref', '-d', `refs/heads/${row.branch}`, row.head], repo.root);
    if (dropped.code !== 0) {
      const ref: Result = await run(['git', 'rev-parse', '--verify', `refs/heads/${row.branch}`], repo.root);
      if (ref.code === 0 && ref.stdout.trim() === row.head)
        keep(
          repo.root,
          `delete ${row.branch}: ${dropped.stderr || `git update-ref exited ${dropped.code}`}`,
          'resolve the ref error and delete the branch explicitly',
        );
    }
    return true;
  }

  // A recorded tab closes only in the session holding the repo space; a refused session closes nothing.
  async function closeTabOf(worktree: string, tab: string, leaf: Leaf): Promise<boolean> {
    const resolved: SpaceResolution = await repoSpace(repo);
    if (!resolved.ok) {
      keep(worktree, 'repo session unavailable', 'resolve the repo session refusal and retry cleanup');
      return false;
    }
    try {
      await closeLeaf(resolved.session, repo, leaf.state, tab);
    } catch (error) {
      if (!(error instanceof HcError || error instanceof CommandError)) throw error;
      keep(worktree, error.message, 'resolve the seat teardown error and retry cleanup');
      return false;
    }
    return true;
  }

  // A merged leaf whose tab no live terminal holds may still have finished seat terminals: remove them.
  async function endFinishedSeats(path: string, leaf: Leaf): Promise<boolean> {
    if (
      leaf.state.seat.A === undefined &&
      leaf.state.seat.B === undefined &&
      leaf.state.seat.C === undefined &&
      leaf.state.seat.D === undefined
    )
      return true;
    const resolved: SpaceResolution = await repoSpace(repo);
    if (!resolved.ok) {
      keep(path, 'repo session unavailable', 'resolve the repo session refusal and retry cleanup');
      return false;
    }
    try {
      await endSeats(resolved.session, repo, leaf.state);
    } catch (error) {
      if (!(error instanceof HcError || error instanceof CommandError)) throw error;
      keep(path, error.message, 'resolve the seat teardown error and retry cleanup');
      return false;
    }
    return true;
  }

  const handled: Set<string> = new Set();
  const panes: Seen[] = live ?? [];
  const panesUnion: Seen[] = union === undefined ? panes : (union ?? []);
  const resolution: SpaceResolution | null = union === undefined || union === null ? null : await repoSpace(repo);
  const own = (t: Seen): boolean => resolution !== null && resolution.ok && t.session === resolution.session;
  const ownPanes: Seen[] = union === undefined ? panes : (union ?? []).filter(own);
  const foreignPanes: Seen[] = (union ?? []).filter((t: Seen) => !own(t));
  // One /proc scan per pass, run only when a candidate reaches removal.
  let scanned: ProcScan | undefined;
  const scan = (): ProcScan => scanned ?? (scanned = procScan());
  const targets = (): Map<number, string[]> => scan().targets;
  // The hidden-process hold, computed once per pass and only when a guarded
  // site reaches it after its positive keeps: a refused harness pid holds
  // unless its own codex threads place it, and a placed pid's folders join
  // its targets so pidsInside counts it like a readable cwd.
  let holdMemo: { pid: number; name: string }[] | undefined;
  const holdList = (): { pid: number; name: string }[] => {
    if (holdMemo !== undefined) return holdMemo;
    const found: ProcScan = scan();
    const holding: { pid: number; name: string }[] = [];
    const rollouts: () => string[] = codexRolloutListing();
    for (const [pid, comm] of found.unknown) {
      const kind: string | null = harnessKind(pid);
      if (kind === null) continue;
      if (kind === 'codex') {
        const folders: string[] | null = codexPlacements(pid, rollouts);
        if (folders !== null) {
          found.targets.set(pid, [...(found.targets.get(pid) ?? []), ...folders]);
          continue;
        }
      }
      holding.push({ pid, name: comm !== '' ? comm : kind });
    }
    holdMemo = holding;
    return holding;
  };
  const holdKeep = (path: string): boolean => {
    const holding: { pid: number; name: string }[] = holdList();
    const inside: number[] = pidsInside(targets(), path);
    if (inside.length > 0) {
      keep(
        path,
        `process ${inside.join(', ')} inside`,
        'removed once these processes close their files or leave this path',
      );
      return true;
    }
    if (holding.length > 0) {
      keep(
        path,
        `process ${holding.map((entry: { pid: number; name: string }): string => `${entry.pid} (${entry.name})`).join(', ')} unreadable`,
        'removed once these processes exit or are placed by their own codex thread',
      );
      return true;
    }
    return false;
  };

  async function mergedWorktree(leaf: Leaf, worktree: string, open: boolean): Promise<void> {
    if (leaf.state.batch !== undefined) {
      keep(worktree, 'state.batch', 'removed once the leaf releases its merge batch');
      return;
    }
    const tab: string | undefined = leaf.state.tab;
    if (live === null) {
      keep(worktree, 'pane list unavailable', 'restore hc terminal reads and retry cleanup');
      return;
    }
    if (union === null) {
      keep(worktree, 'pane union unavailable', 'restore hc terminal reads and retry cleanup');
      return;
    }
    if (tabLive(panes, tab)) {
      const closed: boolean = await closeTabOf(worktree, z.string().parse(tab), leaf);
      if (open || !closed) {
        if (closed) keep(worktree, 'live pane inside', 'removed once the pane closes or leaves this path');
        return;
      }
    } else if (open && ownerCompletes(repo, leaf)) {
      keep(worktree, 'active leaf', 'removed once the owning leaf finishes');
      return;
    } else if (!(await endFinishedSeats(worktree, leaf))) return;
    if (foreignPaneInside(ownPanes, foreignPanes, worktree, tab)) {
      keep(worktree, 'live pane inside', 'removed once the pane closes or leaves this path');
      return;
    }
    await removeMergedWorktree(leaf, worktree);
  }

  for (const leaf of leaves) {
    const state: State = leaf.state;
    const worktree: string | undefined = state.worktree;
    if (worktree === undefined) {
      if (
        state.phase === 'merged' &&
        state.batch === undefined &&
        !(await broadcastInProgress(state, live)) &&
        live !== null &&
        tabLive(panes, state.tab) &&
        !(within(leaf.path, openRoot) && ownerCompletes(repo, leaf))
      )
        await closeTabOf(leaf.path, z.string().parse(state.tab), leaf);
      else if (state.phase === 'merged' && state.batch === undefined && live !== null && !tabLive(panes, state.tab))
        await endFinishedSeats(leaf.path, leaf);
      continue;
    }
    handled.add(worktree);
    if (!existsSync(worktree)) {
      // A recorded path outside the repo's own area is kept: the checkout may
      // have moved, in which case the record is the only pointer left.
      if (within(worktree, repo.root) || within(worktree, store))
        saveState(leaf.path, { ...readState(leaf.path), worktree: undefined });
      else keep(worktree, 'unmanaged worktree', 'remove this worktree explicitly with git worktree remove');
      continue;
    }
    const row: WorktreeRow | undefined = registered.get(worktree);
    if (row === undefined) {
      keep(
        worktree,
        'unregistered worktree directory',
        'restore its worktree registration or remove the directory explicitly',
      );
      continue;
    }
    if (row.locked !== false) {
      keepLocked(worktree, row.locked);
      continue;
    }
    if (state.batch !== undefined) {
      keep(worktree, 'state.batch', 'removed once the leaf releases its merge batch');
      continue;
    }
    if (await broadcastInProgress(state, live)) {
      keep(worktree, 'broadcast in progress', 'removed once the broadcast seat finishes');
      continue;
    }
    if (state.phase === 'merged') {
      await mergedWorktree(leaf, worktree, within(leaf.path, openRoot));
      continue;
    }
    if (state.phase === 'failed') {
      if (live === null) {
        keep(worktree, 'pane list unavailable', 'restore hc terminal reads and retry cleanup');
        continue;
      }
      if (union === null) {
        keep(worktree, 'pane union unavailable', 'restore hc terminal reads and retry cleanup');
        continue;
      }
      if (tabLive(panes, state.tab) || foreignPaneInside(ownPanes, foreignPanes, worktree, state.tab)) {
        keep(worktree, 'live pane inside', 'removed once the pane closes or leaves this path');
        continue;
      }
      if (await removeWorktree(worktree, false, 'failed leaf'))
        saveState(leaf.path, { ...readState(leaf.path), worktree: undefined });
      continue;
    }
    if (within(worktree, store)) {
      keep(worktree, 'active leaf', 'removed once the owning leaf finishes');
      continue;
    }
    // Migration applies only to leaf worktrees recorded under the old in-repo
    // default root; any other outside-store record is an operator's setup.
    if (!within(worktree, oldRoot)) {
      keep(worktree, 'unmanaged worktree', 'remove this worktree explicitly with git worktree remove');
      continue;
    }
    if (live === null) {
      keep(worktree, 'pane list unavailable', 'restore hc terminal reads and retry cleanup');
      continue;
    }
    if (union === null) {
      keep(worktree, 'pane union unavailable', 'restore hc terminal reads and retry cleanup');
      continue;
    }
    if (livePaneInside(panesUnion, worktree) || tabLive(panes, state.tab)) {
      keep(worktree, 'live pane inside', 'removed once the pane closes or leaves this path');
      continue;
    }
    if (await removeWorktree(worktree, false, 'old-root migration'))
      saveState(leaf.path, { ...readState(leaf.path), worktree: undefined });
  }

  // Every new filesystem deletion goes through drop(): a failed rmSync is
  // recorded and a survivor is never claimed removed (D5, criterion 9).
  const drop = (path: string): void => {
    try {
      rmSync(path, { recursive: true, force: true });
    } catch (error) {
      keep(
        path,
        `delete failed: ${error instanceof Error ? error.message : String(error)}`,
        'resolve the filesystem error and retry cleanup',
      );
      return;
    }
    if (lstatSync(path, { throwIfNoEntry: false }) !== undefined)
      keep(path, 'delete failed: path still present', 'resolve the deletion failure and retry cleanup');
    else removed.push(path);
  };
  const dropChecked = (path: string): void => {
    if (live === null) {
      keep(path, 'pane list unavailable', 'restore hc terminal reads and retry cleanup');
      return;
    }
    if (union === null) {
      keep(path, 'pane union unavailable', 'restore hc terminal reads and retry cleanup');
      return;
    }
    if (livePaneInside(panesUnion, path)) {
      keep(path, 'live pane inside', 'removed once the pane closes or leaves this path');
      return;
    }
    const inside: number[] = pidsInside(targets(), path);
    if (inside.length > 0) {
      keep(
        path,
        `process ${inside.join(', ')} inside`,
        'removed once these processes close their files or leave this path',
      );
      return;
    }
    const owners: KeptEntry[] = ownerKeeps(path);
    if (owners.length > 0) {
      kept.push(...owners);
      if (!owners.some((entry) => entry.path === path))
        keep(path, 'live owner inside', 'removed once contained owners clear');
      return;
    }
    if (underRoot(path) && lstatSync(path, { throwIfNoEntry: false })?.isDirectory() && holdKeep(path)) return;
    drop(path);
  };
  const repoRunning: boolean =
    leaves.some((leaf) => tabLive(panes, leaf.state.tab)) ||
    (
      await Promise.all(
        leaves.map(async (leaf): Promise<boolean> => {
          const slice: string = leafSlice(repo, leaf.state.slug, homePath());
          return (
            loadedSlices !== null &&
            loadedSlices.has(slice) &&
            !stoppedSlices.has(slice) &&
            (await sliceHasProcess(slice))
          );
        }),
      )
    ).some((running) => running);
  const dropUnowned = async (path: string): Promise<void> => {
    if (repoRunning) {
      keep(path, 'unowned entry', 'removed once no leaf of the repo is running');
      return;
    }
    dropChecked(path);
  };

  const candidates: Set<string> = new Set();
  for (const root of roots) {
    if (!existsSync(root)) continue;
    for (const entry of readdirSync(root)) candidates.add(resolve(root, entry));
  }
  for (const path of registered.keys()) {
    if (path === repo.root || handled.has(path)) continue;
    if (!existsSync(path)) continue; // stale registration, pruned below when anything was removed
    if (underRoot(path)) candidates.add(path);
    else if (!(await endedAgentWorktree(path)))
      keep(path, 'unmanaged worktree', 'remove this worktree explicitly with git worktree remove');
  }
  // Longest known slug the entry name matches exactly or as <slug>-<rest>
  // (D1.2); undefined when no leaf record claims the name.
  const matchSlug = (name: string): string | undefined =>
    [...knownSlugs]
      .filter((slug) => name === slug || name.startsWith(`${slug}-`))
      .sort((a, b) => b.length - a.length)[0];

  for (const path of [...candidates].sort()) {
    if (lstatSync(path, { throwIfNoEntry: false }) === undefined || handled.has(path)) continue;
    const name: string = basename(path);
    const leaf: Leaf | undefined = leafBySlug.get(name);
    const row: WorktreeRow | undefined = registered.get(path);
    if (row !== undefined) {
      if (row.locked !== false) {
        keepLocked(path, row.locked);
        continue;
      }
      if (!leafSlugs.has(name) && knownSlugs.has(name)) {
        keep(path, 'unknown directory', 'removed once nothing inside references it');
        continue;
      }
      if (leaf !== undefined && leaf.state.worktree === undefined) {
        // A worktree the leaf will adopt on dispatch gets the leaf's own rules.
        if (leaf.state.phase === 'merged') {
          handled.add(path);
          await mergedWorktree(leaf, path, within(leaf.path, openRoot));
          continue;
        }
        if (leaf.state.phase === 'failed') {
          handled.add(path);
          if (live === null) keep(path, 'pane list unavailable', 'restore hc terminal reads and retry cleanup');
          else if (union === null) keep(path, 'pane union unavailable', 'restore hc terminal reads and retry cleanup');
          else if (tabLive(panes, leaf.state.tab) || foreignPaneInside(ownPanes, foreignPanes, path, leaf.state.tab))
            keep(path, 'live pane inside', 'removed once the pane closes or leaves this path');
          else await removeWorktree(path, false, 'failed leaf');
          continue;
        }
        keep(path, 'active leaf', 'removed once the owning leaf finishes');
        continue;
      }
      if (!name.startsWith('verify-') && !name.startsWith('batch-')) {
        keep(path, 'unmanaged worktree', 'remove this worktree explicitly with git worktree remove');
        continue;
      }
      let force: boolean = true;
      let rule: string = 'ended verify';
      if (name.startsWith('verify-')) {
        const record: VerifyRun | undefined = verifyRuns.find((item) => item.run === name.slice('verify-'.length));
        if (record !== undefined && record.end === undefined && !ownerDead(record)) {
          keep(path, `verify ${record.run} in progress`, 'removed once the verify owner exits');
          continue;
        }
        force = true;
        rule = 'ended verify';
      }
      if (name.startsWith('batch-')) {
        const record: Owner | undefined = readOwner(`${path}.owner`);
        if (record !== undefined && !ownerDead(record)) continue; // live builder owns this copy
        force = true;
        rule = existsSync(`${path}.owner`) ? 'dead batch owner' : 'unrecorded batch';
      }
      if (live === null) {
        keep(path, 'pane list unavailable', 'restore hc terminal reads and retry cleanup');
        continue;
      }
      if (union === null) {
        keep(path, 'pane union unavailable', 'restore hc terminal reads and retry cleanup');
        continue;
      }
      if (livePaneInside(panesUnion, path)) {
        keep(path, 'live pane inside', 'removed once the pane closes or leaves this path');
        continue;
      }
      const inside: number[] = pidsInside(targets(), path);
      if (inside.length > 0) {
        keep(
          path,
          `process ${inside.join(', ')} inside`,
          'removed once these processes close their files or leave this path',
        );
        continue;
      }
      await removeWorktree(path, force, rule);
      continue;
    }

    // Unregistered entries (D1.2+): leaf-owned junk, orphan owner records,
    // dead-writer tmp files, then the unowned rule.
    const ownerSlug: string | undefined = matchSlug(name);
    const ownerLeaf: Leaf | undefined = ownerSlug === undefined ? undefined : leafBySlug.get(ownerSlug);
    if (ownerLeaf !== undefined) {
      // Leaf-owned junk (<slug>/<slug>-*) follows the leaf's tab, not git:
      // kept while the leaf runs, dropped once a finished owner's tab is gone.
      if (!finished(ownerLeaf)) {
        keep(path, 'active leaf', 'removed once the owning leaf finishes');
        continue;
      }
      if (live === null) {
        keep(path, 'pane list unavailable', 'restore hc terminal reads and retry cleanup');
        continue;
      }
      if (union === null) {
        keep(path, 'pane union unavailable', 'restore hc terminal reads and retry cleanup');
        continue;
      }
      if (tabLive(panes, ownerLeaf.state.tab) || foreignPaneInside(ownPanes, foreignPanes, path, ownerLeaf.state.tab)) {
        keep(path, 'live pane inside', 'removed once the pane closes or leaves this path');
        continue;
      }
      dropChecked(path);
      continue;
    }
    if (ownerSlug !== undefined) {
      keep(path, 'unknown directory', 'restore readable leaf ownership or remove the unregistered entry explicitly');
      continue;
    }
    if (/^batch-.*\.owner$/.test(name) && !existsSync(path.slice(0, -'.owner'.length))) {
      // A batch-<id>.owner record with no copy directory is swept with the
      // copy's own rule: a live owner may precede a copy still being created,
      // a dead or unreadable one is dropped once panes are available (D1.3).
      const record: Owner | undefined = readOwner(path);
      if (record !== undefined && !ownerDead(record)) keep(path, 'live owner', 'removed once the owner exits');
      else if (live === null) keep(path, 'pane list unavailable', 'restore hc terminal reads and retry cleanup');
      else if (union === null) keep(path, 'pane union unavailable', 'restore hc terminal reads and retry cleanup');
      else dropChecked(path);
      continue;
    }
    // Write-then-rename leftovers: only a dead writer's file is droppable.
    const tempMatch: RegExpMatchArray | null = name.match(/\.(\d+)\.tmp$/);
    if (tempMatch !== null && statSync(path, { throwIfNoEntry: false })?.isDirectory() !== true) {
      if (!pidAlive(Number(tempMatch[1]))) dropChecked(path);
      continue;
    }
    // The repo inventory is unprovable: an unclaimed entry may belong to a
    // leaf record the walk could not reach, so it is kept, never dropped.
    if (failures?.incomplete === true)
      keep(
        path,
        `leaf inventory unavailable: ${repo.name}`,
        'restore readable repository leaf records and retry cleanup',
      );
    else await dropUnowned(path);
  }

  const scratchRoot: string = dirname(leafTemp(repo, 'x'));
  if (existsSync(scratchRoot)) {
    const scratchByDir: Map<string, Leaf> = new Map(
      leaves.map((leaf) => [basename(leafTemp(repo, leaf.state.slug)), leaf]),
    );
    const ownTemps: Set<string> = new Set(['checkout', 'self-update'].map((slug) => basename(leafTemp(repo, slug))));
    for (const entry of readdirSync(scratchRoot, { withFileTypes: true })) {
      const dir: string = resolve(scratchRoot, entry.name);
      const leaf: Leaf | undefined = scratchByDir.get(entry.name);
      const keptBefore: number = kept.length;
      if (entry.isDirectory()) {
        const runEntries: Dirent[] = readdirSync(dir, { withFileTypes: true }).filter(
          (child) => child.isDirectory() && child.name.startsWith('run-'),
        );
        for (const child of runEntries) {
          const runRoot: string = resolve(dir, child.name);
          const refusalFile: string = resolve(runRoot, 'refusal.json');
          if (existsSync(refusalFile)) {
            let reason: string = 'publish refused';
            try {
              reason =
                'publish refused: ' +
                z.object({ reason: z.string() }).parse(JSON.parse(readFileSync(refusalFile, 'utf8'))).reason;
            } catch {
              // an unreadable refusal file still keeps the run root
            }
            keep(runRoot, reason, 'resolve the recorded publish refusal before removing the run');
            continue;
          }
          const ownerFile: string = resolve(runRoot, '.owner');
          if (!existsSync(ownerFile)) {
            // mkdtemp precedes the .owner write; birthtime measures that
            // window, mtime is the fallback where the filesystem reports none.
            const stat: Stats = statSync(runRoot);
            const created: number = stat.birthtimeMs > 0 ? stat.birthtimeMs : stat.mtimeMs;
            if (Date.now() - created < 60_000) {
              keep(runRoot, 'run younger than 60s', 'removed once it outlives the owner-record gap');
            } else await dropUnowned(runRoot);
            continue;
          }
          const owner: Owner | undefined = readOwner(ownerFile);
          if (owner === undefined) {
            keep(runRoot, 'invalid .owner record', 'repair the owner record so ownership can be checked');
            continue;
          }
          if (ownerDead(owner)) drop(runRoot);
          else keep(runRoot, 'run in progress', 'removed once the run owner exits');
        }
        if (leaf !== undefined) {
          // A leaf's temp lives only while its seat or a check uses it. Only
          // finished leaves report what stays; a finished leaf's temp also
          // stays while its slice still holds a running unit (D2).
          const done: boolean = finished(leaf);
          if (await broadcastInProgress(leaf.state, live))
            keep(dir, 'broadcast in progress', 'removed once the broadcast seat finishes');
          // An unfinished direct leaf keeps its temp: no seat pane ever has it as cwd, so
          // livePaneInside can never protect it. Failed direct leaves lose their temps exactly
          // as failed lifecycle leaves do.
          else if (leaf.state.direct === true && !done)
            keep(dir, 'active leaf', 'removed once the owning leaf finishes');
          else if (live === null) {
            if (done) keep(dir, 'pane list unavailable', 'restore hc terminal reads and retry cleanup');
          } else if (union === null) {
            if (done) keep(dir, 'pane union unavailable', 'restore hc terminal reads and retry cleanup');
          } else if (tabLive(live, leaf.state.tab) || livePaneInside(panesUnion, dir)) {
            if (done) keep(dir, 'live pane inside', 'removed once the pane closes or leaves this path');
          } else if (kept.length === keptBefore) {
            // An unreadable unit inventory is no proof of a busy slice, so the
            // temp is kept for every phase instead of falling to dropChecked.
            if (loadedSlices === null) {
              keep(dir, 'unit list unavailable', 'restore the systemd unit inventory and retry cleanup');
              continue;
            }
            const slice: string = leafSlice(repo, leaf.state.slug, homePath());
            if (
              loadedSlices !== null &&
              loadedSlices.has(slice) &&
              !stoppedSlices.has(slice) &&
              (await sliceHasProcess(slice))
            )
              keep(dir, 'slice holds a running unit', 'removed once the unit exits');
            else {
              dropChecked(dir);
              continue;
            }
          }
          continue;
        }
      }
      if (ownTemps.has(entry.name)) {
        // checkout/self-update dirs are akrogon's own: they stay while a kept
        // run or a registered worktree inside proves use, else idle-swept (D2).
        if (kept.length === keptBefore && ![...registered.keys()].some((path) => within(path, dir)))
          await dropUnowned(dir);
        continue;
      }
      if (kept.length === keptBefore) await dropUnowned(dir);
    }
    // An emptied repo-hash dir is itself junk.
    if (existsSync(scratchRoot) && readdirSync(scratchRoot).length === 0) dropChecked(scratchRoot);
  }

  // Prune on any removal: rmSync'd scratch dirs can hold inner worktrees whose
  // stale registrations only this pass clears.

  // Retired repo-side locks, exact names only: deleted when no process holds
  // them open and the pane list is available (D4).
  if (live !== null && union !== null)
    for (const lock of [
      resolve(repo.root, await command(['git', 'rev-parse', '--git-path', 'akrogon-base-runs.lock'], repo.root)),
      resolve(repo.root, 'issues/.lock'),
    ]) {
      if (!existsSync(lock)) continue;
      const inside: number[] = pidsInside(targets(), lock);
      if (inside.length > 0)
        keep(lock, `process ${inside.join(', ')} inside`, 'removed once these processes close the lock');
      else dropChecked(lock);
    }

  if (removed.length > 0)
    await withLock(await worktreeLock(repo.root), () => command(['git', 'worktree', 'prune'], repo.root));
  writeKeptReport(repo, kept, removedWorktrees);
  return { removed, kept };
}

// One host-wide step per pass: every loaded akrogon-l*.slice across all
// registered repos (open and closed leaf records) plus failed akrogon-run-*
// units. A slice matching a finished leaf follows the same rule as the per-repo
// step; a slice matching no leaf at all is left alone, since it may belong to
// another akrogon home (#151). A leaf-matched slice is stopped only for a repo in
// `acting`, the repos this pass reconciled; leaf-tab judgements read that
// repo's resolved session through panesForRepo while the filesystem veto keeps
// the cross-session panesOnce union.
export async function reconcileHost(
  repos: Repo[],
  acting: ReadonlySet<string>,
  live: Seen[] | null,
  panesOnce: () => Promise<Seen[] | null>,
  panesForRepo: (repo: Repo) => Promise<Seen[] | null>,
  unknown: boolean,
): Promise<void> {
  const kept: KeptEntry[] = [];
  const keep = (unit: string, reason: string, clears: string): void => {
    kept.push({ path: unit, reason, clears });
  };
  let panes: Seen[] | null = live;
  let fetched: boolean = live !== null;
  const livePanes = async (): Promise<Seen[] | null> => {
    if (!fetched) {
      panes = await panesOnce();
      fetched = true;
    }
    return panes;
  };
  // Per-repo pane views, fetched lazily and memoized so one session is read once.
  const repoPanes: Map<string, Promise<Seen[] | null>> = new Map();
  const repoView = (repo: Repo): Promise<Seen[] | null> => {
    const cached: Promise<Seen[] | null> | undefined = repoPanes.get(repo.name);
    if (cached !== undefined) return cached;
    const fetchedRepo: Promise<Seen[] | null> = panesForRepo(repo);
    repoPanes.set(repo.name, fetchedRepo);
    return fetchedRepo;
  };
  // One /proc scan per pass, run only when a candidate reaches removal.
  let scanned: Map<number, string[]> | undefined;
  const targets = (): Map<number, string[]> => scanned ?? (scanned = procTargets());
  const loaded: Set<string> | null = await loadedLeafSlices();
  // One leaf inventory per repo per pass, shared by the slice step and the scratch sweep.
  const inventories: Map<string, Inventory> = new Map();
  const inventoryOf = (repo: Repo): Inventory => {
    const cached: Inventory | undefined = inventories.get(repo.name);
    if (cached !== undefined) return cached;
    const read: Inventory = repoInventory(repo, ['open', 'closed']);
    inventories.set(repo.name, read);
    return read;
  };
  if (loaded !== null) {
    const leafOf: Map<string, { repo: Repo; leaf: Leaf }> = new Map();
    for (const repo of repos)
      for (const leaf of inventoryOf(repo).leaves)
        leafOf.set(leafSlice(repo, leaf.state.slug, homePath()), { repo, leaf });
    const own: Set<string> = ownSlices();
    const runs: Set<string> = new Set(liveRuns().map((record) => record.slice));
    for (const slice of [...loaded].sort()) {
      const match: { repo: Repo; leaf: Leaf } | undefined = leafOf.get(slice);
      if (match !== undefined) {
        const view: Seen[] | null = match.leaf.state.tab === undefined ? panes : await repoView(match.repo);
        const reason: string | null = await sliceKeepReason(slice, match.leaf, view, own, runs);
        if (reason !== null) {
          keep(slice, reason, 'removed once the pass, recorded run or live tab ends and pane inventory is available');
          continue;
        }
        if (!acting.has(match.repo.name)) {
          keep(slice, 'repo not reconciled by this pass', 'removed by a pass for that repo from its own hc session');
          continue;
        }
        const error: string | null = await stopSlice(slice);
        if (error !== null) keep(slice, error, 'resolve the systemd stop error and retry cleanup');
      }
    }
  }

  // Host filesystem sweep (D6): retired temp root, unregistered worktree-store
  // and leaf-temp repo dirs, temp-root strays, runs/last-start, dead-pid tmp
  // files and retired global locks. Every deletion needs panes available and
  // no pane cwd or process inside; dead-pid tmp files need neither.
  const dropPath = async (path: string, isDir: boolean): Promise<void> => {
    const view: Seen[] | null = await livePanes();
    if (view === null) {
      keep(path, 'pane list unavailable', 'restore hc terminal reads and retry cleanup');
      return;
    }
    if (isDir && livePaneInside(view, path)) {
      keep(path, 'live pane inside', 'removed once the pane closes or leaves this path');
      return;
    }
    const inside: number[] = pidsInside(targets(), path);
    if (inside.length > 0) {
      keep(
        path,
        `process ${inside.join(', ')} inside`,
        'removed once these processes close their files or leave this path',
      );
      return;
    }
    const owners: KeptEntry[] = ownerKeeps(path);
    if (owners.length > 0) {
      kept.push(...owners);
      if (!owners.some((entry) => entry.path === path))
        keep(path, 'live owner inside', 'removed once contained owners clear');
      return;
    }
    try {
      rmSync(path, { recursive: true, force: true });
    } catch (error) {
      keep(
        path,
        `delete failed: ${error instanceof Error ? error.message : String(error)}`,
        'resolve the filesystem error and retry cleanup',
      );
      return;
    }
    if (lstatSync(path, { throwIfNoEntry: false }) !== undefined)
      keep(path, 'delete failed: path still present', 'resolve the deletion failure and retry cleanup');
  };

  // Scratch sweep (H1 to H3): directories named scratch-* directly under the state home are removed
  // once nothing works on them — a possible maker judged against the folder's ctime, since copy tools
  // backdate mtimes but can never set a ctime back. With no scratch candidate the sweep reads nothing
  // of its own: panes, inventories, timings and live runs stay untouched.
  const sweepHome: string = homePath();
  const scratchCandidates: string[] = existsSync(sweepHome)
    ? readdirSync(sweepHome, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && entry.name.startsWith('scratch-'))
        .map((entry) => resolve(sweepHome, entry.name))
        .sort()
    : [];
  if (scratchCandidates.length > 0) {
    // A live seat is a live tab of the leaf or a loaded slice holding a process (H2).
    const seatLive = async (leaf: Leaf, view: Seen[]): Promise<boolean> => {
      if (tabLive(view, leaf.state.tab)) return true;
      const slice: string = leafSlice({ name: leaf.state.repo }, leaf.state.slug, homePath());
      return loaded !== null && loaded.has(slice) && (await sliceHasProcess(slice));
    };
    type GuardRow = { repo: Repo; leaf: Leaf; startMs: number | undefined };
    const rows: GuardRow[] = [];
    let directLeaf: { repo: Repo; leaf: Leaf } | undefined;
    for (const repo of repos) {
      let timings: TimingEvent[] | undefined;
      for (const leaf of inventoryOf(repo).leaves) {
        if (finished(leaf)) continue;
        if (leaf.state.direct === true) {
          directLeaf ??= { repo, leaf };
          continue;
        }
        timings ??= readTimings(repo.root);
        const start: string | undefined = timings
          .filter((event) => event.kind === 'visit_start' && event.slug === leaf.state.slug)
          .map((event) => event.ts)
          .sort()[0];
        rows.push({ repo, leaf, startMs: start === undefined ? undefined : Date.parse(start) });
      }
    }
    // Guard inputs are per-pass constants: a run record read once, the pane and unit inventories
    // as fetched, and each repo's leaf inventory completeness (H2's fail-safe cases).
    const runs: { sinceMs: number }[] = liveRuns().map((record) => ({ sinceMs: Date.parse(record.since) }));
    const inventoryUnsafe: boolean = repos.some((repo) => {
      const inv: Inventory = inventoryOf(repo);
      return inv.unreadable.length + inv.unknown.length + inv.foreign.length > 0;
    });
    for (const path of scratchCandidates) {
      try {
        const stat: Stats | undefined = lstatSync(path, { throwIfNoEntry: false });
        if (stat === undefined || stat.isSymbolicLink()) continue;
        const ctimeMs: number = stat.ctimeMs;
        const view: Seen[] | null = await livePanes();
        const unsafe: string | null =
          view === null
            ? 'scratch cleanup unsafe: pane inventory unavailable'
            : loaded === null
              ? 'scratch cleanup unsafe: unit inventory unavailable'
              : unknown
                ? 'scratch cleanup unsafe: registered repo unreadable'
                : inventoryUnsafe
                  ? 'scratch cleanup unsafe: leaf inventory incomplete'
                  : null;
        if (unsafe !== null) {
          keep(path, unsafe, 'restore the missing inventory and retry cleanup');
          continue;
        }
        if (directLeaf !== undefined) {
          keep(
            path,
            `unfinished direct leaf ${directLeaf.repo.name}/${directLeaf.leaf.state.slug}`,
            'removed once the direct leaf finishes',
          );
          continue;
        }
        let guarded: boolean = false;
        for (const row of rows) {
          if (!(await seatLive(row.leaf, view as Seen[]))) continue;
          const key: string = `${row.repo.name}/${row.leaf.state.slug}`;
          if (row.startMs === undefined) {
            keep(
              path,
              `no start recorded for unfinished leaf ${key}`,
              'removed once nothing unfinished could be a maker',
            );
            guarded = true;
            break;
          }
          // A tie keeps the folder. Both clocks quantize: the ISO row truncates to whole milliseconds
          // and the kernel floors ctime to its timer tick, each costing up to one millisecond
          // (measured on this host), so two events in wall-clock order can read inverted by up to
          // two milliseconds. The possible-maker test asks only whether the start could precede the
          // creation, so the tolerance joins the tie on the keep side.
          if (row.startMs <= ctimeMs + 2) {
            keep(
              path,
              `live seat of unfinished leaf ${key} started before the folder ctime`,
              'removed once no unfinished leaf could have made it',
            );
            guarded = true;
            break;
          }
        }
        if (guarded) continue;
        if (runs.some((record) => record.sinceMs <= ctimeMs + 2)) {
          keep(path, 'live run started before the folder ctime', 'removed once no live run could have made it');
          continue;
        }
        await dropPath(path, true);
      } catch (error) {
        keep(
          path,
          `cannot inspect: ${error instanceof Error ? error.message : String(error)}`,
          'resolve the filesystem error and retry cleanup',
        );
      }
    }
  }

  const retired: string = retiredLeafTempRoot();
  if (lstatSync(retired, { throwIfNoEntry: false }) !== undefined) await dropPath(retired, true);

  // ~/.akrogon/worktrees/<name> for an unregistered name may belong to another
  // home sharing this store, so it is reported, never deleted.
  const home: string = globalHome();
  const repoNames: Set<string> = new Set(repos.map((repo) => repo.name));
  const storeRoot: string = resolve(homedir(), '.akrogon/worktrees');
  if (existsSync(storeRoot))
    for (const entry of readdirSync(storeRoot)) {
      if (repoNames.has(entry)) continue;
      keep(resolve(storeRoot, entry), 'unregistered repo', 'register the repo or remove this path by hand');
    }

  // Entries directly under the leaf temp root; repo-hash dirs of registered
  // repos are skipped because the repo pass owns them. Any other name may be
  // another home's repo dir on this shared root, so it is reported, never deleted.
  const hex = (text: string): string => createHash('sha256').update(text).digest('hex');
  const repoHashes: Set<string> = new Set(repos.map((repo) => hex(repo.root).slice(0, 4)));
  const root: string = leafTempRoot();
  if (existsSync(root))
    for (const entry of readdirSync(root)) {
      const dir: string = resolve(root, entry);
      const tempMatch: RegExpMatchArray | null = entry.match(/\.(\d+)\.tmp$/);
      if (tempMatch !== null) {
        if (!pidAlive(Number(tempMatch[1]))) await dropPath(dir, false);
        continue;
      }
      const stat: Stats | undefined = lstatSync(dir, { throwIfNoEntry: false });
      if (stat === undefined) continue;
      if (stat.isDirectory() && repoHashes.has(entry)) continue;
      keep(dir, 'not a registered repo of this home', 'register the repo or remove this path by hand');
    }

  // <file>.<pid>.tmp under globalHome, runs/ and reconcile/ with a dead pid.
  for (const parent of [home, resolve(home, 'runs'), resolve(home, 'reconcile')]) {
    if (!existsSync(parent)) continue;
    for (const entry of readdirSync(parent)) {
      const tempMatch: RegExpMatchArray | null = entry.match(/\.(\d+)\.tmp$/);
      if (tempMatch === null || pidAlive(Number(tempMatch[1]))) continue;
      await dropPath(resolve(parent, entry), false);
    }
  }
  const lastStart: string = resolve(home, 'runs/last-start');
  if (existsSync(lastStart)) await dropPath(lastStart, false);

  // Dead verify pass dirs: the record carries the pass pid, and a finished
  // pass's waiter may still be draining, so only aged dirs are dropped.
  const passes: string = resolve(home, 'verify-passes');
  if (existsSync(passes))
    for (const entry of readdirSync(passes)) {
      const dir: string = resolve(passes, entry);
      const stat: Stats | undefined = lstatSync(dir, { throwIfNoEntry: false });
      if (stat === undefined || !stat.isDirectory()) continue;
      const record = readPassRecord(dir);
      if (record !== undefined && passLive(record)) {
        keep(dir, `verify pass ${record.run} in progress`, 'removed once the pass exits');
        continue;
      }
      if (Date.now() - stat.mtimeMs < 60 * 60_000) {
        keep(dir, 'verify pass younger than 60m', 'removed once the drain window closes');
        continue;
      }
      await dropPath(dir, true);
    }

  // Retired locks: two exact names and every runs/locks entry but the line
  // locks. Held open by no live process means free.
  const retiredLockDir: string = resolve(homedir(), '.akrogon');
  const runLocks: string = resolve(home, 'runs/locks');
  for (const lock of [
    resolve(retiredLockDir, 'run.lock'),
    resolve(retiredLockDir, 'framework-tests.lock'),
    ...(existsSync(runLocks)
      ? readdirSync(runLocks)
          .filter((name) => !name.startsWith('line-'))
          .map((name) => resolve(runLocks, name))
      : []),
  ]) {
    if (!existsSync(lock)) continue;
    const inside: number[] = pidsInside(targets(), lock);
    if (inside.length > 0)
      keep(lock, `process ${inside.join(', ')} inside`, 'removed once these processes close the lock');
    else await dropPath(lock, false);
  }

  writeKept(hostReportPath(), kept);
}
