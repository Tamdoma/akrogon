import { existsSync, readFileSync, realpathSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, relative, resolve, sep } from 'node:path';
import { parseEnv } from 'node:util';
import { z } from 'zod';
import {
  readGlobal,
  readRepo,
  currentRepo,
  requireRepo,
  commonDirectory,
  globalHome,
  expandPath,
  within,
  seats,
  worktreeStore,
  ensureLeafTemp,
  leafTemp,
  repoPrefix,
  type Repo,
  type GlobalConfig,
  type SlotConfig,
  canonicalPath,
  setupMarkerPath,
  INSTALL_LOCK_FILE,
} from './config';
import {
  readState,
  saveState,
  allLeaves,
  repoInventory,
  inventoryFailures,
  inventoryUnder,
  missingLeafMessage,
  findLeaf,
  closedLeaf,
  leafFolders,
  withLock,
  broadcastPending,
  refusePredatesHc,
  type DeliveryError,
  type SeatDeliveryError,
  type Prompted,
  type Batch,
  type Broadcast,
  type Tool,
  type Leaf,
  type State,
  type SeatRef,
  type Inventory,
  type Reset,
  worktreeLock,
} from './state';
import { leafRoute, requiredSlots, routing, type Phase, type Slot } from './routing';
import { command, quote, run, spawnCaptured, CommandError, type Result } from './shell';
import {
  docGet,
  end,
  HcError,
  keys,
  label,
  leafTab,
  renameTab,
  repoSpace,
  screen,
  send,
  sessions,
  probeTerminal,
  terminal,
  terminals,
  windowOpen,
  type Seen,
  type SpaceResolution,
} from './hc';
import { expectedTabName, startSeat, type Place, type Started } from './seat';
import { liveRuns } from './admission';
import { constructedEnv } from './run-check';
import { piSuccessor, transcriptFor, transcriptRecords, type TranscriptRecord } from './transcript';
import { checkBase, localBase, trackingRef } from './preflight';
import { checkLocation, ownModulesRefusal } from './guard';
import {
  attemptId,
  applyTop,
  branchSha,
  buildStack,
  hardenLocks,
  isAncestor,
  memberBase,
  removeEmptyUntrackedDirs,
  restackedHarden,
} from './batch';
import {
  clearBlockedNotices,
  clearBusyNotices,
  commandMerged,
  commitMove,
  completeOwner,
  dropSeatC,
  dropSeatD,
  repoNotices,
  stripHarden,
} from './phase';
import { noticeId, noticeState, removeNotice, writeNotice } from './notice';
import { landAlive, launchLand } from './land';
import { appendAttempt, readAttempts, readPressure, resolveTools, type PressureSnapshot } from './attempts';
import { mergedSlugs, readLog } from './log';
import { isPaused, readPaused } from './pause';
import { isStopped } from './stop';
import { selfUpdate } from './self-update';
import {
  blockDetail,
  dependentCounts,
  mergeQueue,
  twinConflict,
  unmergedDeps,
  type DepDetail,
  type QueueEntry,
} from './turn';
import {
  appendTiming,
  capacityWaits,
  currentVisit,
  recordWait,
  wakeRows,
  type TimingEvent,
  type WaitReason,
} from './timing';
import {
  closeMergedTab,
  leafSeats,
  reconcile,
  reconcileHost,
  reconcileNeedsPanes,
  registeredWorktrees,
  worktreeRemovable,
  type Seats,
} from './reconcile';

type Invocation = { skipped: Set<string>; dispatched: Set<string>; sessionRefusals: Set<string> };

// How long a slot A reset waits for its harness to show a fresh session, and then for the implement
// prompt's transcript to appear (plan D4, D7).
const RESET_CONFIRM_MS: number =
  z
    .string()
    .regex(/^[1-9][0-9]*$/)
    .transform(Number)
    .optional()
    .parse(process.env.AKROGON_RESET_CONFIRM_MS) ?? 30_000;

// The value `read` gives first within the reset bound, read every 200 ms (a transcript file or a screen
// line has no hc event), or null at the bound.
async function withinReset<T>(read: () => Promise<T | null>): Promise<T | null> {
  const deadline: number = Date.now() + RESET_CONFIRM_MS;
  for (;;) {
    const value: T | null = await read();
    if (value !== null || Date.now() >= deadline) return value;
    await Bun.sleep(200);
  }
}

const piFresh: string = 'New session started';
const piFreshCount = (shown: string): number => shown.split(piFresh).length - 1;
type DispatchOutcome = 'completed' | 'waiting' | 'skipped';

function report(invocation: Invocation, repo: string, path: string, error: Error, slug?: string): void {
  const key: string = `${repo}/${path}`;
  const identity: string = `${repo}/slug:${slug}`;
  if (invocation.skipped.has(key) || (slug !== undefined && invocation.skipped.has(identity))) return;
  invocation.skipped.add(key);
  if (slug !== undefined) invocation.skipped.add(identity);
  console.error(JSON.stringify({ repo, path, ...(slug === undefined ? {} : { slug }), error: error.message }));
}

// The repo's hc session and space. A refused session is reported once per repo per invocation;
// an invocation-scope failure (the session list itself) once across repos.
async function placeFor(invocation: Invocation, repo: Repo, path: string, slug?: string): Promise<Place | null> {
  const resolution: SpaceResolution = await repoSpace(repo);
  if (resolution.ok) return { session: resolution.session, space: resolution.space.id };
  const key: string = resolution.scope === 'invocation' ? '*' : repo.name;
  if (!invocation.sessionRefusals.has(key)) {
    invocation.sessionRefusals.add(key);
    report(invocation, repo.name, path, new Error(resolution.reason), slug);
  }
  return null;
}

function liveSeat(t: Seen | undefined): t is Seen {
  return t !== undefined && t.state === 'live';
}

const shellNames: ReadonlySet<string> = new Set(['sh', 'bash', 'dash', 'zsh', 'fish', 'ash', 'ksh', 'nu']);

// A live terminal hc recovered as a bare shell (plan D13): either parked — pid null with a death
// reason other than the still-starting spawn_pending — or respawned as the machine shell, which a
// shell foreground with a rewritten non-systemd-run argv shows. A seat's own launch argv starts
// with systemd-run, so an ordinary seat never matches even while its harness is still coming up.
export function recoveredShellSeat(t: Seen): boolean {
  if (t.state !== 'live' || t.status !== null) return false;
  const parked: boolean = t.pid === null && t.reason != null && t.reason !== 'spawn_pending';
  const spawned: boolean =
    t.foreground !== null &&
    t.foreground.name !== undefined &&
    shellNames.has(t.foreground.name) &&
    t.argv !== undefined &&
    t.argv.length > 0 &&
    basename(t.argv[0]) !== 'systemd-run';
  return parked || spawned;
}

function discover(repo: Repo, invocation: Invocation, areas: readonly string[] = ['open']): Inventory {
  const result: Inventory = repoInventory(repo, areas);
  for (const entry of result.unreadable) report(invocation, repo.name, entry.path, new Error(entry.error));
  for (const entry of result.unknown) report(invocation, repo.name, entry.path, new Error(entry.error));
  if (result.foreign.length > 0 && !invocation.skipped.has(repo.name)) {
    invocation.skipped.add(repo.name);
    for (const entry of result.foreign) invocation.skipped.add(`${repo.name}/${entry.path}`);
    console.error(
      JSON.stringify({
        repo: repo.name,
        path: result.foreign[0].path,
        error: `Foreign leaves in repo "${repo.name}": ${result.foreign.length} leaves stored under other keys`,
        count: result.foreign.length,
        paths: result.foreign,
      }),
    );
  }
  return result;
}

function registeredRepos(global: GlobalConfig, invocation: Invocation): { repos: Repo[]; unknown: boolean } {
  const repos: Repo[] = [];
  let unknown: boolean = false;
  for (const [name, path] of Object.entries(global.repos)) {
    try {
      repos.push(readRepo(name, path));
    } catch (error) {
      if (!(error instanceof Error)) throw error;
      report(invocation, name, expandPath(path, globalHome()), error);
      unknown = true;
    }
  }
  return { repos, unknown };
}

function inWorktree(cwd: string | null, leaf: Leaf): boolean {
  return cwd !== null && leaf.state.worktree !== undefined && within(cwd, leaf.state.worktree);
}

const STALL_MS: number = 60 * 60 * 1000;

async function observeBusy(
  repo: Repo,
  path: string,
  state: State,
  seat: Slot,
  t: Seen,
  now: number,
): Promise<{ state: State; notified: boolean }> {
  const id: string = noticeId(repo.name, 'busy', state.slug, seat);
  if (t.status?.state !== 'blocked' && state.blocked_notified[seat] !== undefined)
    state = await clearBlockedNotices(repo, path, state, seat);
  if (t.status?.state !== 'working' && t.status?.state !== 'blocked') {
    if (state.busy_since[seat] === undefined && state.busy_notified[seat] === undefined)
      return { state, notified: false };
    if (state.busy_notified[seat] === 'pending') removeNotice(await repoNotices(repo), id);
    const cleared: State = {
      ...state,
      busy_since: { ...state.busy_since, [seat]: undefined },
      busy_notified: { ...state.busy_notified, [seat]: undefined },
    };
    saveState(path, cleared);
    return { state: cleared, notified: false };
  }
  if (t.status?.state === 'blocked') {
    const blocked: string = noticeId(repo.name, 'blocked', state.slug, seat);
    if (state.blocked_notified[seat] === 'pending') {
      if (noticeState(await repoNotices(repo), blocked) === 'pending') return { state, notified: false };
      const shown: State = {
        ...state,
        blocked_notified: { ...state.blocked_notified, [seat]: 'shown' },
      };
      saveState(path, shown);
      return { state: shown, notified: false };
    }
    if (state.blocked_notified[seat] !== undefined) return { state, notified: false };
    const kind: string = t.status.kind ?? 'unknown';
    writeNotice(await repoNotices(repo), blocked, {
      title: `Blocked leaf: ${state.repo}/${state.slug} seat ${seat} (${kind})`,
      body: (await screen(t.session, t.address)).split('\n').slice(-40).join('\n'),
      attention: true,
    });
    const recorded: State = { ...state, blocked_notified: { ...state.blocked_notified, [seat]: 'pending' } };
    saveState(path, recorded);
    return { state: recorded, notified: true };
  }
  const since: string = state.busy_since[seat] ?? new Date(now).toISOString();
  const observed: State = { ...state, busy_since: { ...state.busy_since, [seat]: since } };
  if (state.busy_since[seat] === undefined) saveState(path, observed);
  if (observed.busy_notified[seat] === 'pending') {
    if (noticeState(await repoNotices(repo), id) === 'pending') return { state: observed, notified: false };
    const shown: State = { ...observed, busy_notified: { ...observed.busy_notified, [seat]: 'shown' } };
    saveState(path, shown);
    return { state: shown, notified: false };
  }
  const elapsed: number = now - Date.parse(since);
  if (elapsed <= STALL_MS || observed.busy_notified[seat] !== undefined) return { state: observed, notified: false };
  const minutes: number = Math.floor(elapsed / 60000);
  writeNotice(await repoNotices(repo), id, {
    title: `Busy leaf: ${state.repo}/${state.slug} seat ${seat} ${Math.floor(minutes / 60)}h${String(minutes % 60).padStart(2, '0')}m`,
    body: '',
    attention: false,
  });
  const recorded: State = { ...observed, busy_notified: { ...observed.busy_notified, [seat]: 'pending' } };
  saveState(path, recorded);
  return { state: recorded, notified: true };
}

// Busy observation of a direct leaf's recorded seats (plan D10): each probe runs in the ref's own
// session — addresses collide across sessions, so the repo session can never stand in. A probe
// error or a missing terminal is unobservable for that seat: no busy write and no throw, since a
// dead door terminal must not wedge the engine. Only the phase's required slots record busy_since;
// a non-required slot's busy_since is cleared even while its terminal works, and clearing needs no
// observation. Blocked and stall notices are never written: direct seats are shared terminals.
async function observeDirectSeats(path: string, state: State): Promise<State> {
  const required: readonly Slot[] = requiredSlots(state.phase, state.fix_rounds, 'direct');
  const writes: Partial<Record<Slot, string | undefined>> = {};
  for (const seat of ['A', 'B'] as const) {
    const ref: SeatRef | undefined = state.seat[seat];
    let busy: boolean | null = null;
    if (ref !== undefined) {
      const t: Seen | null = await probeTerminal(ref.session, ref.address);
      if (t !== null) busy = t.status?.state === 'working' || t.status?.state === 'blocked';
    }
    if (!required.includes(seat) || busy === false) writes[seat] = undefined;
    else if (busy === true) writes[seat] = state.busy_since[seat] ?? new Date().toISOString();
  }
  const changed: boolean = (['A', 'B'] as const).some(
    (seat) => seat in writes && writes[seat] !== state.busy_since[seat],
  );
  if (!changed) return state;
  const next: State = { ...state, busy_since: { ...state.busy_since, ...writes } };
  saveState(path, next);
  return next;
}

// Reconcile's view of the repo's session: every live terminal in it, labelled or not (plan D20). A
// refused session or a failed listing is unknown (null), which keeps every terminal-dependent item.
async function repoTerminals(repo: Repo): Promise<Seen[] | null> {
  const resolution: SpaceResolution = await repoSpace(repo);
  if (!resolution.ok) return null;
  return terminals(resolution.session, {}).catch((error: unknown): null => {
    if (error instanceof HcError) return null;
    throw error;
  });
}

// Every live session's terminals for the cross-session filesystem veto; no session folder or one
// failed listing makes the union unknown.
async function hostTerminals(): Promise<Seen[] | null> {
  try {
    const found: { live: string[] } = await sessions();
    return (await Promise.all(found.live.map((session: string) => terminals(session, {})))).flat();
  } catch (error) {
    if (error instanceof HcError || (error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw error;
  }
}

export async function createSparseWorktree(
  repo: Repo,
  path: string,
  ref: string,
  opts: { detach?: boolean; branch?: string },
): Promise<void> {
  checkLocation(path);
  const lock: string = await worktreeLock(repo.root);
  let added: boolean = false;
  try {
    await withLock(lock, () =>
      command(
        [
          'git',
          'worktree',
          'add',
          '--no-checkout',
          ...(opts.detach === true ? ['--detach'] : []),
          ...(opts.branch === undefined ? [] : ['-b', opts.branch]),
          path,
          ref,
        ],
        repo.root,
      ),
    );
    added = true;
    await command(['git', '-C', path, 'sparse-checkout', 'set', '--no-cone', '/*', '!/issues/'], repo.root);
    await command(['git', '-C', path, 'checkout'], repo.root);
  } catch (error) {
    if (added) await withLock(lock, () => command(['git', 'worktree', 'remove', '--force', path], repo.root));
    throw error;
  }
}

// Moves the leaf branch to the target sha, bound to the sha the caller proved the branch at:
// a branch that moved or vanished since the proof fails loudly in git, never overwritten.
export async function resetLeafBranch(repo: Repo, slug: string, target: string, expected: string): Promise<void> {
  await command(['git', 'update-ref', `refs/heads/${slug}`, target, expected], repo.root);
}

// The first worktree besides the store that reserves the leaf branch, either by a symbolic
// checkout or by a paused rebase, which detaches HEAD in that worktree while git keeps the
// branch reserved until the rebase finishes or aborts.
export async function branchReservation(
  root: string,
  slug: string,
  store: string,
): Promise<{ path: string; rebase: boolean; bisect: boolean } | undefined> {
  // Git registers worktrees by their real path, so a store path written through a symlinked home
  // never string-matches: compare filesystem identity everywhere the store meets the list.
  const realStore: string = canonicalPath(store);
  const rows: [string, { branch?: string }][] = [...(await registeredWorktrees(root)).entries()].filter(
    ([p]) => canonicalPath(p) !== realStore,
  );
  const holder: [string, { branch?: string }] | undefined = rows.find(([, row]) => row.branch === slug);
  if (holder !== undefined) return { path: holder[0], rebase: false, bisect: false };
  for (const [p] of rows) {
    if (!existsSync(resolve(p, '.git'))) continue;
    for (const dir of ['rebase-merge', 'rebase-apply']) {
      const probe: string = await command(['git', 'rev-parse', '--git-path', dir], p);
      const name: string = resolve(p, probe, 'head-name');
      if (existsSync(name) && readFileSync(name, 'utf8').trim() === `refs/heads/${slug}`)
        return { path: p, rebase: true, bisect: false };
    }
    const bisectProbe: string = await command(['git', 'rev-parse', '--git-path', 'BISECT_START'], p);
    const bisectStart: string = resolve(p, bisectProbe);
    if (existsSync(bisectStart) && readFileSync(bisectStart, 'utf8').trim().split(/\s+/).includes(slug))
      return { path: p, rebase: false, bisect: true };
  }
  return undefined;
}

// The setup step failed in a harden visit, unlike an error that says nothing about the worktree.
class WorktreeSetupError extends Error {}

// The due test of the setup step, shared between allocate's pre-computation and the gate in
// ensureWorktree: the repo configures a setup and the marker at the worktree's git path is missing
// or holds another string. A worktree that does not exist yet has no marker, so setup is due.
async function setupDue(repo: Repo, path: string): Promise<boolean> {
  if (repo.config.setup === undefined) return false;
  if (!existsSync(path)) return true;
  const marker: string = await setupMarkerPath(path);
  return !existsSync(marker) || readFileSync(marker, 'utf8') !== repo.config.setup;
}

async function ensureWorktree(
  repo: Repo,
  leaf: Leaf,
  live: boolean,
  busy: string | null,
): Promise<State | { busy: string }> {
  const path: string = resolve(worktreeStore(repo), leaf.state.slug);
  const slug: string = leaf.state.slug;
  if (leaf.state.worktree !== undefined && leaf.state.worktree !== path)
    throw new Error(
      `Worktree path mismatch: recorded "${leaf.state.worktree}", expected "${path}". Move the worktree to the expected path and reconcile Git metadata and state.worktree, or restore the previous repository/worktree root.`,
    );
  const present: boolean = existsSync(path);
  if (present) {
    if (realpathSync(await command(['git', 'rev-parse', '--show-toplevel'], path)) !== realpathSync(path))
      throw new Error(`Not a worktree root: ${path}`);
    const expectedCommon: string | null = await commonDirectory(repo.root);
    const actualCommon: string | null = await commonDirectory(path);
    if (expectedCommon === null || expectedCommon !== actualCommon) throw new Error(`Unrelated worktree: ${path}`);
  }
  const branch: Result = await run(['git', 'show-ref', '--verify', '--quiet', `refs/heads/${slug}`], repo.root);
  if (branch.code !== 0 && branch.code !== 1) throw new CommandError(['git', 'show-ref', slug], repo.root, branch);
  if (leaf.state.worktree === undefined) {
    // First allocation. A leftover worth keeping is refused loudly, a commit-free leftover is
    // replaced from the tracking ref, and only a branch with commits of its own is adopted.
    const step: string = `inspect or save the work in ${path}, then run: git worktree remove --force ${quote(path)}`;
    const ref: string = `refs/heads/${slug}`;
    if (present) {
      const symbolic: Result = await run(['git', 'symbolic-ref', '-q', 'HEAD'], path);
      if (symbolic.code !== 0 && symbolic.code !== 1)
        throw new CommandError(['git', 'symbolic-ref', '-q', 'HEAD'], path, symbolic);
      if (symbolic.code === 1) {
        const head: string = await command(['git', 'rev-parse', 'HEAD'], path);
        throw new Error(
          `Refusing first allocation of leaf ${slug}: ${path} is on a detached HEAD at ${head}; ` +
            `it is never removed or adopted. Inspect ${path} and switch it back onto the leaf branch or remove it with: git worktree remove --force ${quote(path)}`,
        );
      }
      if (symbolic.stdout !== ref)
        throw new Error(
          `Refusing first allocation of leaf ${slug}: ${path} is on branch ${symbolic.stdout.slice('refs/heads/'.length)}, not ${slug}; ` +
            `it is never removed or adopted. Inspect ${path} and switch it back onto the leaf branch or remove it with: git worktree remove --force ${quote(path)}`,
        );
      if (branch.code !== 0)
        throw new Error(
          `Refusing first allocation of leaf ${slug}: ${path} is on the unborn branch ${slug}: HEAD names ${ref} but that ref does not exist; ` +
            `it is never removed or adopted. Inspect ${path} and switch it back onto the leaf branch or remove it with: git worktree remove --force ${quote(path)}`,
        );
    }
    if (branch.code === 0) {
      const provenSha: string = await command(['git', 'rev-parse', `refs/heads/${slug}`], repo.root);
      const trackingSha: string = await localBase(repo);
      if (await isAncestor(repo.root, provenSha, trackingSha)) {
        // Commit-free leftover: worth nothing, but only once it proves clean. Replace it
        // through today's creation path after a bound reset, so a moved ref fails loudly.
        const lock: string = await worktreeLock(repo.root);
        await withLock(lock, async () => {
          // Every check runs before the first mutation: a refusal never leaves the store
          // worktree removed or the branch moved.
          const refuseReservation = async (): Promise<void> => {
            const reserved: { path: string; rebase: boolean; bisect: boolean } | undefined = await branchReservation(
              repo.root,
              slug,
              path,
            );
            if (reserved === undefined) return;
            if (reserved.bisect)
              throw new Error(
                `Refusing first allocation of leaf ${slug}: the commit-free branch ${slug} is reserved by a bisect in progress in ${reserved.path}; ` +
                  `moving it would corrupt that bisect. Finish or abort the bisect there: git bisect reset`,
              );
            if (reserved.rebase)
              throw new Error(
                `Refusing first allocation of leaf ${slug}: the commit-free branch ${slug} is reserved by a rebase in progress in ${reserved.path}; ` +
                  `moving it would corrupt that rebase. Finish or abort the rebase there: git rebase --continue or git rebase --abort`,
              );
            throw new Error(
              `Refusing first allocation of leaf ${slug}: the commit-free branch ${slug} is checked out in ${reserved.path}; ` +
                `moving it would strand that worktree. Switch that worktree off the branch or remove it: git worktree remove ${quote(reserved.path)}`,
            );
          };
          if (present) {
            const row: { locked: string | false } | undefined = [
              ...(await registeredWorktrees(repo.root)).entries(),
            ].find(([p]) => canonicalPath(p) === canonicalPath(path))?.[1];
            const locked: boolean = row !== undefined && row.locked !== false;
            const unlock: string = `git worktree unlock ${quote(path)}`;
            const verdict: { ok: true } | { ok: false; reason: string } = await worktreeRemovable(repo, path);
            if (!verdict.ok) {
              const status: Result = await run(['git', '-C', path, 'status', '--porcelain'], repo.root);
              const files: string[] = status.code === 0 && status.stdout !== '' ? status.stdout.split('\n') : [];
              const list: string =
                files.length === 0
                  ? ''
                  : ` changed files (${files.length} total${files.length > 20 ? ', first 20' : ''}):\n${files
                      .slice(0, 20)
                      .map((line) => line.slice(3))
                      .join('\n')}\n`;
              throw new Error(
                `Refusing first allocation of leaf ${slug}: leftover ${path} is kept: ${verdict.reason}.\n${list}` +
                  `${locked ? `The worktree is locked. Run: ${unlock}, then: ` : ''}${step}`,
              );
            }
            if (locked)
              throw new Error(
                `Refusing first allocation of leaf ${slug}: leftover ${path} is locked.\n` +
                  `Run: ${unlock}, then: git worktree remove --force ${quote(path)}`,
              );
            await refuseReservation();
            const removal: Result = await run(['git', 'worktree', 'remove', path], repo.root);
            if (removal.code !== 0)
              throw new Error(
                `Refusing first allocation of leaf ${slug}: git refused to remove ${path}: ${removal.stderr}\n` +
                  (removal.stderr.includes('lock') ? `run: ${unlock}, then: ` : '') +
                  step,
              );
          } else {
            await refuseReservation();
          }
          // Re-read after the removal: a checkout appearing during it is caught before the
          // bound reset, which itself still fails loudly on a moved or vanished ref.
          await refuseReservation();
          await resetLeafBranch(repo, slug, trackingSha, provenSha);
        });
      }
    }
  }
  const preexisting: boolean = existsSync(path);
  if (!preexisting) {
    await createSparseWorktree(repo, path, branch.code === 0 ? slug : trackingRef(repo), {
      branch: branch.code === 0 ? undefined : slug,
    });
  }
  // The setup step: the configured setup runs once per checkout state in the leaf worktree, keyed
  // by the marker at the worktree's git path. Due and busy returns here, before writeLeafEnv, so
  // .env and env_names/env_generation stay in step.
  const pending: { setup: string; marker: string } | undefined =
    repo.config.setup === undefined ? undefined : { setup: repo.config.setup, marker: await setupMarkerPath(path) };
  const due: boolean = await setupDue(repo, path);
  if (due && busy !== null) return { busy };
  const wrote: boolean = await writeLeafEnv(repo, path, live);
  if (due && pending !== undefined) {
    try {
      rmSync(pending.marker, { force: true });
      // The leaf temp the setup inherits as TMPDIR, created here and not earlier: a pass that
      // never reaches the setup step leaves no sweepable directory behind.
      ensureLeafTemp(repo, slug);
      const lock: string = resolve(path, await command(['git', 'rev-parse', '--git-path', INSTALL_LOCK_FILE], path));
      // AKROGON_RUN and CLAUDECODE never reach the setup child: config env/pass_env entries can
      // forward CLAUDECODE from the caller, and neither name belongs to a dependency install.
      const env: Record<string, string> = constructedEnv(repo, leafTemp(repo, slug));
      delete env.AKROGON_RUN;
      delete env.CLAUDECODE;
      const result = await spawnCaptured(['flock', lock, 'sh', '-c', pending.setup], { cwd: path, env });
      if (result.code !== 0) throw new CommandError(['flock', lock, 'sh', '-c', pending.setup], path, result);
      const refusal: string | null = await ownModulesRefusal(path);
      if (refusal !== null)
        throw new CommandError(['akrogon', 'guard', 'own-modules'], path, { code: 1, stdout: '', stderr: refusal });
      writeFileSync(pending.marker, pending.setup);
    } catch (error) {
      // A worktree this call created is removed on the setup failure; an existing or adopted one
      // is kept unmarked. saveState never runs, so no worktree: is recorded either way.
      if (!preexisting) {
        const removalLock: string = await worktreeLock(repo.root);
        await withLock(removalLock, () => command(['git', 'worktree', 'remove', '--force', path], repo.root));
      }
      throw leaf.state.phase === 'harden' ? new WorktreeSetupError((error as Error).message) : error;
    }
  }
  const state: State = {
    ...leaf.state,
    worktree: path,
    env_names: wrote ? repo.config.env : leaf.state.env_names,
    env_generation:
      wrote && leaf.state.worktree !== undefined ? leaf.state.env_generation + 1 : leaf.state.env_generation,
  };
  saveState(leaf.path, state);
  return state;
}

export async function writeLeafEnv(repo: Repo, worktree: string, live: boolean): Promise<boolean> {
  const link: string = resolve(worktree, '.env');
  const tracked: Result = await run(['git', 'ls-files', '--error-unmatch', '.env'], worktree);
  if (tracked.code === 0) throw new Error(`Refusing .env write at ${link}: path is tracked by git`);
  if (tracked.code !== 1) throw new CommandError(['git', 'ls-files', '--error-unmatch', '.env'], worktree, tracked);
  const ignored: Result = await run(['git', 'check-ignore', '-q', '.env'], worktree);
  if (ignored.code === 1) throw new Error(`Refusing .env write at ${link}: path is not ignored by git`);
  if (ignored.code !== 0) throw new CommandError(['git', 'check-ignore', '-q', '.env'], worktree, ignored);
  const ignoredAtRoot: Result = await run(['git', 'check-ignore', '-q', '.env'], repo.root);
  if (ignoredAtRoot.code === 1)
    throw new Error(`Refusing .env write at ${link}: path is not ignored in the registered checkout ${repo.root}`);
  if (ignoredAtRoot.code !== 0) throw new CommandError(['git', 'check-ignore', '-q', '.env'], repo.root, ignoredAtRoot);
  if (live) return false;
  await emitEnvFile(repo, worktree, repo.config.env);
  return true;
}

export async function emitEnvFile(repo: Repo, worktree: string, names: string[]): Promise<void> {
  const link: string = resolve(worktree, '.env');
  const root: string = resolve(repo.root, '.env');
  const text: string = existsSync(root) ? readFileSync(root, 'utf8') : '';
  const parsed: Record<string, string | undefined> = parseEnv(text);
  const missing: string[] = names.filter((name) => parsed[name] === undefined);
  if (missing.length > 0)
    throw new Error(`Refusing .env write at ${link}: missing declared names in ${root}: ${missing.join(', ')}`);
  // parseEnv grammar (probe-verified): unquoted values end at # or a line edge
  // and a leading quote char opens quoting; single quotes and backticks are
  // verbatim except a literal \r (normalized to \n); double quotes unescape
  // \n and \r only (\\ stays literal). Emission reproduces the parsed value.
  // Emit the first encoding the same parseEnv reparses to the parsed value.
  // The candidate is sandwiched between context lines so an unclosed quote
  // that would swallow a neighbour also fails the check. Refusal can only
  // fire for a value no encoding round-trips.
  const context: string[] = ["Z1='x'", 'Z2="x"', 'Z3=`x`', 'Z4=x', "Y1='x'", 'Y2="x"', 'Y3=`x`', 'Y4=x'];
  const emit = (name: string, v: string): string | null => {
    const candidates: string[] = [
      v,
      `'${v}'`,
      `\`${v}\``,
      `"${v.replace(/\r/g, '\\r')}"`,
      `"${v.replace(/\r/g, '\\r').replace(/\n/g, '\\n')}"`,
    ];
    for (const c of candidates) {
      const lines: string[] = [...context.slice(0, 4), `KEY=${c}`, ...context.slice(4)];
      const check: Record<string, string | undefined> = parseEnv(lines.join('\n') + '\n');
      const keys: string[] = Object.keys(check);
      if (keys.length === 9 && keys.every((k) => check[k] === (k === 'KEY' ? v : 'x'))) return `${name}=${c}`;
    }
    return null;
  };
  const emitted: (string | null)[] = names.map((name) => emit(name, parsed[name]!));
  const unwritable: string[] = names.filter((_, i) => emitted[i] === null);
  if (unwritable.length > 0)
    throw new Error(`Refusing .env write at ${link}: unwritable declared values in ${root}: ${unwritable.join(', ')}`);
  const content: string = emitted.length > 0 ? emitted.join('\n') + '\n' : '';
  const rewritten: Record<string, string | undefined> = parseEnv(content);
  const differing: string[] = names.filter((name) => rewritten[name] !== parsed[name]);
  if (differing.length > 0)
    throw new Error(`Refusing .env write at ${link}: unwritable declared values in ${root}: ${differing.join(', ')}`);
  const gitDir: string = resolve(worktree, await command(['git', 'rev-parse', '--git-dir'], worktree));
  const temp: string = resolve(gitDir, `akrogon-env-${process.pid}`);
  writeFileSync(temp, content, { mode: 0o600 });
  renameSync(temp, link);
}

type ActiveCount = { total: number; repo: number; waiting: number };

// Active leaves on the machine and in one repo, counted by the same rule, and
// the repo's leaves waiting in merge behind the landing one. A waiter whose
// prerequisites are not all merged is left out: it waits on a leaf the cap
// would otherwise refuse.
async function activeCount(global: GlobalConfig, repoName: string, invocation: Invocation): Promise<ActiveCount> {
  const registered: ReturnType<typeof registeredRepos> = registeredRepos(global, invocation);
  let total: number = registered.unknown ? global.max_active : 0;
  let own: number = 0;
  let waiting: number = 0;
  const unfinished = (leaf: Leaf): boolean =>
    leaf.state.phase !== 'merged' && leaf.state.phase !== 'failed' && leaf.state.phase !== 'merge';
  const seated = (leaf: Leaf): boolean =>
    unfinished(leaf) && (leaf.state.tab !== undefined || leaf.state.worktree !== undefined);
  for (const repo of registered.repos) {
    const before: number = total;
    const inventory: Inventory = discover(repo, invocation);
    const resolution: SpaceResolution = await repoSpace(repo);
    if (resolution.ok) {
      const live: Set<string | undefined> = new Set(
        (await terminals(resolution.session, { akrogon: '1', 'akrogon.repo': repo.name })).map(
          (t: Seen) => t.labels['akrogon.leaf'],
        ),
      );
      total +=
        (inventory.unknown.length > 0
          ? global.max_active
          : inventory.leaves.filter((leaf) => unfinished(leaf) && live.has(leaf.state.slug)).length) +
        inventory.unreadable.length;
    } else {
      // A refused or unreadable session counts unreadable plus unfinished, never max_active. A
      // direct leaf is never seated: its shared terminals are no work of akrogon's, so it joins
      // neither the seated trigger nor the unfinished count.
      const counted: Leaf[] = inventory.leaves.filter((leaf) => leaf.state.direct !== true);
      total += inventory.unreadable.length + (counted.some(seated) ? counted.filter(unfinished).length : 0);
    }
    if (repo.name === repoName) {
      own = total - before;
      waiting = Math.max(
        0,
        inventory.leaves.filter(
          (leaf) => leaf.state.phase === 'merge' && unmergedDeps(repo, leaf, inventory.leaves).length === 0,
        ).length - 1,
      );
    }
  }
  return { total, repo: own, waiting };
}

// Which cap refuses a new leaf in the repo: the machine `max_active`, then the repo's own. Leaves
// waiting in merge never count toward the machine cap; they count toward the repo's own cap only
// for a leaf that never started, so a resume or a check.repair relaunch is never held behind them.
async function capRefusal(
  global: GlobalConfig,
  repo: Repo,
  invocation: Invocation,
  unstarted: boolean,
): Promise<string | undefined> {
  const count: ActiveCount = await activeCount(global, repo.name, invocation);
  const cap: number | undefined = repo.config.max_active;
  const waiting: number = unstarted ? count.waiting : 0;
  return count.total >= global.max_active
    ? `max_active ${global.max_active} reached (leaves waiting in merge are not counted)`
    : cap !== undefined && count.repo + waiting >= cap
      ? `${repo.name} max_active ${cap} reached, counting ${waiting} waiting in merge`
      : undefined;
}

type Allocation = { state: State; place: Place; seats: Seats };

// A recorded seat live with status working, blocked or null holds a due setup; the detail names the
// seat's slot, address and status (no status when null) for the refusal akrogon seat throws.
function busySeat(found: Seats): string | null {
  for (const slot of ['A', 'B', 'C', 'D'] as const) {
    const t: Seen | undefined = found[slot];
    if (!liveSeat(t)) continue;
    const status: string | null = t.status?.state ?? null;
    if (status === 'working' || status === 'blocked' || status === null)
      return `seat ${slot} at ${t.address} (${status ?? 'no status'})`;
  }
  return null;
}

// The busy detail for a due setup: a recorded busy seat, or else a live or waiting run-check of the
// leaf named by its check and run id.
function busyDetail(repo: Repo, slug: string, found: Seats): string | null {
  const seat: string | null = busySeat(found);
  if (seat !== null) return seat;
  const record = liveRuns().find((run) => run.repo === repo.name && run.leaf === slug);
  return record === undefined ? null : `run-check ${record.check} (run ${record.run})`;
}

// One allocation for dispatch and the start verb (plan I2): the repo's space, a capacity check when
// the leaf holds no live seat, the worktree with its .env, the leaf temp folder and the leaf's tab id.
async function allocate(
  global: GlobalConfig,
  repo: Repo,
  leaf: Leaf,
  invocation: Invocation,
): Promise<Allocation | null | { busy: string }> {
  refusePredatesHc(leaf.state);
  const place: Place | null = await placeFor(invocation, repo, leaf.path, leaf.state.slug);
  if (place === null) throw new Error(`Session refused for repo ${repo.name}`);
  repoPrefix(global, repo.name);
  const found: Seats = await leafSeats(place.session, repo, leaf.state);
  const live: boolean = liveSeat(found.A) || liveSeat(found.B) || liveSeat(found.C) || liveSeat(found.D);
  const busy: string | null = busyDetail(repo, leaf.state.slug, found);
  const due: boolean = await setupDue(repo, resolve(worktreeStore(repo), leaf.state.slug));
  // A due setup held by a busy seat or live run-check returns before any allocation work: the leaf
  // waits quietly for the next pass, so neither the capacity gate nor ensureWorktree's validation
  // or .env write may mask the busy outcome. Capacity never gates it, since it dispatches nothing.
  // For every other leaf the capacity refusal stands first: setup is owed before an eligible
  // delivery, not before capacity exists.
  if (busy !== null && due) return { busy };
  // A harden visit never asks for capacity: a finished issue must not wait behind a full machine.
  if (
    leaf.state.phase !== 'harden' &&
    !live &&
    (await capRefusal(global, repo, invocation, leaf.state.worktree === undefined)) !== undefined
  )
    return null;
  const worktree: State | { busy: string } = await ensureWorktree(repo, leaf, live, busy);
  if ('busy' in worktree) return worktree;
  ensureLeafTemp(repo, worktree.slug);
  const state: State = worktree.tab === undefined ? { ...worktree, tab: leafTab(repo.name, worktree.slug) } : worktree;
  saveState(leaf.path, state);
  return { state, place, seats: found };
}

// Why D must not start in this worktree yet, or undefined when the branch is checked out at
// the entry head and clean. Checked right before the start note and before setup runs.
async function hardenWorktreeRefusal(repo: Repo, state: State): Promise<string | undefined> {
  const harden = state.harden;
  if (harden === undefined) return 'seat D dropped before it started: the leaf holds no harden record';
  if (state.worktree === undefined || !existsSync(state.worktree))
    return 'seat D dropped before it started: no worktree is recorded';
  if ((await hardenLocks(state.worktree, state.slug)).some((path) => existsSync(path)))
    return 'seat D dropped before it started: Git has a lock on the worktree or branch';
  const onBranch: Result = await run(['git', 'symbolic-ref', '-q', 'HEAD'], state.worktree);
  if (onBranch.stdout.trim() !== `refs/heads/${state.slug}`)
    return `seat D dropped before it started: branch ${state.slug} is not checked out in the worktree`;
  const head: string = await command(['git', 'rev-parse', 'HEAD'], state.worktree);
  if (head !== harden.entry) return 'seat D dropped before it started: worktree HEAD is not the entry head';
  if ((await command(['git', 'status', '--porcelain'], state.worktree)) !== '')
    return 'seat D dropped before it started: worktree is not clean';
  return undefined;
}

function mergeExitContext(state: State): string {
  const exit = state.merge_exit;
  if (state.phase !== 'check.repair' || exit === undefined) return '';
  return (
    ` merge-exit=${exit.reason}` +
    (exit.run === undefined ? '' : ` run=${exit.run}`) +
    (exit.refusal === undefined ? '' : ` refusal=${exit.refusal}`) +
    (exit.base === undefined ? '' : ` base=${exit.base}`) +
    (exit.base_verdict === undefined ? '' : ` base_verdict=${exit.base_verdict}`) +
    (exit.top === undefined ? '' : ` top=${exit.top}`)
  );
}

function promptFor(state: State, slot: Slot, path: string): string {
  const skill: string | null = slot === 'C' ? 'attack-issue' : routing[state.phase].skill;
  if (skill === null) throw new Error(`Leaf ${state.slug} is ${state.phase}: no phase task`);
  return `${skill} ${state.slug} slot=${slot} phase=${state.phase} leaf=${path}${mergeExitContext(state)}`;
}

// Delivery to one seat (plan D13): start a missing or finished seat with the task; prompt a live idle
// seat once per turn; resettle a late start; fail the leaf on the third silent stop.
async function dispatchSlot(
  global: GlobalConfig,
  repo: Repo,
  leaf: Leaf,
  slot: Slot,
  prompt: string,
  allocation: { place: Place; seats: Seats },
): Promise<void> {
  const place: Place = allocation.place;
  const recorded: State = readState(leaf.path);
  if (recorded.phase !== leaf.state.phase || recorded.done.includes(slot)) return;
  const row = (outcome: 'delivered' | 'failed', session: string | null): void => {
    const now: State = readState(leaf.path);
    appendTiming(repo, {
      kind: 'prompt',
      slug: now.slug,
      slot,
      phase: now.phase,
      visit: currentVisit(readLog(repo.root), now.slug, now.phase),
      session,
      outcome,
    });
  };
  const timing = async (outcome: 'delivered' | 'failed', address: string): Promise<void> =>
    row(outcome, await transcriptFor({ session: place.session, address }));
  // After a reset the implement prompt's session is the first transcript the resolver names that is not
  // the retired planning one, or null at the bound; a pi seat in place is first labelled with the file its
  // new session wrote the prompt to (plan D7).
  const resetSession = (address: string, retired: string | null, pi: boolean): Promise<string | null> =>
    withinReset(async (): Promise<string | null> => {
      const successor: string | null = pi && retired !== null ? piSuccessor(retired, prompt) : null;
      if (successor !== null) await label(place.session, address, { 'akrogon.transcript': successor });
      const found: string | null = await transcriptFor({ session: place.session, address });
      return found === retired ? null : found;
    });
  const markAs = (mark: Reset | undefined): void => saveState(leaf.path, { ...readState(leaf.path), reset: mark });
  // The reset's last step: the implement prompt row names the post-reset session, then the mark goes. A
  // pass stopped between the two finds this visit's row already written and only drops the mark.
  const finish = async (
    address: string,
    retired: string | null,
    pi: boolean,
    outcome: 'delivered' | 'failed',
  ): Promise<void> => {
    const session: string | null = await resetSession(address, retired, pi);
    const now: State = readState(leaf.path);
    const visit: number = currentVisit(readLog(repo.root), now.slug, now.phase);
    const written: boolean = wakeRows(repo.root).some(
      (e: TimingEvent) =>
        e.kind === 'prompt' && e.slug === now.slug && e.slot === slot && e.phase === now.phase && e.visit === visit,
    );
    if (!written) row(outcome, session);
    markAs(undefined);
  };
  const prepare = async (): Promise<void> => {
    if (recorded.phase === 'merge' && recorded.worktree !== undefined && existsSync(recorded.worktree))
      await removeEmptyUntrackedDirs(recorded.worktree);
  };
  const known: Seen | undefined = allocation.seats[slot];
  const ref = recorded.seat[slot];
  // A terminal can disappear between discovery and this read.
  const lookup = async (address: string): Promise<Seen | undefined> => {
    try {
      return await terminal(place.session, address);
    } catch (error) {
      if (error instanceof HcError && error.kind === 'not_found') return undefined;
      throw error;
    }
  };
  const seat: Seen | undefined = known === undefined ? undefined : await lookup(known.address);
  // Slot C drops instead of failing the leaf at every bound B fails at (plan D3, D4). A failed
  // start counts as a loss; the third loss drops. True when the drop settled this dispatch.
  const dropC = async (reason: string, address?: string): Promise<boolean> =>
    dropSeatC(repo, { path: leaf.path, state: readState(leaf.path) }, reason, address);
  // Slot D drops at the first loss, error, failed start or delivery, and after three silent
  // turn ends; the loss reason names how long the visit had run (the scope limit ends it there).
  const dropD = async (reason: string, address?: string): Promise<void> => {
    await dropSeatD(repo, { path: leaf.path, state: readState(leaf.path) }, reason, {
      session: place.session,
      address,
    });
  };
  const lossReason = (detail: string): string => {
    const started: string | undefined = readState(leaf.path).harden?.started;
    const minutes: number =
      started === undefined ? 0 : Math.max(0, Math.floor((Date.now() - Date.parse(started)) / 60_000));
    return `seat D terminal ended after ${minutes} minutes: ${detail}`;
  };
  const chargeStartLoss = async (reason: string, address?: string): Promise<boolean> => {
    const now: State = readState(leaf.path);
    const lost: number = (now.lost.C ?? 0) + 1;
    // Forget the ended terminal with its loss so discovery cannot charge it again.
    saveState(leaf.path, { ...now, seat: { ...now.seat, C: undefined }, lost: { ...now.lost, C: lost } });
    return lost >= 3 && dropC(`seat C reached ${lost} losses: ${reason}`, address);
  };
  const start = async (): Promise<Started | undefined> => {
    const started: Started | undefined = await startSeat(
      global,
      repo,
      { path: leaf.path, state: recorded },
      slot,
      prompt,
      place,
    ).catch(async (error: Error): Promise<undefined> => {
      if (slot === 'D') {
        await dropD(`seat D failed to start: ${error.message}`);
        return undefined;
      }
      if (slot !== 'C' || !(error instanceof HcError) || error.argv[1] !== 'run') throw error;
      if (!(await chargeStartLoss(`hc refused to start C (${error.kind})`))) throw error;
      return undefined;
    });
    if (started === undefined) return;
    if (started.outcome !== 'failed') return started;
    const message: string = `Seat ${slot} of ${recorded.slug} failed to start at ${started.seat.address}`;
    if (slot === 'D') {
      await end(place.session, started.seat.address);
      await dropD(message, started.seat.address);
      return undefined;
    }
    if (slot === 'C') {
      await end(place.session, started.seat.address);
      if (await chargeStartLoss(message, started.seat.address)) return undefined;
    }
    throw new Error(message);
  };
  // Ends the recorded seat's terminal and starts a fresh one with the phase prompt.
  const restart = async (address: string): Promise<void> => {
    await end(place.session, address);
    await clearBlockedNotices(repo, leaf.path, readState(leaf.path), slot);
    await prepare();
    const started: Started | undefined = await start();
    if (started === undefined) return;
    await timing(started.outcome === 'confirmed' ? 'delivered' : 'failed', started.seat.address);
  };
  // Sends the phase prompt to A or B at `address`. `reset` marks the implement prompt that follows a reset:
  // its row names the post-reset session and then the mark goes.
  const deliver = async (address: string, reset?: { retired: string | null; pi: boolean }): Promise<void> => {
    await prepare();
    const reply: { started: boolean | null; status: string | null; turn: number } = await send(
      place.session,
      address,
      prompt,
    );
    const base: State = readState(leaf.path);
    saveState(
      leaf.path,
      reply.started === true
        ? {
            ...base,
            prompted: { ...base.prompted, [slot]: { turn: reply.turn, address } },
            delivery_error: { ...base.delivery_error, [slot]: undefined },
          }
        : {
            ...base,
            delivery_error: {
              ...base.delivery_error,
              [slot]: {
                code: 'not_started',
                address,
                turn: reply.turn,
                status: reply.status,
                screen: await screen(place.session, address),
                at: new Date().toISOString(),
              },
            },
          },
    );
    const outcome: 'delivered' | 'failed' = reply.started === true ? 'delivered' : 'failed';
    if (reset === undefined) await timing(outcome, address);
    else await finish(address, reset.retired, reset.pi, outcome);
  };
  // Slot A's reset mark applies to the terminal it names. A fallback mark may already have launched A's
  // replacement, which then holds the seat record; any other mark naming another terminal is dropped.
  const recordedMark: Reset | undefined = slot === 'A' && recorded.phase === 'implement' ? recorded.reset : undefined;
  const mark: Reset | undefined =
    recordedMark !== undefined && (recordedMark.address === ref?.address || recordedMark.stage === 'fallback')
      ? recordedMark
      : undefined;
  if (recordedMark !== undefined && mark === undefined) markAs(undefined);
  // The same-pane start (plan D5): the planned replacement of A, never a lost seat. A live A terminal of
  // this leaf other than the marked one is the replacement a stopped pass already launched: it is
  // adopted, never launched twice.
  const reopen = async (at: Reset): Promise<void> => {
    const old: Seen | undefined = await lookup(at.address);
    const retired: string | null =
      at.retired ?? (old === undefined ? null : await transcriptFor({ session: place.session, address: old.address }));
    markAs({ ...at, stage: 'fallback', retired });
    const launched: Seen | undefined = (
      await terminals(place.session, {
        akrogon: '1',
        'akrogon.repo': repo.name,
        'akrogon.leaf': recorded.slug,
        'akrogon.seat': 'a',
      })
    ).find((t: Seen) => t.address !== at.address);
    if (launched !== undefined) {
      // An argv task went in at launch; agy's is sent after its start, so only an agy turn proves it.
      const delivered: boolean =
        seats(global, repo, leaf.path).a.harness !== 'agy' || launched.turn > 0 || launched.status?.state === 'working';
      const now: State = readState(leaf.path);
      const proof: Prompted | string | undefined = now.prompted[slot];
      saveState(leaf.path, {
        ...now,
        seat: { ...now.seat, [slot]: { session: place.session, address: launched.address } },
        prompted: {
          ...now.prompted,
          [slot]: !delivered
            ? undefined
            : typeof proof === 'object' && proof.address === launched.address
              ? proof
              : { turn: 0, address: launched.address },
        },
      });
      if (delivered) return finish(launched.address, retired, false, 'delivered');
      // An agy A still starting gets its first task on a later pass; an idle one gets it now.
      const status: string | null = launched.status?.state ?? null;
      if (status !== 'idle' && status !== 'done') return;
      return deliver(launched.address, { retired, pi: false });
    }
    if (old !== undefined) await end(place.session, old.address);
    await clearBlockedNotices(repo, leaf.path, readState(leaf.path), slot);
    await prepare();
    const started: Started | undefined = await start();
    if (started === undefined) return;
    await finish(started.seat.address, retired, false, started.outcome === 'confirmed' ? 'delivered' : 'failed');
  };
  if (mark?.stage === 'fallback') return reopen(mark);
  if (seat === undefined || seat.state === 'finished' || recoveredShellSeat(seat)) {
    // A finished or vanished D terminal is a loss, not a silent turn end: drop at once instead
    // of restarting it (its scope limit ending it lands here, with the minutes in the reason).
    if (slot === 'D' && ref !== undefined) {
      await dropD(lossReason('seat D was lost before ending a turn'), ref.address);
      return;
    }
    if (mark !== undefined) return reopen(mark);
    const recordedPrompt = ref === undefined ? undefined : recorded.prompted[slot];
    const silentEnd: boolean =
      seat !== undefined &&
      typeof recordedPrompt === 'object' &&
      recordedPrompt !== undefined &&
      recordedPrompt.address === seat.address &&
      recordedPrompt.turn < seat.turn;
    // The recorded seat's turn ended silently before its terminal finished: count it at the same point
    // a live seat's end counts, then replace without charging a loss.
    if (silentEnd && seat !== undefined) {
      if (liveRuns().some((record) => record.repo === repo.name && record.leaf === leaf.state.slug)) return;
      const count: State = readState(leaf.path);
      const counted: State = {
        ...count,
        attempts: { ...count.attempts, [slot]: (count.attempts[slot] ?? 0) + 1 },
        prompted: { ...count.prompted, [slot]: undefined },
        lost: { ...count.lost, [slot]: 0 },
      };
      saveState(leaf.path, counted);
      if ((counted.attempts[slot] ?? 0) >= 3) {
        if (slot === 'C') await dropC(`seat C ended ${counted.attempts.C} turns without reporting`, seat.address);
        else if (slot === 'D')
          await dropD(`seat D ended ${counted.attempts[slot]} turns without reporting`, seat.address);
        else
          await commitMove(repo, { path: leaf.path, state: counted }, counted, 'failed', slot, {
            cause: 'attempts',
            phase: counted.phase,
            slot,
            reason: `seat ${slot} ended ${counted.attempts[slot]} turns without reporting`,
          });
        return;
      }
      await restart(seat.address);
      return;
    }
    if (ref !== undefined) {
      // The recorded seat died before ending a turn: evidence first (one row, before any removal),
      // then the loss charge, then the bound or the replacement.
      appendTiming(
        repo,
        seat === undefined
          ? { kind: 'seat_lost', slug: recorded.slug, slot, phase: recorded.phase, address: ref.address, gone: true }
          : {
              kind: 'seat_lost',
              slug: recorded.slug,
              slot,
              phase: recorded.phase,
              address: seat.address,
              turn: seat.turn,
              status: seat.status?.state ?? null,
              exit_code: seat.exit_code,
              signal: seat.signal,
              screen: (await screen(place.session, seat.address)).split('\n').slice(-40).join('\n'),
            },
      );
      if (seat !== undefined) await end(place.session, seat.address);
      const now: State = readState(leaf.path);
      const charged: State = { ...now, lost: { ...now.lost, [slot]: (now.lost[slot] ?? 0) + 1 } };
      saveState(leaf.path, charged);
      if (slot === 'D') {
        await dropD(lossReason('seat D was lost before ending a turn'), ref.address);
        return;
      }
      if ((charged.lost[slot] ?? 0) >= 3) {
        if (slot === 'C') await dropC(`seat C was lost 3 times before ending a turn`, ref.address);
        else
          await commitMove(repo, { path: leaf.path, state: charged }, charged, 'failed', slot, {
            cause: 'attempts',
            phase: charged.phase,
            slot,
            reason: `seat ${slot} was lost 3 times before ending a turn`,
          });
        return;
      }
    } else if (seat !== undefined) await end(place.session, seat.address);
    await clearBlockedNotices(repo, leaf.path, readState(leaf.path), slot);
    await prepare();
    const started: Started | undefined = await start();
    if (started === undefined) return;
    await timing(started.outcome === 'confirmed' ? 'delivered' : 'failed', started.seat.address);
    return;
  }
  // A reviewer hc reports in `error` (a provider block refusing every turn) is replaced once per
  // phase visit, charging neither a loss nor an attempt; a second error stops the leaf, or drops
  // C. B works only in check.review and check.repair, and C only in its first check.review, so
  // the slot alone scopes it to those phases.
  if ((slot === 'B' || slot === 'C' || slot === 'D') && seat.status?.state === 'error') {
    if (liveRuns().some((record) => record.repo === repo.name && record.leaf === leaf.state.slug)) return;
    const now: State = readState(leaf.path);
    if (slot === 'D') {
      const reason: string = `seat D reported hc error in ${now.phase}; its screen ends:\n${(
        await screen(place.session, seat.address)
      )
        .split('\n')
        .filter((line: string) => line.trim() !== '')
        .slice(-10)
        .join('\n')}`;
      await dropD(reason, seat.address);
      return;
    }
    if ((now.errored[slot] ?? 0) >= 1) {
      // hc keeps no kind or msg for `error`, so the harness's own error text is read off its screen.
      const reason: string = `seat ${slot} reported hc error twice in ${now.phase}; its screen ends:\n${(
        await screen(place.session, seat.address)
      )
        .split('\n')
        .filter((line: string) => line.trim() !== '')
        .slice(-10)
        .join('\n')}`;
      if (slot === 'C') await dropC(reason, seat.address);
      else
        await commitMove(repo, { path: leaf.path, state: now }, now, 'failed', slot, {
          cause: 'attempts',
          phase: now.phase,
          slot,
          reason,
        });
      return;
    }
    saveState(leaf.path, {
      ...now,
      errored: { ...now.errored, [slot]: (now.errored[slot] ?? 0) + 1 },
      prompted: { ...now.prompted, [slot]: undefined },
    });
    await restart(seat.address);
    return;
  }
  const { state } = await observeBusy(repo, leaf.path, recorded, slot, seat, Date.now());
  const status: string | null = seat.status?.state ?? null;
  const pi: boolean = mark !== undefined && seats(global, repo, leaf.path).a.harness === 'pi';
  // A confirmed reset whose implement prompt already went in (plan D6) is recorded whether or not A still
  // works on it: A's turn count moved past the one saved before the send, its proof was saved, or A's
  // post-reset transcript holds the prompt.
  if (mark?.stage === 'confirmed') {
    const before: number = z.number().parse(mark.turn);
    const proof: Prompted | string | undefined = state.prompted[slot];
    const current: string | null =
      pi && mark.retired !== null
        ? piSuccessor(mark.retired, prompt)
        : await transcriptFor({ session: place.session, address: seat.address });
    const sent: boolean =
      seat.turn > before ||
      (typeof proof === 'object' && proof.address === seat.address) ||
      (current !== null &&
        current !== mark.retired &&
        transcriptRecords(current, 0).some((r: TranscriptRecord) => r.text.includes(prompt)));
    if (sent) {
      if (!(typeof proof === 'object' && proof.address === seat.address)) {
        const base: State = readState(leaf.path);
        saveState(leaf.path, {
          ...base,
          prompted: { ...base.prompted, [slot]: { turn: before, address: seat.address } },
        });
      }
      return finish(seat.address, mark.retired, pi, 'delivered');
    }
  }
  const recordedError: DeliveryError | undefined = state.delivery_error[slot];
  const error: SeatDeliveryError | undefined =
    recordedError !== undefined && 'address' in recordedError && recordedError.address === seat.address
      ? recordedError
      : undefined;
  if (slot === 'D' && status !== 'working' && error !== undefined && error.turn >= seat.turn) {
    await dropD(`seat D prompt failed ${error.code} at turn ${error.turn} and its turn did not move`, seat.address);
    return;
  }
  // An undelivered C can be stuck at a permission prompt or have no status at all.
  if (slot === 'C' && status !== 'working' && error !== undefined && error.turn >= seat.turn) {
    await end(place.session, seat.address);
    await clearBlockedNotices(repo, leaf.path, state, slot);
    await dropC(`seat C prompt failed ${error.code} at turn ${error.turn} and its turn did not move`, seat.address);
    return;
  }
  if (status !== 'idle' && status !== 'done') return;
  if (mark !== undefined) {
    const kind: string = seats(global, repo, leaf.path).a.harness;
    if (mark.stage === 'keys') return reopen(mark);
    // A confirmed reset whose prompt has not gone in yet.
    if (mark.stage === 'confirmed') return deliver(seat.address, { retired: mark.retired, pi });
    // Reset in place (plan D3, D4): keys, never a send, then the harness's proof of a fresh session.
    const word: string | null = kind === 'claude' || kind === 'agy' ? 'clear' : kind === 'pi' ? 'new' : null;
    const retired: string | null = await transcriptFor({ session: place.session, address: seat.address });
    if (word === null || (kind !== 'pi' && retired === null)) return reopen({ ...mark, retired });
    const shown: number = kind === 'pi' ? piFreshCount(await screen(place.session, seat.address)) : 0;
    markAs({ ...mark, stage: 'keys', retired });
    await keys(place.session, seat.address, '/', ...word.split(''), 'enter');
    const fresh: true | null = await withinReset(async (): Promise<true | null> => {
      if (kind === 'pi') return piFreshCount(await screen(place.session, seat.address)) > shown ? true : null;
      const now: string | null = await transcriptFor({ session: place.session, address: seat.address });
      return now !== null && now !== retired ? true : null;
    });
    if (fresh === null) return reopen({ ...mark, stage: 'keys', retired });
    markAs({ ...mark, stage: 'confirmed', retired, turn: (await terminal(place.session, seat.address)).turn });
    return deliver(seat.address, { retired, pi: kind === 'pi' });
  }
  const recordedPrompt: Prompted | string | undefined = state.prompted[slot];
  if (error !== undefined && error.turn >= seat.turn) return;
  const prompted: Prompted | undefined =
    error !== undefined
      ? { turn: error.turn, address: seat.address }
      : typeof recordedPrompt === 'object' && recordedPrompt.address === seat.address
        ? recordedPrompt
        : undefined;
  if (error !== undefined)
    saveState(leaf.path, {
      ...state,
      prompted: { ...state.prompted, [slot]: prompted },
      delivery_error: { ...state.delivery_error, [slot]: undefined },
    });
  if (prompted === undefined) return deliver(seat.address);
  if (prompted.turn >= seat.turn) return;
  // A prompted turn ended without a report: while the leaf's own run-check is live or waiting it
  // may be mid-report, so the end counts and redelivers only once the record is gone.
  if (liveRuns().some((record) => record.repo === repo.name && record.leaf === leaf.state.slug)) return;
  const countedState: State = readState(leaf.path);
  const counted: State = {
    ...countedState,
    attempts: { ...countedState.attempts, [slot]: (countedState.attempts[slot] ?? 0) + 1 },
    prompted: { ...countedState.prompted, [slot]: undefined },
    lost: { ...countedState.lost, [slot]: 0 },
  };
  saveState(leaf.path, counted);
  if ((counted.attempts[slot] ?? 0) < 3) return deliver(seat.address);
  if (slot === 'D') await dropD(`seat D ended ${counted.attempts[slot]} turns without reporting`, seat.address);
  else if (slot === 'C') await dropC(`seat C ended ${counted.attempts.C} turns without reporting`, seat.address);
  else
    await commitMove(repo, { path: leaf.path, state: counted }, counted, 'failed', slot, {
      cause: 'attempts',
      phase: counted.phase,
      slot,
      reason: `seat ${slot} ended ${counted.attempts[slot]} turns without reporting`,
    });
}

async function dispatchLeaf(
  global: GlobalConfig,
  repo: Repo,
  identity: Leaf,
  picked: boolean,
  invocation: Invocation,
  isAutomatic: boolean,
): Promise<DispatchOutcome> {
  const slug: string = identity.state.slug;
  const end = (reason: WaitReason, blocking?: string): DispatchOutcome => {
    recordWait(repo, slug, reason, blocking);
    return 'waiting';
  };
  const inventory: Inventory = discover(repo, invocation);
  const leaf: Leaf | undefined = inventory.leaves.find((leaf) => leaf.state.slug === slug) ?? closedLeaf(repo, slug);
  if (leaf === undefined) {
    report(invocation, repo.name, identity.path, new Error(`Missing or unreadable leaf: ${slug}`), slug);
    return 'skipped';
  }
  const twin: { open: string; conflict: string } | null = twinConflict(repo, leaf.path);
  if (twin !== null) {
    report(
      invocation,
      repo.name,
      twin.open,
      new Error(`Twin owner folder: ${twin.open} conflicts with ${twin.conflict}`),
      slug,
    );
    return 'skipped';
  }
  if (isAutomatic && isPaused(repo.name)) return end('none');
  if (isStopped(repo.name, slug)) {
    if (!picked || isAutomatic) return end('none');
    report(invocation, repo.name, leaf.path, new Error(`Leaf is stopped: ${slug}; run akrogon start ${slug}`), slug);
    return 'skipped';
  }
  try {
    let state: State = readState(leaf.path);
    if (state.slug !== slug || state.repo !== repo.name) throw new Error(`Leaf identity changed: ${leaf.path}`);
    if (!wakeRows(repo.root).some((event) => event.kind === 'visit_start' && event.slug === slug))
      appendTiming(repo, {
        kind: 'visit_start',
        slug,
        phase: state.phase,
        visit: currentVisit(readLog(repo.root), slug, state.phase),
      });
    // Resolution is lazy: it happens only when a seat read is coming, so
    // paused, stopped, merged and wait-listed leaves never cost a session list.
    const ownPlace = (): Promise<Place | null> => placeFor(invocation, repo, leaf.path, slug);
    if (
      state.phase !== 'merged' &&
      state.phase !== 'failed' &&
      (state.seat.A !== undefined ||
        state.seat.B !== undefined ||
        state.seat.C !== undefined ||
        state.seat.D !== undefined)
    ) {
      if (state.direct === true) state = await observeDirectSeats(leaf.path, state);
      else {
        const place: Place | null = await ownPlace();
        if (place === null) return 'skipped';
        const found: Seats = await leafSeats(place.session, repo, state);
        for (const seat of ['A', 'B', 'C', 'D'] as const) {
          const t: Seen | undefined = found[seat];
          if (liveSeat(t)) state = (await observeBusy(repo, leaf.path, state, seat, t, Date.now())).state;
        }
      }
    }
    if (state.phase === 'merged') {
      await completeOwner(repo, { path: leaf.path, state }, false);
      recordWait(repo, slug, 'none');
      return 'completed';
    }
    if (state.phase === 'failed') {
      refusePredatesHc(state);
      state = await clearBusyNotices(repo, leaf.path, state);
      if (
        state.failure?.delivery === 'pending' &&
        noticeState(await repoNotices(repo), noticeId(repo.name, 'failed', slug)) === 'shown'
      ) {
        state = { ...state, failure: { ...state.failure, delivery: 'shown' } };
        saveState(leaf.path, state);
      }
      const tabbed: boolean = state.tab !== undefined && state.failure?.cause !== 'attempts';
      const place: Place | null = tabbed ? await ownPlace() : null;
      if (tabbed && place === null) return 'skipped';
      const live: boolean =
        place !== null &&
        (await terminals(place.session, { akrogon: '1', 'herdr.tab': z.string().parse(state.tab) })).length > 0;
      if (
        picked &&
        ((state.tab === undefined && state.worktree === undefined) || live || state.failure?.cause === 'attempts')
      )
        throw new Error(`Leaf is failed and needs phase recovery: ${slug}`);
      return end('none');
    }
    const detail: ReturnType<typeof blockDetail> = blockDetail(
      global,
      repo,
      { path: leaf.path, state },
      inventory.leaves,
    );
    if (detail?.kind === 'deps') {
      const deps: string = detail.deps.map((d) => `${d.slug} (${d.label})`).join(', ');
      const parked: DepDetail | undefined = detail.deps.find((d) => d.label === 'parked');
      const reason: WaitReason = parked === undefined ? 'prerequisite' : 'parked';
      if (picked && detail.deps.some((d) => ['failed', 'parked', 'unreadable', 'missing'].includes(d.label))) {
        recordWait(repo, slug, reason, parked?.slug ?? detail.deps[0].slug);
        throw new Error(`Leaf dependencies are not merged: ${slug}: ${deps}`);
      }
      if (picked) console.log(`waiting: ${slug} on ${deps}`);
      return end(reason, parked?.slug ?? detail.deps[0].slug);
    }
    if (detail?.kind === 'inputs') {
      recordWait(repo, slug, 'none');
      if (picked)
        throw new Error(
          `Leaf inputs are missing: ${slug}: ${detail.missing.map((g) => `${g.kind} ${g.name} in ${g.holder}`).join(', ')}`,
        );
      return 'waiting';
    }
    const turn: QueueEntry | undefined =
      state.phase === 'merge' ? mergeQueue(global, repo, inventory.leaves, () => readLog(repo.root))[0] : undefined;
    if (state.phase === 'merge')
      return end('merge_turn', turn === undefined || turn.leaf.state.slug === slug ? undefined : turn.leaf.state.slug);
    // A direct leaf owns its seats: the pass never places, allocates, prompts or ends anything
    // for it — dispatch reduces to the busy observation above (plan D10).
    if (state.direct === true) return end('none');
    seats(global, repo, leaf);
    // Mirrors ensureWorktree's path: a missing worktree needs remote proof, an existing one only local.
    // A replaced leftover passes the same local proof: the base the replace resets to is localBase itself.
    const mustCreate: boolean = !existsSync(resolve(worktreeStore(repo), slug));
    await checkBase(repo, mustCreate);
    const place: Place | null = await ownPlace();
    if (place === null) return 'skipped';
    // The one D start: a pass that finds the start note and no recorded D terminal drops the
    // visit instead of sending a new session into half-made edits. Right before the note (and
    // before setup) the branch must be checked out at the entry head and clean, or D drops
    // with nothing touched and the merge turn treats any files as today.
    if (state.phase === 'harden') {
      const harden = state.harden;
      if (harden === undefined) {
        await dropSeatD(repo, { path: leaf.path, state }, 'leaf in harden holds no harden record', {
          session: place.session,
        });
        return end('none');
      }
      if (harden.started !== undefined && state.seat.D === undefined) {
        await dropSeatD(
          repo,
          { path: leaf.path, state },
          'seat D start was interrupted before its terminal was recorded',
          { session: place.session },
        );
        return end('none');
      }
      if (harden.started === undefined) {
        const refusal: string | undefined = await hardenWorktreeRefusal(repo, state);
        if (refusal !== undefined) {
          await dropSeatD(repo, { path: leaf.path, state }, refusal, { session: place.session, reset: false });
          return end('none');
        }
        saveState(leaf.path, {
          ...readState(leaf.path),
          harden: { ...harden, started: new Date().toISOString() },
        });
        state = readState(leaf.path);
      }
    }
    // Nothing was started: takes the start note back, so a later pass can still start D.
    const releaseStart = (): void => {
      const now: State = readState(leaf.path);
      if (now.harden?.started !== undefined && now.phase === 'harden' && now.seat.D === undefined)
        saveState(leaf.path, { ...now, harden: { ...now.harden, started: undefined } });
    };
    let allocated: Allocation | null | { busy: string };
    try {
      allocated = await allocate(global, repo, { path: leaf.path, state }, invocation);
    } catch (error) {
      if (state.phase !== 'harden' || !(error instanceof WorktreeSetupError)) {
        releaseStart();
        throw error;
      }
      await dropSeatD(
        repo,
        { path: leaf.path, state: readState(leaf.path) },
        `seat D worktree setup failed: ${error.message}`,
        {
          session: place.session,
        },
      );
      return end('none');
    }
    if (allocated === null) return end('capacity');
    // Setup is due and a busy seat or live run-check holds the leaf: the leaf simply waits for the
    // next pass — no capacity row, no error, no skipped record.
    if ('busy' in allocated) {
      releaseStart();
      return end('none');
    }
    // A C drop inside dispatchSlot can settle the visit into its next phase (plan D3):
    // dispatch that phase's seats in this same pass, as the follow-up wake after a report.
    let roundState: State = allocated.state;
    for (;;) {
      for (const slot of requiredSlots(
        roundState.phase,
        roundState.fix_rounds,
        leafRoute(roundState),
        roundState.c_recipe !== undefined,
      )) {
        const delivery: string = `${repo.name}/${slug}/${roundState.phase}/${slot}`;
        if (invocation.dispatched.has(delivery)) continue;
        invocation.dispatched.add(delivery);
        await dispatchSlot(
          global,
          repo,
          { path: leaf.path, state: roundState },
          slot,
          promptFor(roundState, slot, leaf.path),
          allocated,
        );
      }
      const fresh: State = readState(leaf.path);
      if (
        fresh.phase === roundState.phase ||
        fresh.phase === 'merge' ||
        fresh.phase === 'merged' ||
        fresh.phase === 'failed'
      )
        break;
      roundState = fresh;
    }
    return end('none');
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    report(invocation, repo.name, leaf.path, error, slug);
    return 'skipped';
  }
}

async function sweepAll(global: GlobalConfig, invocation: Invocation, isAutomatic: boolean): Promise<void> {
  const { repos } = registeredRepos(global, invocation);
  for (const merged of [true, false])
    for (const repo of repos)
      await sweep(
        global,
        repo,
        discover(repo, invocation).leaves.filter((leaf) => (leaf.state.phase === 'merged') === merged),
        invocation,
        true,
        isAutomatic,
      );
}

// An unpaused repo with its capacity waiters (slug to wait start), read once per pass.
type RepoWaits = { repo: Repo; waiting: Map<string, string> };

// The automatic pass: seated and merged leaves resume, then capacity waiters refill free slots
// in wait order; a seated waiter (a restarted stop) is left to the refill so it keeps its place.
// Each unpaused repo's timings are read once per pass.
async function resumeRepos(
  global: GlobalConfig,
  repos: Repo[],
  invocation: Invocation,
  isAutomatic: boolean,
): Promise<void> {
  const swept: Set<string> = new Set(repos.map((repo) => repo.name));
  const unpaused: RepoWaits[] = registeredRepos(global, invocation)
    .repos.filter((repo) => !isPaused(repo.name))
    .map((repo) => ({ repo, waiting: capacityWaits(wakeRows(repo.root)) }));
  for (const { repo, waiting } of unpaused.filter((entry) => swept.has(entry.repo.name))) {
    const leaves: Leaf[] = discover(repo, invocation).leaves;
    const unlisted: Set<string> = new Set(
      leaves
        .filter((leaf) => leaf.state.tab === undefined && leaf.state.worktree === undefined)
        .flatMap((leaf) => leaf.state['blocked-by'])
        .filter((slug) => !leaves.some((leaf) => leaf.state.slug === slug)),
    );
    // An unstarted leaf wakes when a blocked-by slug is no open leaf but has a closed folder; that walk runs only then.
    // A slug whose folder prune cut wakes the same way through its surviving to: merged row in log.jsonl.
    const closed: Set<string> =
      unlisted.size === 0
        ? new Set()
        : new Set([
            ...leafFolders(resolve(repo.root, 'issues/closed')).map((path) => basename(path)),
            ...mergedSlugs(repo.root),
          ]);
    await sweep(
      global,
      repo,
      leaves.filter(
        (leaf) =>
          (leaf.state.phase === 'merged' ||
            leaf.state.tab !== undefined ||
            leaf.state.worktree !== undefined ||
            leaf.state['blocked-by'].some((slug) => unlisted.has(slug) && closed.has(slug))) &&
          !waiting.has(leaf.state.slug),
      ),
      invocation,
      false,
      isAutomatic,
      waiting.keys(),
    );
  }
  await refill(global, unpaused, invocation);
}

// A freed slot goes to the leaf that has waited longest on capacity, across every unpaused repo;
// a leaf whose repo is at its own cap stays waiting and the next one is tried.
async function refill(global: GlobalConfig, repos: RepoWaits[], invocation: Invocation): Promise<void> {
  const queue: { repo: Repo; leaf: Leaf; since: string }[] = repos
    .flatMap(({ repo, waiting }) => {
      const closedRoot: string = resolve(repo.root, 'issues/closed');
      return discover(repo, invocation).leaves.flatMap((leaf) => {
        const at: string | undefined = waiting.get(leaf.state.slug);
        return at === undefined || within(leaf.path, closedRoot) ? [] : [{ repo, leaf, since: at }];
      });
    })
    .sort((a, b) => a.since.localeCompare(b.since));
  for (const { repo, leaf } of queue) await dispatchLeaf(global, repo, leaf, false, invocation, true);
}

async function sweep(
  global: GlobalConfig,
  repo: Repo,
  leaves: Leaf[],
  invocation: Invocation,
  picked: boolean,
  isAutomatic: boolean,
  waiting: Iterable<string> = [],
): Promise<void> {
  if (isAutomatic && isPaused(repo.name)) return;
  const open: Leaf[] = discover(repo, invocation).leaves;
  const counts: Map<string, number> = dependentCounts(open);
  const closedRoot: string = resolve(repo.root, 'issues/closed');
  let closed: string[] | undefined;
  // The selection names the leaves; their phase is read here, under the lock.
  const seen: Set<string> = new Set();
  const pending: Leaf[] = leaves
    .filter((leaf) => !within(leaf.path, closedRoot))
    .map(
      (leaf) =>
        open.find((item) => item.state.slug === leaf.state.slug) ??
        closedLeaf(repo, leaf.state.slug, (closed ??= leafFolders(closedRoot))) ??
        leaf,
    )
    .filter((leaf) => {
      if (seen.has(leaf.state.slug)) return false;
      seen.add(leaf.state.slug);
      return true;
    });
  const named: Set<string> = new Set(pending.map((leaf) => leaf.state.slug));
  const reached: Set<string> = new Set([...named, ...waiting]);
  // Each completed leaf adds its dependents once, so no leaf is dispatched twice in one sweep.
  while (pending.length > 0) {
    pending.sort(
      (a, b) =>
        Number(b.state.phase === 'merged') - Number(a.state.phase === 'merged') ||
        (counts.get(b.state.slug) ?? 0) - (counts.get(a.state.slug) ?? 0),
    );
    const leaf: Leaf = pending.shift()!;
    const slug: string = leaf.state.slug;
    const outcome: DispatchOutcome = await dispatchLeaf(
      global,
      repo,
      leaf,
      picked && named.has(slug),

      invocation,
      isAutomatic,
    );
    if (outcome !== 'completed') continue;
    const woken: Leaf[] = open.filter(
      (item) => item.state['blocked-by'].includes(slug) && !reached.has(item.state.slug),
    );
    for (const item of woken) reached.add(item.state.slug);
    pending.push(...woken);
  }
}

// A refused session or a failed write keeps the record as it was, so the next pass tries again.
async function mergeNotice(repo: Repo, slug: string, notified: Batch['notified']): Promise<Batch['notified']> {
  if (notified === 'shown') return notified;
  const id: string = noticeId(repo.name, 'merged', slug);
  try {
    const folder: string = await repoNotices(repo);
    if (notified === 'pending') return noticeState(folder, id);
    writeNotice(folder, id, {
      title: `${repo.name}/${slug} merged, move it back`,
      body: `next: akrogon phase ${slug} merge`,
      attention: true,
    });
    return 'pending';
  } catch (error) {
    console.warn(
      JSON.stringify({
        warning: 'merge notice failed',
        slug,
        error: error instanceof Error ? error.message : String(error),
      }),
    );
    return notified;
  }
}

async function reconcileBatch(
  repo: Repo,
  holder: Leaf,
  invocation: Invocation,
  isAutomatic: boolean,
  pressureDir: string = '/proc/pressure',
): Promise<void> {
  const record: Batch | undefined = holder.state.batch;
  if (record === undefined) return;
  if (isAutomatic && isPaused(repo.name)) return;
  const inMerge: boolean = holder.state.phase === 'merge';
  if (inMerge && !(record.applied === true && record.candidate !== undefined)) return;
  const fetched: Result = await run(['git', 'fetch', repo.config.remote], repo.root);
  if (fetched.code !== 0) {
    report(
      invocation,
      repo.name,
      holder.path,
      new CommandError(['git', 'fetch', repo.config.remote], repo.root, fetched),
      holder.state.slug,
    );
    return;
  }
  await withLock(resolve(globalHome(), '.lock'), async () => {
    if (isAutomatic && isPaused(repo.name)) return;
    const fresh: Leaf | undefined = repoInventory(repo, ['open', 'closed']).leaves.find(
      (item) => item.state.slug === holder.state.slug,
    );
    const batch: Batch | undefined = fresh?.state.batch;
    if (
      fresh === undefined ||
      batch === undefined ||
      batch.attempt !== record.attempt ||
      (fresh.state.phase === 'merge' && !(batch.applied === true && batch.candidate !== undefined))
    )
      return;
    if (await landAlive(batch.attempt)) return;
    const end: PressureSnapshot | undefined =
      batch.pressure_start === undefined ? undefined : readPressure(pressureDir);
    const landed: boolean =
      batch.candidate !== undefined && (await isAncestor(repo.root, batch.candidate, trackingRef(repo)));
    if (!landed) {
      if ((fresh.state.phase === 'merge' || fresh.state.phase === 'failed') && batch.recorded !== true)
        appendAttempt(repo, holder.state.slug, batch, { outcome: 'red', cause: 'land_lost' }, end);
      saveState(fresh.path, { ...fresh.state, batch: undefined });
      return;
    }
    if ((fresh.state.phase === 'merge' || fresh.state.phase === 'failed') && batch.recorded !== true)
      appendAttempt(repo, holder.state.slug, batch, { outcome: 'merged' }, end);
    const holderNow: Leaf | undefined = repoInventory(repo, ['open', 'closed']).leaves.find(
      (item) => item.state.slug === holder.state.slug,
    );
    if (holderNow === undefined) return;
    if (holderNow.state.phase === 'merge') {
      await commandMerged(repo, holderNow, z.string().parse(batch.candidate));
      const remaining: Leaf | undefined = repoInventory(repo, ['open', 'closed']).leaves.find(
        (item) => item.state.slug === holder.state.slug,
      );
      if (remaining !== undefined) saveState(remaining.path, { ...remaining.state, batch: undefined });
    } else if (holderNow.state.phase === 'failed') {
      const notified: Batch['notified'] = await mergeNotice(repo, holderNow.state.slug, batch.notified);
      saveState(holderNow.path, { ...holderNow.state, batch: { ...batch, notified, recorded: true } });
    } else saveState(holderNow.path, { ...holderNow.state, batch: undefined });
  });
}

// The leaves of the holder's own issue, read completely across open and closed: any
// unreadable, unknown or foreign leaf there makes the issue incomplete for a harden entry.
function hardenIssueLeaves(repo: Repo, holder: Leaf): { leaves: Leaf[]; complete: boolean } {
  const inv: Inventory = repoInventory(repo, ['open', 'closed']);
  const leaves: Leaf[] = [];
  let complete: boolean = true;
  for (const area of ['open', 'closed']) {
    const areaRoot: string = resolve(repo.root, 'issues', area);
    if (!within(holder.path, areaRoot)) continue;
    const parts: string[] = relative(areaRoot, dirname(holder.path)).split(sep).filter(Boolean);
    for (const other of ['open', 'closed']) {
      const under: Inventory = inventoryUnder(inv, resolve(repo.root, 'issues', other, ...parts));
      leaves.push(...under.leaves);
      if (under.unreadable.length + under.unknown.length + under.foreign.length > 0) complete = false;
    }
    break;
  }
  return { leaves, complete };
}

// The harden entry conditions, read inside the merge turn's lock: a lifecycle leaf, a D
// recipe that resolves, every other leaf of its own issue merged, and no harden record yet
// on any of them (the holder included), so exactly one leaf of a finished issue enters.
function hardenEntryDue(
  global: GlobalConfig,
  repo: Repo,
  holder: Leaf,
): { recipe: SlotConfig; siblings: Leaf[] } | undefined {
  if (holder.state.direct === true) return undefined;
  const { leaves, complete } = hardenIssueLeaves(repo, holder);
  if (!complete || !leaves.some((leaf) => leaf.path === holder.path)) return undefined;
  if (leaves.some((leaf) => leaf.state.harden !== undefined)) return undefined;
  const siblings: Leaf[] = leaves.filter((leaf) => leaf.path !== holder.path);
  if (siblings.some((leaf) => leaf.state.phase !== 'merged')) return undefined;
  let recipe: SlotConfig | undefined;
  try {
    recipe = seats(global, repo, holder).d;
  } catch {
    return undefined;
  }
  return recipe === undefined ? undefined : { recipe, siblings };
}

function writeHardenRanges(repo: Repo, holder: Leaf, siblings: Leaf[], builtOn: string, top: string): void {
  const rows = readAttempts(repo);
  const lines: string[] = ['# Harden ranges', '', `leaf ${holder.state.slug}: ${builtOn}..${top}`];
  const unknown: string[] = [];
  for (const sibling of siblings) {
    const row = rows.findLast((entry) => entry.holder === sibling.state.slug && entry.outcome === 'merged');
    if (row === undefined || row.built_on === '' || row.tested_top === undefined) unknown.push(sibling.state.slug);
    else lines.push(`sibling ${sibling.state.slug}: ${row.built_on}..${row.tested_top}`);
  }
  lines.push(`unknown: ${unknown.length === 0 ? 'none' : unknown.join(', ')}`);
  writeFileSync(resolve(holder.path, 'harden-ranges.md'), lines.join('\n') + '\n');
}

async function mergeTurn(
  global: GlobalConfig,
  repo: Repo,
  invocation: Invocation,
  isAutomatic: boolean,
  pressureDir: string = '/proc/pressure',
): Promise<void> {
  if (isAutomatic && isPaused(repo.name)) return;
  await broadcastPass(global, repo, invocation);
  const inventory: Inventory = discover(repo, invocation, ['open', 'closed']);
  for (const leaf of inventory.leaves.filter((item) => item.state.batch !== undefined)) {
    try {
      await reconcileBatch(repo, leaf, invocation, isAutomatic, pressureDir);
    } catch (error) {
      if (!(error instanceof Error)) throw error;
      report(invocation, repo.name, leaf.path, error, leaf.state.slug);
    }
  }
  const holder: Leaf | undefined = mergeQueue(global, repo, discover(repo, invocation).leaves, () =>
    readLog(repo.root),
  )[0]?.leaf;
  if (holder === undefined) return;
  if (isStopped(repo.name, holder.state.slug)) return;
  const recorded: Batch | undefined = holder.state.batch;
  if (recorded !== undefined && recorded.applied === true && recorded.top !== undefined) {
    if (await landAlive(recorded.attempt)) {
      recordWait(repo, holder.state.slug, 'merge_turn');
      return;
    }
    await withLock(resolve(globalHome(), '.lock'), async () => {
      const batch: Batch | undefined = readState(holder.path).batch;
      if (batch?.attempt !== recorded.attempt || batch.applied !== true || batch.top === undefined) return;
      if (await landAlive(batch.attempt)) return;
      await launchLand(repo, holder.state.slug, batch.attempt);
    });
    return;
  }
  const fetched: Result = await run(['git', 'fetch', repo.config.remote], repo.root);
  if (isAutomatic && isPaused(repo.name)) return;
  if (fetched.code !== 0)
    console.warn(
      JSON.stringify({
        warning: 'git fetch failed, using existing tracking ref',
        repo: repo.name,
        remote: repo.config.remote,
        code: fetched.code,
        stderr: fetched.stderr,
      }),
    );
  let batch: Batch | undefined;
  await withLock(resolve(globalHome(), '.lock'), async () => {
    if (isAutomatic && isPaused(repo.name)) return;
    const leaves: Leaf[] = allLeaves(repo);
    const fresh: Leaf | undefined = leaves.find((item) => item.state.slug === holder.state.slug);
    if (
      fresh?.state.phase !== 'merge' ||
      fresh.state.batch?.attempt !== recorded?.attempt ||
      (fresh.state.batch?.applied === true && fresh.state.batch?.top !== undefined)
    )
      return;
    // An unapplied batch with a live land run is in flight mid-restack: it keeps its attempt.
    if (fresh.state.batch !== undefined && (await landAlive(fresh.state.batch.attempt))) return;
    if (mergeQueue(global, repo, leaves, () => readLog(repo.root))[0]?.leaf.state.slug !== holder.state.slug) return;
    const start: PressureSnapshot | undefined = readPressure(pressureDir);
    const builtOn: string = await localBase(repo);
    const holderHead: string = (await branchSha(repo, holder.state.slug)) ?? builtOn;
    const tools: Tool[] | undefined = repo.config.tools.length > 0 ? await resolveTools(repo) : undefined;
    const next: Batch = {
      attempt: attemptId(),
      started: new Date().toISOString(),
      pressure_start: start,
      built_on: builtOn,
      holder: { base: await memberBase(repo, builtOn, holderHead), head: holderHead },
      tools,
      applied: false,
    };
    saveState(fresh.path, { ...fresh.state, batch: next });
    appendTiming(repo, {
      kind: 'batch',
      slug: holder.state.slug,
      attempt: next.attempt,
      holder: holder.state.slug,
      built_on: next.built_on,
    });
    batch = next;
  });
  if (batch === undefined) return;
  const current: Batch = batch;
  if (isAutomatic && isPaused(repo.name)) return;
  const staged: Awaited<ReturnType<typeof buildStack>> = await buildStack(repo, current.built_on, current.holder.head);
  const outcome: 'launched' | 'exited' | 'stripped' | 'harden' | undefined = await withLock(
    resolve(globalHome(), '.lock'),
    async (): Promise<'launched' | 'exited' | 'stripped' | 'harden' | undefined> => {
      if (isAutomatic && isPaused(repo.name)) return undefined;
      const fresh: Leaf | undefined = allLeaves(repo).find((item) => item.state.slug === holder.state.slug);
      if (fresh === undefined || fresh.state.phase !== 'merge' || fresh.state.batch === undefined) return undefined;
      if (fresh.state.batch.applied === true || fresh.state.batch.attempt !== current.attempt) {
        // A live land run owns its in-flight record: the push it drives may have
        // cleared applied for a restack it is about to write itself.
        if (await landAlive(fresh.state.batch.attempt)) return undefined;
        saveState(fresh.path, { ...fresh.state, batch: undefined });
        return undefined;
      }
      if (!staged.ok) {
        return (await mergeTurnExit(repo, fresh, current, 'conflict', pressureDir, staged.refusal))
          ? 'stripped'
          : 'exited';
      }
      if (!(await applyTop(repo, fresh, staged.top, current.holder.head))) {
        return (await mergeTurnExit(repo, fresh, current, 'dirty', pressureDir)) ? 'stripped' : 'exited';
      }
      // The one harden entry: instead of saving the applied batch and launching land (which
      // would let a later pass land the leaf past harden after a crash), the attempt ends as
      // `harden`, the batch clears, and the leaf enters harden in this same save.
      const due = hardenEntryDue(global, repo, fresh);
      if (due !== undefined) {
        const end: PressureSnapshot | undefined =
          current.pressure_start === undefined ? undefined : readPressure(pressureDir);
        appendAttempt(repo, holder.state.slug, current, { outcome: 'harden' }, end);
        writeHardenRanges(repo, fresh, due.siblings, current.built_on, staged.top);
        await commitMove(
          repo,
          fresh,
          { ...fresh.state, harden: { entry: staged.top, recipe: due.recipe } },
          'harden',
          null,
        );
        return 'harden';
      }
      const applied: Batch = { ...fresh.state.batch, applied: true, top: staged.top };
      const now: State = readState(fresh.path);
      saveState(fresh.path, {
        ...now,
        harden: restackedHarden(now.harden, current.holder.head, staged.top),
        batch: applied,
      });
      await launchLand(repo, holder.state.slug, applied.attempt);
      return 'launched';
    },
  );
  if (outcome === 'stripped') await mergeWake(global, repo, undefined, pressureDir);
  else if (outcome === 'exited' || outcome === 'harden') await phaseWake(global, repo, holder.state.slug);
}

// The merge turn's own repair exit (no land run exists to write it): the red
// attempt row, the move with its exit record, and the repair seat's wake. Returns true
// when D's commits were stripped instead: the attempt keeps its red row, the leaf stays
// in merge and is tried once more. A dirty exit never strips.
async function mergeTurnExit(
  repo: Repo,
  leaf: Leaf,
  record: Batch,
  reason: 'conflict' | 'dirty',
  pressureDir: string,
  refusal?: string,
): Promise<boolean> {
  const end: PressureSnapshot | undefined = record.pressure_start === undefined ? undefined : readPressure(pressureDir);
  appendAttempt(repo, leaf.state.slug, record, { outcome: 'red', cause: reason }, end);
  if (reason !== 'dirty' && (await stripHarden(repo, leaf, `stripped after the ${reason} merge turn exit`)))
    return true;
  await commitMove(repo, leaf, leaf.state, 'check.repair', null, undefined, undefined, {
    reason,
    base: record.built_on,
    ...(refusal === undefined ? {} : { refusal }),
  });
  return false;
}

// A direct leaf's broadcast goes straight to the recorded seat B through the ref's own session (plan
// D14): addresses collide across sessions, so neither the repo session nor the place apply. Nothing is
// allocated or started. Send only when B is idle or done and has no unresolved delivery error.
// Once an errored send's turn advances, settle it at the original turn without resending.
async function broadcastDirect(path: string, state: State, prompt: string): Promise<void> {
  const ref: SeatRef | undefined = state.seat.B;
  if (ref === undefined) return;
  const seat: Seen | null = await probeTerminal(ref.session, ref.address);
  if (seat === null) return;
  const recorded: DeliveryError | undefined = state.delivery_error.B;
  const error: SeatDeliveryError | undefined =
    recorded !== undefined && 'address' in recorded && recorded.address === seat.address ? recorded : undefined;
  if (error !== undefined) {
    if (error.turn < seat.turn)
      saveState(path, {
        ...state,
        prompted: { ...state.prompted, B: { turn: error.turn, address: seat.address } },
        delivery_error: { ...state.delivery_error, B: undefined },
      });
    return;
  }
  const status: string | null = seat.status?.state ?? null;
  if (status !== 'idle' && status !== 'done') return;
  const failed = (turn: number, failedStatus: string | null, capture?: string): void => {
    const base: State = readState(path);
    const errorState: SeatDeliveryError = {
      code: 'not_started',
      address: seat.address,
      turn,
      status: failedStatus,
      screen: capture,
      at: new Date().toISOString(),
    };
    saveState(path, {
      ...base,
      delivery_error: { ...base.delivery_error, B: errorState },
    });
  };
  const failure = async (reply: { turn: number; status: string | null }): Promise<void> => {
    failed(reply.turn, reply.status, await screen(ref.session, seat.address));
  };
  let reply: { started: boolean | null; status: string | null; turn: number };
  try {
    reply = await send(ref.session, seat.address, prompt);
  } catch (thrown) {
    if (!(thrown instanceof HcError)) throw thrown;
    failed(seat.turn, status);
    return;
  }
  if (reply.started === true) {
    const base: State = readState(path);
    saveState(path, {
      ...base,
      prompted: { ...base.prompted, B: { turn: reply.turn, address: seat.address } },
      delivery_error: { ...base.delivery_error, B: undefined },
    });
  } else await failure(reply);
}

// A command-run merge leaves the completing owner's broadcast to a broadcast-only B seat; prompted.B is its ack.
async function broadcastPass(global: GlobalConfig, repo: Repo, invocation: Invocation): Promise<void> {
  for (const pending of discover(repo, invocation, ['open', 'closed']).leaves.filter((leaf) =>
    broadcastPending(leaf.state),
  )) {
    try {
      await withLock(resolve(globalHome(), '.lock'), async () => {
        const fresh: Leaf | undefined = discover(repo, invocation, ['open', 'closed']).leaves.find(
          (leaf) => leaf.state.slug === pending.state.slug,
        );
        if (fresh === undefined || fresh.state.broadcast === undefined || !broadcastPending(fresh.state)) return;
        const handoff: Broadcast = fresh.state.broadcast;
        const sources: string = handoff.sources.length === 0 ? 'none' : handoff.sources.join(',');
        const prompt: string = `broadcast-issue ${fresh.state.slug} slot=B owner=${handoff.kind}:${handoff.name} closed=${handoff.destination} sha=${handoff.pushed} sources=${sources} leaf=${fresh.path}`;
        if (fresh.state.direct === true) {
          await broadcastDirect(fresh.path, fresh.state, prompt);
          return;
        }
        const allocated: Allocation | null | { busy: string } = await allocate(global, repo, fresh, invocation);
        if (allocated === null || 'busy' in allocated) return;
        await dispatchSlot(global, repo, { path: fresh.path, state: allocated.state }, 'B', prompt, allocated);
      });
    } catch (error) {
      if (!(error instanceof Error)) throw error;
      report(invocation, repo.name, pending.path, error, pending.state.slug);
    }
  }
}

export async function mergePass(
  global: GlobalConfig,
  repo: Repo,
  invocation: Invocation,
  isAutomatic: boolean,
  pressureDir: string = '/proc/pressure',
): Promise<void> {
  for (;;) {
    if (isAutomatic && isPaused(repo.name)) return;
    const holder: Leaf | undefined = mergeQueue(global, repo, discover(repo, invocation).leaves, () =>
      readLog(repo.root),
    )[0]?.leaf;
    await mergeTurn(global, repo, invocation, isAutomatic, pressureDir);
    if (
      holder === undefined ||
      discover(repo, invocation).leaves.some(
        (leaf) => leaf.state.slug === holder.state.slug && leaf.state.phase === 'merge',
      )
    )
      return;
  }
}

export async function mergeWake(
  global: GlobalConfig,
  repo: Repo,
  committedTo?: Phase,
  pressureDir: string = '/proc/pressure',
): Promise<void> {
  const invocation: Invocation = { skipped: new Set(), dispatched: new Set(), sessionRefusals: new Set() };
  try {
    if (committedTo === 'merged') await selfUpdate(repo);
    const paused: boolean = await withLock(resolve(globalHome(), '.lock'), async () => isPaused(repo.name));
    if (paused) return;
    await mergePass(global, repo, invocation, true, pressureDir);
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    report(invocation, repo.name, repo.root, error);
  }
}

// A committed phase move dispatches its own leaf once (plan D14); the reporting seat is still working,
// so only a seat that is idle gets the new phase's task now and the rest wait for their turn end.
export async function phaseWake(global: GlobalConfig, repo: Repo, slug: string): Promise<void> {
  const invocation: Invocation = { skipped: new Set(), dispatched: new Set(), sessionRefusals: new Set() };
  try {
    await withLock(resolve(globalHome(), '.lock'), async () => {
      const leaf: Leaf | undefined =
        discover(repo, invocation).leaves.find((item) => item.state.slug === slug) ?? closedLeaf(repo, slug);
      if (leaf === undefined) return;
      const outcome: DispatchOutcome = await dispatchLeaf(global, repo, leaf, false, invocation, true);
      if (outcome === 'completed') await dispatchDependents(global, repo, slug, invocation, true);
    });
    // A D drop inside that dispatch settled the leaf back into merge under the lock; the
    // merge turn takes it from here, so its turn comes with no further command.
    const settled: Leaf | undefined =
      discover(repo, invocation).leaves.find((item) => item.state.slug === slug) ?? closedLeaf(repo, slug);
    if (settled?.state.phase === 'merge') await mergeWake(global, repo);
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    report(invocation, repo.name, repo.root, error, slug);
  }
}

// The start verb's leaf form: the dispatch allocation, then one seat started with the phase task
// or the given one.
export async function seatCommand(slug: string, slot: Slot, task: string | undefined): Promise<void> {
  const global: GlobalConfig = readGlobal();
  const repo: Repo = await requireRepo(global, process.cwd());
  const invocation: Invocation = { skipped: new Set(), dispatched: new Set(), sessionRefusals: new Set() };
  await withLock(resolve(globalHome(), '.lock'), async () => {
    const leaf: Leaf = findLeaf(repo, slug);
    if (leaf.state.direct === true)
      throw new Error(`${slug} is a direct leaf: its seats are the recorded terminals, never managed`);
    if (slot === 'D') throw new Error(`Refusing akrogon seat ${slug} D: slot D is started only by the merge turn`);
    if (leaf.state.phase === 'harden')
      throw new Error(`Refusing akrogon seat ${slug} ${slot}: the leaf is in harden and its seats are not manual`);
    // Manual C starts only while the visit still owes C's report (plan D10); the consultant
    // `--slot c` form is a separate verb and is untouched.
    if (slot === 'C') {
      const required: readonly Slot[] = requiredSlots(
        leaf.state.phase,
        leaf.state.fix_rounds,
        leafRoute(leaf.state),
        leaf.state.c_recipe !== undefined,
      );
      if (!required.includes('C') || leaf.state.done.includes('C'))
        throw new Error(`Refusing akrogon seat ${slug} C: slot C is not owed a report on this leaf now`);
    }
    const allocated: Allocation | null | { busy: string } = await allocate(global, repo, leaf, invocation);
    if (allocated === null)
      throw new Error(
        `No free seat capacity: ${await capRefusal(global, repo, invocation, leaf.state.worktree === undefined)}`,
      );
    if ('busy' in allocated)
      throw new Error(
        `Refusing akrogon seat ${slug} ${slot}: setup is due in the worktree and ${allocated.busy} holds the leaf`,
      );
    // A manual C start replaces its recorded terminal, as a dispatch restart does; starting
    // beside it would only refuse on the taken seat name.
    if (slot === 'C' && allocated.seats.C !== undefined) {
      await end(allocated.place.session, allocated.seats.C.address);
      await clearBlockedNotices(repo, leaf.path, readState(leaf.path), 'C');
    }
    const started: Started = await startSeat(
      global,
      repo,
      { path: leaf.path, state: allocated.state },
      slot,
      task ?? promptFor(allocated.state, slot, leaf.path),
      allocated.place,
    );
    if (started.outcome === 'failed') process.exitCode = 1;
    else {
      // The prompt row ends the leaf's wait in timings.jsonl, as a dispatched prompt does.
      const now: State = readState(leaf.path);
      appendTiming(repo, {
        kind: 'prompt',
        slug: now.slug,
        slot,
        phase: now.phase,
        visit: currentVisit(readLog(repo.root), now.slug, now.phase),
        session: await transcriptFor({ session: allocated.place.session, address: started.seat.address }),
        outcome: started.outcome === 'confirmed' ? 'delivered' : 'failed',
      });
    }
  });
}

// With a window open, every leaf tab that holds a live seat and shows another name is renamed to
// the leaf's expected name (plan D11).
async function renameTabs(repo: Repo, leaves: Leaf[]): Promise<void> {
  const resolution: SpaceResolution = await repoSpace(repo);
  if (!resolution.ok || !(await windowOpen(resolution.session))) return;
  const names: Map<string, string> = new Map(
    (await docGet(resolution.session)).spaces.flatMap((space) =>
      space.tabs.map((tab): [string, string] => [tab.id, tab.name]),
    ),
  );
  const seated: Set<string | undefined> = new Set(
    (await terminals(resolution.session, { akrogon: '1', 'akrogon.repo': repo.name })).map(
      (t: Seen) => t.labels['herdr.tab'],
    ),
  );
  for (const leaf of leaves) {
    const tab: string | undefined = leaf.state.tab;
    const name: string = expectedTabName(leaf.state);
    if (tab === undefined || !seated.has(tab) || names.get(tab) === name) continue;
    try {
      await renameTab(resolution.session, tab, name);
    } catch (error) {
      if (!(error instanceof CommandError)) throw error;
      console.warn(
        JSON.stringify({ warning: 'tab rename failed', slug: leaf.state.slug, tab, name, error: error.message }),
      );
    }
  }
}

// The land run's wake after its push: the next merge turn, the merged leaf's dependents, and its tab when no broadcast waits.
export async function landedWake(global: GlobalConfig, repo: Repo, slug: string): Promise<void> {
  await mergeWake(global, repo, 'merged');
  const invocation: Invocation = { skipped: new Set(), dispatched: new Set(), sessionRefusals: new Set() };
  try {
    await withLock(resolve(globalHome(), '.lock'), () => dispatchDependents(global, repo, slug, invocation, true));
    const merged: Leaf | undefined = discover(repo, invocation, ['open', 'closed']).leaves.find(
      (leaf) => leaf.state.slug === slug,
    );
    if (merged !== undefined && merged.state.broadcast === undefined)
      await closeMergedTab(repo, merged, await repoTerminals(repo));
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    report(invocation, repo.name, repo.root, error, slug);
  }
}

async function dispatchDependents(
  global: GlobalConfig,
  repo: Repo,
  completedSlug: string,
  invocation: Invocation,
  isAutomatic: boolean,
): Promise<void> {
  await sweep(
    global,
    repo,
    discover(repo, invocation).leaves.filter((leaf) => leaf.state['blocked-by'].includes(completedSlug)),
    invocation,
    false,
    isAutomatic,
  );
}

type Selection = { repo: Repo; leaves: Leaf[] };

type OwnerCandidate = { name: string; kind: 'epic' | 'issue'; path: string };

function ownerCandidates(openLeaves: Leaf[], repoRoot: string): OwnerCandidate[] {
  const openRoot: string = resolve(repoRoot, 'issues/open');
  const found: Map<string, OwnerCandidate> = new Map();
  for (const leaf of openLeaves) {
    const parts: string[] = relative(openRoot, leaf.path).split(sep).filter(Boolean);
    if (parts.length === 2) {
      const path: string = resolve(openRoot, parts[0]);
      if (!found.has(path)) found.set(path, { name: parts[0], kind: 'issue', path });
    } else if (parts.length === 3) {
      const epic: string = resolve(openRoot, parts[0]);
      const issue: string = resolve(epic, parts[1]);
      if (!found.has(epic)) found.set(epic, { name: parts[0], kind: 'epic', path: epic });
      if (!found.has(issue)) found.set(issue, { name: parts[1], kind: 'issue', path: issue });
    }
  }
  return [...found.values()];
}

function resolveName(repo: Repo, inventory: Inventory, input: string): Leaf[] | undefined {
  if (input.includes('/') || input.includes('\\')) return undefined;
  const openRoot: string = resolve(repo.root, 'issues/open');
  const openLeaves: Leaf[] = inventory.leaves.filter((leaf) => within(leaf.path, openRoot));
  const owners: OwnerCandidate[] = ownerCandidates(openLeaves, repo.root).filter((owner) => owner.name === input);
  const leaves: Leaf[] = inventory.leaves.filter((leaf) => leaf.state.slug === input);
  const matches: { kind: string; path: string; leaves: Leaf[] }[] = [
    ...owners.map((owner) => ({
      kind: owner.kind,
      path: owner.path,
      leaves: openLeaves.filter((leaf) => within(leaf.path, owner.path)),
    })),
    ...leaves.map((leaf) => ({ kind: 'leaf', path: leaf.path, leaves: [leaf] })),
  ];
  const key = (match: { leaves: Leaf[] }): string =>
    match.leaves
      .map((leaf) => leaf.path)
      .sort()
      .join('\n');
  // Readings that start the same leaves are one target, unless an unreadable leaf under an owner leaves that unproven.
  const hidden: boolean = [...inventory.unreadable, ...inventory.unknown].some((entry) =>
    owners.some((owner) => within(entry.path, owner.path)),
  );
  if (matches.length > 0 && !hidden && matches.every((match) => key(match) === key(matches[0])))
    return matches[0].leaves;
  if (matches.length > 1) {
    const lines: string[] = matches
      .map((match) => ({ kind: match.kind, rel: relative(repo.root, match.path) }))
      .sort((a, b) => a.rel.localeCompare(b.rel))
      .map((match) => `${match.kind} ${match.rel}`);
    throw new Error(`Ambiguous target "${input}":\n${lines.join('\n')}`);
  }
  return undefined;
}

async function selectLeaves(
  global: GlobalConfig,
  invocation: Invocation,
  input: string | undefined,
): Promise<Selection> {
  const cwd: string = process.cwd();
  const folder: string = input === undefined ? cwd : expandPath(input, cwd);
  if (existsSync(folder) && !statSync(folder).isDirectory())
    throw new Error(`Invalid target "${input}": expected a leaf folder, slug or worktree path`);
  const selection: string = existsSync(folder) ? folder : cwd;
  const common: string | null = await commonDirectory(selection);
  const matches: Repo[] = [];
  for (const repo of registeredRepos(global, invocation).repos) {
    try {
      if (common !== null && (await commonDirectory(repo.root)) === common) matches.push(repo);
    } catch (error) {
      if (!(error instanceof Error)) throw error;
      report(invocation, repo.name, repo.root, error);
    }
  }
  if (matches.length > 1) throw new Error(`Multiple registered checkouts for ${selection}`);
  if (matches.length === 0) throw new Error(`No initialized registered checkout for ${selection}`);
  const repo: Repo = matches[0];
  const inventory: Inventory = discover(repo, invocation, ['open', 'closed']);
  const selected: Leaf[] =
    input !== undefined && !existsSync(folder)
      ? (resolveName(repo, inventory, input) ?? inventory.leaves.filter((leaf) => leaf.state.slug === input))
      : inventory.leaves.filter(
          (leaf) => within(leaf.path, folder) || within(folder, leaf.path) || inWorktree(folder, leaf),
        );
  if (selected.length === 0) {
    if (inventory.unreadable.length > 0 || inventory.unknown.length > 0 || inventory.foreign.length > 0)
      return { repo, leaves: selected };
    if (input !== undefined && !existsSync(folder)) throw new Error(missingLeafMessage(repo, input));
    throw new Error(`No leaves match: ${input ?? cwd}`);
  }
  return { repo, leaves: selected };
}

async function reconcileRepos(repos: Repo[], invocation: Invocation, isAutomatic: boolean): Promise<void> {
  let host: Promise<Seen[] | null> | undefined;
  const hostOnce = (): Promise<Seen[] | null> => host ?? (host = hostTerminals());
  const acting: Set<string> = new Set();
  for (const repo of repos) {
    if (isAutomatic && isPaused(repo.name)) continue;
    const inventory: Inventory = discover(repo, invocation, ['open', 'closed']);
    try {
      acting.add(repo.name);
      const needsPanes: boolean = await reconcileNeedsPanes(repo, inventory.leaves);
      const live: Seen[] | null = needsPanes ? await repoTerminals(repo) : [];
      const union: Seen[] | null = needsPanes ? await hostOnce() : [];
      await reconcile(repo, inventory.leaves, live, union, inventoryFailures(inventory));
    } catch (error) {
      if (!(error instanceof Error)) throw error;
      report(invocation, repo.name, repo.root, error);
    }
  }
  const hostRegistered: ReturnType<typeof registeredRepos> = registeredRepos(readGlobal(), invocation);
  await reconcileHost(hostRegistered.repos, acting, null, hostOnce, repoTerminals, hostRegistered.unknown);
}

export async function nextCommand(input: string | undefined, pressureDir: string = '/proc/pressure'): Promise<void> {
  readPaused();
  const global: GlobalConfig = readGlobal();
  const invocation: Invocation = { skipped: new Set(), dispatched: new Set(), sessionRefusals: new Set() };
  const selection: Selection | undefined =
    input !== '--all' && input !== '--resume' && input !== '--wake'
      ? await selectLeaves(global, invocation, input)
      : undefined;
  const updating: Repo[] =
    input === '--wake'
      ? []
      : input === '--all' || input === '--resume'
        ? registeredRepos(global, invocation).repos
        : selection === undefined
          ? []
          : [selection.repo];
  for (const repo of updating) {
    try {
      await selfUpdate(repo);
    } catch (error) {
      console.warn(
        JSON.stringify({
          warning: 'self-update threw',
          repo: repo.name,
          error: error instanceof Error ? error.message : String(error),
        }),
      );
    }
  }
  if (selection === undefined || selection.leaves.length > 0) {
    const touched: Map<string, { repo: Repo; isAutomatic: boolean }> = new Map();
    await withLock(resolve(globalHome(), '.lock'), async () => {
      if (selection !== undefined) {
        if (selection.leaves.length === 1) {
          const completedSlug: string = selection.leaves[0].state.slug;
          const outcome: DispatchOutcome = await dispatchLeaf(
            global,
            selection.repo,
            selection.leaves[0],
            true,
            invocation,
            false,
          );
          if (outcome === 'completed')
            await dispatchDependents(global, selection.repo, completedSlug, invocation, false);
        } else await sweep(global, selection.repo, selection.leaves, invocation, true, false);
        touched.set(selection.repo.name, { repo: selection.repo, isAutomatic: false });
      } else if (input === '--all') {
        const current: Repo | null = await currentRepo(global, process.cwd());
        if (current === null) {
          await sweepAll(global, invocation, false);
          const registered: { repos: Repo[]; unknown: boolean } = registeredRepos(global, invocation);
          for (const repo of registered.repos) touched.set(repo.name, { repo, isAutomatic: false });
        } else {
          await sweep(global, current, discover(current, invocation).leaves, invocation, true, false);
          touched.set(current.name, { repo: current, isAutomatic: false });
        }
      } else if (input === '--resume' || input === '--wake') {
        const registered: { repos: Repo[]; unknown: boolean } = registeredRepos(global, invocation);
        const active: Repo[] = registered.repos.filter((repo) => !isPaused(repo.name));
        await resumeRepos(global, active, invocation, true);
        for (const repo of active) touched.set(repo.name, { repo, isAutomatic: true });
      }
    });
    for (const { repo, isAutomatic } of touched.values()) {
      try {
        await mergePass(global, repo, invocation, isAutomatic, pressureDir);
        await renameTabs(repo, discover(repo, invocation).leaves);
      } catch (error) {
        if (!(error instanceof Error)) throw error;
        report(invocation, repo.name, repo.root, error);
      }
    }
    // Cleanup runs last in the pass so a batch released by the merge step is
    // reconciled in the same invocation. The merge step takes the global lock
    // itself, so this call takes it again after the loop, never nested.
    await withLock(resolve(globalHome(), '.lock'), async () => {
      await reconcileRepos(
        [...touched.values()].map((entry) => entry.repo),
        invocation,
        [...touched.values()].some((entry) => entry.isAutomatic),
      );
    });
  }
  if (invocation.skipped.size > 0) process.exitCode = 1;
}

export async function unpausePass(repo: Repo, pressureDir: string = '/proc/pressure'): Promise<void> {
  const global: GlobalConfig = readGlobal();
  const invocation: Invocation = { skipped: new Set(), dispatched: new Set(), sessionRefusals: new Set() };
  await withLock(resolve(globalHome(), '.lock'), async () => {
    await resumeRepos(global, [repo], invocation, false);
  });
  try {
    await mergePass(global, repo, invocation, false, pressureDir);
  } finally {
    // Cleanup runs last: a batch this merge pass released is reconciled in the
    // same invocation, and a merge error still leaves one cleanup per pass.
    await withLock(resolve(globalHome(), '.lock'), async () => {
      await reconcileRepos([repo], invocation, false);
    });
  }
  if (invocation.skipped.size > 0)
    throw new Error(`Unpause pass incomplete for ${repo.name}: ${invocation.skipped.size} skipped`);
}
