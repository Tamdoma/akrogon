import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, relative, resolve } from 'node:path';
import { z } from 'zod';
import {
  deleteSetupMarker,
  readGlobal,
  requireRepo,
  seats as resolveSeats,
  target,
  globalHome,
  type GlobalConfig,
  type Repo,
  type SlotConfig,
  within,
} from './config';
import {
  allLeaves,
  readState,
  saveState,
  findLeaf,
  repoInventory,
  inventoryUnder,
  withLock,
  failureSchema,
  predatesHc,
  type Batch,
  type Failure,
  type MergeExit,
  type State,
  type Leaf,
  type Inventory,
} from './state';
import {
  phaseSchema,
  slotSchema,
  verdictSchema,
  routing,
  leafRoute,
  requiredSlots,
  type Phase,
  type Slot,
  type Verdict,
} from './routing';
import { command, run, CommandError, type Result } from './shell';
import {
  end,
  HcError,
  renameTab as renameAppTab,
  repoSpace,
  terminals,
  windowOpen,
  type Seen,
  type SpaceResolution,
} from './hc';
import { noticeFolder, noticeId, removeNotice, writeNotice } from './notice';
import { logMove, readLog } from './log';
import { leafSeats } from './reconcile';
import { appendTiming, currentVisit } from './timing';
import { appendAttempt, readPressure, type PressureSnapshot } from './attempts';
import { mergeQueue } from './turn';
import { closeSources } from './pull';
import { namedTestFile, testFile } from './test-files';
import { trackingRef } from './preflight';
import { retiredLessonsPresent } from './lessons';
import { applyTop, branchSha, buildStack, isAncestor } from './batch';
import { requireGreenReceipt } from './verify';
import { enclosingCapture } from './pack';
import { flockHold } from './flock';
import { abandonedCaptures } from './run-check';
import { procRoot, stopRunUnits, type RunUnit } from './scope';
import { stopLeafRuns } from './stop';
import { sweepToolCgroups } from './tool-cgroup';

export async function repoNotices(repo: Repo): Promise<string> {
  const space: SpaceResolution = await repoSpace(repo);
  if (!space.ok) throw new Error(space.reason);
  return noticeFolder(space.session);
}

export async function clearBusyNotices(repo: Repo, path: string, state: State): Promise<State> {
  if (Object.keys(state.busy_notified).length === 0) return state;
  const seats: Slot[] = (['A', 'B', 'C', 'D'] as const).filter(
    (seat: Slot): boolean => state.busy_notified[seat] === 'pending',
  );
  if (seats.length > 0) {
    const folder: string = await repoNotices(repo);
    for (const seat of seats) removeNotice(folder, noticeId(repo.name, 'busy', state.slug, seat));
  }
  const cleared: State = { ...state, busy_notified: {} };
  saveState(path, cleared);
  return cleared;
}

export async function clearBlockedNotices(repo: Repo, path: string, state: State, seat?: Slot): Promise<State> {
  const seats: Slot[] =
    seat === undefined
      ? (['A', 'B', 'C', 'D'] as const).filter((slot: Slot): boolean => state.blocked_notified[slot] !== undefined)
      : state.blocked_notified[seat] === undefined
        ? []
        : [seat];
  if (seats.length === 0) return state;
  const pending: Slot[] = seats.filter((slot: Slot): boolean => state.blocked_notified[slot] === 'pending');
  if (pending.length > 0) {
    const folder: string = await repoNotices(repo);
    for (const slot of pending) removeNotice(folder, noticeId(repo.name, 'blocked', state.slug, slot));
  }
  const cleared: State =
    seat === undefined
      ? { ...state, blocked_notified: {} }
      : { ...state, blocked_notified: { ...state.blocked_notified, [seat]: undefined } };
  saveState(path, cleared);
  return cleared;
}

// The leaf tab is renamed only while a window shows it; a closed window leaves the name to the next
// pass that finds it open (plan D11). Pre-hc state carries an old tab id and is skipped.
async function renameTab(repo: Repo, state: State, name: string): Promise<void> {
  if (state.tab === undefined || predatesHc(state)) return;
  const space: SpaceResolution = await repoSpace(repo);
  if (!space.ok) throw new Error(space.reason);
  if (!(await windowOpen(space.session))) return;
  try {
    await renameAppTab(space.session, state.tab, name);
  } catch (error) {
    if (!(error instanceof CommandError)) throw error;
    console.warn(
      JSON.stringify({ warning: 'tab rename failed', slug: state.slug, tab: state.tab, name, error: error.message }),
    );
  }
}

async function announceFailed(repo: Repo, leaf: Leaf, state: State): Promise<State> {
  const failure: Failure = failureSchema.parse(state.failure);
  let lastError: unknown;
  let delivery: string = 'error';
  try {
    writeNotice(await repoNotices(repo), noticeId(repo.name, 'failed', state.slug), {
      title: `${repo.name}/${state.slug} failed`,
      body: `${failure.cause}: ${failure.reason}`,
      attention: true,
    });
    delivery = 'pending';
  } catch (error) {
    lastError = error;
  }
  const announced: State = { ...state, failure: { ...failure, delivery } };
  saveState(leaf.path, announced);
  if (state.tab !== undefined) {
    try {
      await renameTab(repo, state, `${state.slug} failed`);
    } catch (error) {
      lastError = error;
    }
  }
  if (lastError !== undefined) throw lastError;
  return announced;
}

export class MoveCommittedError extends Error {
  constructor(
    public readonly repo: Repo,
    public readonly to: Phase,
    message: string,
    options?: { cause?: unknown },
  ) {
    super(message, options);
  }
}

// An abandoned capture pair refuses until a non-blank cleared-<run>.md
// stands beside it; the operator clears and retries, so nothing is marked
// failed and cleared pairs keep their names and bytes.
function refuseAbandonedCaptures(folder: string): void {
  const pairs: { out: string; err: string; cleared: string }[] = abandonedCaptures(folder);
  if (pairs.length === 0) return;
  throw new Error(
    `Refusing over an abandoned capture pair in ${folder}: read the pair, run the leaf grant's discovery, cleanup and absence read for that run, then write a non-blank cleared-<run>.md beside it.\n` +
      pairs.map((pair) => `${pair.out} ${pair.err} -> ${pair.cleared}`).join('\n'),
  );
}

// A merged move that completes the caller's own run-check capture owner
// refuses before the merge commits, marking the leaf failed so the next pass
// leaves it for recovery instead of dispatching the blocked turn; a different
// owner proceeds and waits on its lock. Already-merged leaves hit the same
// refusal inside completeOwner before the .closing marker.
function refuseEnclosingCompletion(
  repo: Repo,
  leaf: Leaf,
  recorded: State,
  batch: Batch | undefined,
  slot: Slot | null,
): void {
  const completing: CompletedOwner | null = ownerCompletion(repo, leaf, { ...recorded, phase: 'merged' });
  if (completing === null) return;
  const owner: string = resolve(repo.root, 'issues/open', completing.name);
  const run: string | undefined = enclosingCapture(owner);
  if (run === undefined) refuseAbandonedCaptures(owner);
  else {
    const reason: string = `Refusing to complete ${owner}: inside run-check run ${run}`;
    saveState(leaf.path, {
      ...recorded,
      phase: 'failed',
      batch,
      failure: {
        cause: 'blocked',
        phase: recorded.phase,
        slot:
          slot ??
          requiredSlots(recorded.phase, recorded.fix_rounds, leafRoute(recorded), recorded.c_recipe !== undefined)[0],
        reason,
      },
    });
    throw new Error(reason);
  }
}

export async function commitMove(
  repo: Repo,
  leaf: Leaf,
  recorded: State,
  to: Phase,
  slot: Slot | null,
  failure?: Failure,
  onCommitted?: () => void,
  merge_exit?: MergeExit,
): Promise<State> {
  const leavingFailed: boolean = recorded.phase === 'failed' && to !== 'failed';
  const stale: string[] = [
    ...(leavingFailed && recorded.failure?.delivery === 'pending'
      ? [noticeId(repo.name, 'failed', recorded.slug)]
      : []),
    ...(leavingFailed && recorded.batch?.notified === 'pending' ? [noticeId(repo.name, 'merged', recorded.slug)] : []),
  ];
  if (stale.length > 0) {
    const folder: string = await repoNotices(repo);
    for (const id of stale) removeNotice(folder, id);
  }
  const cleared: State = await clearBlockedNotices(
    repo,
    leaf.path,
    to === 'merged' || leavingFailed ? await clearBusyNotices(repo, leaf.path, recorded) : recorded,
  );
  // A batch with no candidate holds nothing pushed for reconcile to settle, so leaving failed
  // drops it and the merge turn rebuilds on the current base; a batch holding a candidate keeps
  // its landed/unlanded read in reconcileBatch.
  const resumedBatch: Batch | undefined =
    leavingFailed && recorded.batch !== undefined
      ? recorded.batch.candidate === undefined
        ? undefined
        : { ...recorded.batch, notified: undefined }
      : recorded.batch;
  // The old attacker belongs to the failed visit, even if its model is still configured.
  if (leavingFailed && cleared.seat.C !== undefined) {
    const space: SpaceResolution = await repoSpace(repo);
    if (!space.ok) throw new Error(space.reason);
    const { C } = await leafSeats(space.session, repo, cleared);
    if (C !== undefined) await end(space.session, C.address);
  }
  const after: State = {
    ...cleared,
    seat: leavingFailed ? { ...cleared.seat, C: undefined } : cleared.seat,
    phase: to,
    done: [],
    verdict: {},
    prompted: {},
    prompted_at: {},
    delivery_error: {},
    attempts: { A: 0, B: 0 },
    lost: { A: 0, B: 0 },
    errored: { A: 0, B: 0 },
    c_recipe: to === 'check.review' ? cleared.c_recipe : undefined,
    failure: to === 'failed' ? failure : undefined,
    busy_since: to === 'failed' || to === 'merged' ? {} : recorded.busy_since,
    batch: to === 'check.repair' || to === 'harden' ? undefined : resumedBatch,
    harden:
      recorded.harden === undefined
        ? undefined
        : {
            ...recorded.harden,
            // Every move out of merge clears the strip permission, whatever the target.
            ...(recorded.phase === 'merge' && to !== 'merge' ? { reported: undefined } : {}),
          },
    merge_exit: to === 'check.repair' ? merge_exit : undefined,
    reset: to === 'implement' ? recorded.reset : undefined,
    fix_rounds:
      to === 'check.fix' &&
      (recorded.phase === 'check.repair' || recorded.phase === 'merge' || recorded.phase === 'check.review')
        ? recorded.fix_rounds + 1
        : recorded.fix_rounds,
    // The first return to merge keeps the stamp it entered with, counted from
    // the move log; a second return mints a new queue place.
    merge_stamp:
      to === 'merge'
        ? recorded.phase === 'harden'
          ? (recorded.merge_stamp ?? new Date().toISOString())
          : recorded.merge_stamp !== undefined &&
              readLog(repo.root).filter(
                ({ record }) => record.slug === recorded.slug && record.to === 'merge' && record.from !== 'harden',
              ).length <= 1
            ? recorded.merge_stamp
            : new Date().toISOString()
        : recorded.merge_stamp,
  };
  // After the candidate record: a refusal here keeps after.batch so recovery
  // sees the candidate already pushed or recorded by land/finishPush.
  if (to === 'merged') refuseEnclosingCompletion(repo, leaf, recorded, after.batch, slot);
  saveState(leaf.path, after);
  console.log(`moved ${to}`);
  onCommitted?.();
  // The transition is committed even if diagnostic collection or append fails.
  let announced: State = after;
  try {
    if (to === 'failed') {
      announced = await clearBusyNotices(repo, leaf.path, await announceFailed(repo, leaf, after));
    } else if (recorded.phase === 'failed' && after.tab !== undefined) await renameTab(repo, after, after.slug);
    if (to === 'merged') await completeOwner(repo, leaf, true);
  } catch (error) {
    if (error instanceof MoveCommittedError) throw error;
    throw new MoveCommittedError(
      repo,
      to,
      `Move to ${to} is committed, but follow-up work failed: ${error instanceof Error ? error.message : String(error)}`,
      { cause: error },
    );
  } finally {
    try {
      try {
        await logMove(repo, recorded, to === 'failed' ? readState(leaf.path) : announced, slot);
        appendTiming(repo, {
          kind: 'visit_start',
          slug: recorded.slug,
          phase: to,
          visit: currentVisit(readLog(repo.root), recorded.slug, to),
        });
      } catch (error) {
        const cause: Error = error instanceof Error ? error : new Error(String(error), { cause: error });
        throw new MoveCommittedError(repo, to, `Move to ${to} is committed, but log append failed: ${cause.message}`, {
          cause,
        });
      }
    } finally {
      // Independently guarded: a log-append failure and the sweep never suppress
      // each other, and the sweep itself never throws out of here.
      sweepToolCgroups(repo, recorded.slug);
    }
  }
  return announced;
}

export type CompletedOwner = { kind: 'issue' | 'epic'; name: string; destination: string; sources: string[] };

type OwnerScope = {
  issue: string;
  issueLeaves: Leaf[];
  owner: string;
  ownerLeaves: Leaf[];
  blocked: boolean;
};

function ownerScope(repo: Repo, leaf: Leaf, after: State): OwnerScope {
  const current = (leaves: Leaf[]): Leaf[] =>
    leaves.map((item): Leaf => (item.path === leaf.path ? { path: item.path, state: after } : item));
  const issue: string = dirname(leaf.path);
  const parent: string = dirname(issue);
  const owner: string = basename(parent) === 'open' ? issue : parent;
  const ownerInv: Inventory = inventoryUnder(repoInventory(repo), owner);
  const issueLeaves: Leaf[] = current(ownerInv.leaves.filter((item) => within(item.path, issue)));
  return {
    issue,
    issueLeaves,
    owner,
    ownerLeaves: owner === issue ? issueLeaves : current(ownerInv.leaves),
    blocked: ownerInv.unreadable.length + ownerInv.unknown.length + ownerInv.foreign.length > 0,
  };
}

function completion(repo: Repo, scope: OwnerScope): CompletedOwner | null {
  if (scope.blocked) return null;
  if (!scope.ownerLeaves.every((item) => item.state.phase === 'merged')) return null;
  return {
    kind: scope.owner === scope.issue ? 'issue' : 'epic',
    name: basename(scope.owner),
    destination: resolve(repo.root, 'issues/closed', basename(scope.owner)),
    sources: [...new Set(scope.ownerLeaves.flatMap((item) => item.state.sources ?? []))],
  };
}

// The owner that completes once the leaf holds `after`, read before the move is saved.
export function ownerCompletion(repo: Repo, leaf: Leaf, after: State): CompletedOwner | null {
  if (within(leaf.path, resolve(repo.root, 'issues/closed'))) return null;
  return completion(repo, ownerScope(repo, leaf, after));
}

// A command-run merge: no seat moves the leaf, and a completing owner leaves its broadcast handoff in the same save.
export async function commandMerged(repo: Repo, holder: Leaf, pushed: string): Promise<void> {
  const completed: CompletedOwner | null = ownerCompletion(repo, holder, { ...holder.state, phase: 'merged' });
  // The handoff is recorded only when the repo configures at least one target: configuration
  // presence, never a process.env read — the webhook urls resolve at send time (plan D8).
  const targeted: boolean = (repo.config.broadcast?.discord.webhook_env.length ?? 0) > 0;
  await commitMove(
    repo,
    holder,
    completed === null || !targeted ? holder.state : { ...holder.state, broadcast: { ...completed, pushed } },
    'merged',
    null,
  );
}

// The owner close keeps only text records and tracked files: everything the
// repo's Git does not track that is not `*.md` or `*.yaml` is evidence for
// running seats alone, and an owner reopening rebuilds it. Folders holding
// `.git` are scratch checkouts and go whole, `rm` never descending into one.
// Errors throw: completion aborts and the owner stays open.
async function sweepLocalFiles(repo: Repo, owner: string): Promise<void> {
  const ownerRel: string = relative(repo.root, owner);
  const ls: Result = await run(['git', 'ls-files', '-z', '--', ownerRel], repo.root);
  if (ls.code !== 0) throw new Error(`git ls-files failed for ${ownerRel}: ${ls.stderr}`);
  const tracked: Set<string> = new Set(
    ls.stdout
      .split('\0')
      .filter((path) => path !== '')
      .map((path) => relative(owner, resolve(repo.root, path))),
  );
  const sweep = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path: string = resolve(dir, entry.name);
      if (entry.isDirectory()) {
        if (existsSync(resolve(path, '.git'))) {
          rmSync(path, { recursive: true, force: true });
          continue;
        }
        sweep(path);
        continue;
      }
      if (entry.name === '.lock' || entry.name === '.closing') continue;
      if (tracked.has(relative(owner, path))) continue;
      if (entry.isFile() && (entry.name.endsWith('.md') || entry.name.endsWith('.yaml'))) continue;
      unlinkSync(path);
    }
  };
  sweep(owner);
}

export async function completeOwner(repo: Repo, leaf: Leaf, justMerged: boolean): Promise<CompletedOwner | null> {
  if (within(leaf.path, resolve(repo.root, 'issues/closed'))) return null;
  const scope: OwnerScope = ownerScope(repo, leaf, readState(leaf.path));
  const { issue, issueLeaves, owner, ownerLeaves } = scope;
  if (scope.blocked) return null;
  if (!issueLeaves.every((item) => item.state.phase === 'merged')) return null;
  const completed: CompletedOwner | null = completion(repo, scope);
  if (completed !== null && existsSync(completed.destination))
    throw new Error(`Completion destination exists: ${completed.destination}`);
  if (completed !== null) refuseAbandonedCaptures(owner);
  const issueSources: Set<string> = new Set(issueLeaves.flatMap((item) => item.state.sources ?? []));
  const siblingSources: Set<string> = new Set(
    ownerLeaves.filter((item) => dirname(item.path) !== issue).flatMap((item) => item.state.sources ?? []),
  );
  const privateSources: Set<string> =
    owner === issue
      ? issueSources
      : new Set(
          [...issueSources].filter(
            (source) =>
              issueLeaves.every((item) => (item.state.sources ?? []).includes(source)) && !siblingSources.has(source),
          ),
        );
  await closeSources(repo, privateSources, leaf);
  if (completed !== null && owner !== issue) {
    const remaining: Set<string> = new Set(
      ownerLeaves.flatMap((item) => item.state.sources ?? []).filter((source) => !privateSources.has(source)),
    );
    await closeSources(repo, remaining, leaf);
  }
  if (completed === null) return null;
  if (justMerged) console.log(`${completed.kind} complete ${completed.name}`);
  const enclosing: string | undefined = enclosingCapture(owner);
  if (enclosing !== undefined) throw new Error(`Refusing to complete ${owner}: inside run-check run ${enclosing}`);
  // The exclusive hold covers the marker, the log removal and the move: a
  // capture writer publishes before any of them or never sees the owner go.
  // Closed owners keep no logs: each run's failures are stored in its row.
  const holder: { release: () => Promise<void> } = await flockHold(resolve(owner, '.lock'), '-x');
  try {
    // Under the exclusive hold every pair found is abandoned: live writers
    // still holding the shared lock would have kept this hold waiting.
    refuseAbandonedCaptures(owner);
    writeFileSync(resolve(owner, '.closing'), '');
    await sweepLocalFiles(repo, owner);
    mkdirSync(resolve(repo.root, 'issues/closed'), { recursive: true });
    renameSync(owner, completed.destination);
    rmSync(resolve(completed.destination, '.closing'));
  } finally {
    await holder.release();
  }
  return completed;
}

export async function moveGuards(repo: Repo, leaf: Leaf, state: State, requested: Phase, from?: string): Promise<void> {
  if (state.phase !== 'failed') refuseAbandonedCaptures(leaf.path);
  if (state.worktree !== undefined && !(state.phase === 'failed' && state.failure?.cause === 'blocked'))
    await requireClean(state.worktree);
  if (state.worktree !== undefined) await requireNoIssueFiles(repo, state.worktree, leaf.path, from);
  // Recovery back into work skips the citation gates: the seat's own move out of that work runs them on the same diff.
  const cites: boolean = state.phase !== 'failed' || requested === 'check.review' || requested === 'merge';
  if (state.worktree !== undefined && cites) await requireTestChangeCitations(repo, state.worktree, from);
  if (state.worktree !== undefined && state.frozen !== undefined && cites)
    await requireFrozenCitations(repo, state.worktree, state.frozen, state.frozen_cited, from);
}

// Dropping slot C (plan D3, D4): one seat_drop timing row, C recorded done with no verdict, and
// when B is done too the same guarded settling move a report would make. False when C is not
// currently required, so callers keep their ordinary invalid-slot refusal.
export async function dropSeatC(
  repo: Repo,
  leaf: Leaf,
  reason: string,
  address?: string,
  onCommitted?: () => void,
  from?: string,
): Promise<boolean> {
  const state: State = readState(leaf.path);
  const required: readonly Slot[] = requiredSlots(
    state.phase,
    state.fix_rounds,
    leafRoute(state),
    state.c_recipe !== undefined,
  );
  if (state.phase !== 'check.review' || !required.includes('C') || state.done.includes('C')) return false;
  const settled: boolean = required.every((slot: Slot): boolean => slot === 'C' || state.done.includes(slot));
  const destination: Phase = Object.values(state.verdict).includes('fix') ? 'check.repair' : 'merge';
  if (settled) await moveGuards(repo, leaf, state, destination, from);
  const known: string | undefined = address ?? state.seat.C?.address;
  appendTiming(repo, {
    kind: 'seat_drop',
    slug: state.slug,
    slot: 'C',
    phase: state.phase,
    visit: currentVisit(readLog(repo.root), state.slug, state.phase),
    ...(known === undefined ? {} : { address: known }),
    reason,
  });
  const recorded: State = { ...state, done: [...state.done, 'C'] };
  if (!settled) {
    saveState(leaf.path, recorded);
    console.log('recorded');
    return true;
  }
  await commitMove(repo, leaf, recorded, destination, 'C', undefined, onCommitted);
  return true;
}

// The scope unit and cgroup of a seat terminal's process, read before the terminal ends.
function seatScope(pid: number | null): { unit: string; cgroup: string } | undefined {
  if (pid === null) return undefined;
  let text: string;
  try {
    text = readFileSync(resolve(procRoot(), String(pid), 'cgroup'), 'utf8');
  } catch {
    return undefined;
  }
  const line: string | undefined = text
    .trim()
    .split('\n')
    .find((entry) => entry.startsWith('0::'));
  if (line === undefined) return undefined;
  const path: string = line.slice(3);
  const unit: string = basename(path);
  return unit.endsWith('.scope') ? { unit, cgroup: resolve('/', path.slice(1)) } : undefined;
}

function scopeGone(cgroup: string): () => boolean {
  return (): boolean => {
    try {
      return readdirSync(cgroup).length === 0;
    } catch {
      return true;
    }
  };
}

// Dropping slot D, always in this order: end D's terminal and stop its scope, cancel the leaf's
// runs and verify passes (never the leaf slice), then - when the start note was written - clear
// the captures D left, check the branch out at the entry by force and remove untracked files,
// and move the leaf back to merge with the reason recorded. False when the leaf is not in a
// harden visit. The caller wakes the merge turn after the lock.
export async function dropSeatD(
  repo: Repo,
  leaf: Leaf,
  reason: string,
  opts?: { session?: string; address?: string; reset?: boolean },
): Promise<boolean> {
  const state: State = readState(leaf.path);
  const harden = state.harden;
  if (state.phase !== 'harden' || harden === undefined) return false;
  const reset: boolean = opts?.reset ?? harden.started !== undefined;
  let session: string | undefined = opts?.session;
  if (session === undefined) {
    const resolution: SpaceResolution = await repoSpace(repo);
    session = resolution.ok ? resolution.session : undefined;
  }
  let known: string | undefined = opts?.address ?? state.seat.D?.address;
  if (session !== undefined) {
    const found: Map<string, Seen> = new Map();
    const recordedSeat: Seen | undefined = (await leafSeats(session, repo, state)).D;
    if (recordedSeat !== undefined) found.set(recordedSeat.address, recordedSeat);
    for (const t of await terminals(
      session,
      { akrogon: '1', 'akrogon.repo': repo.name, 'akrogon.leaf': state.slug, 'akrogon.seat': 'd' },
      true,
    ))
      found.set(t.address, t);
    const scopes: RunUnit[] = [...found.values()].flatMap((t: Seen): RunUnit[] => {
      const scope = seatScope(t.pid);
      return scope === undefined ? [] : [{ unit: scope.unit, gone: scopeGone(scope.cgroup) }];
    });
    for (const t of found.values()) {
      known ??= t.address;
      try {
        await end(session, t.address);
      } catch (error) {
        if (!(error instanceof HcError) || error.kind !== 'not_found') throw error;
      }
    }
    if (scopes.length > 0) await stopRunUnits(...scopes);
  }
  await stopLeafRuns(repo, state.slug);
  if (reset) {
    const since: number = harden.started === undefined ? 0 : Date.parse(harden.started);
    for (const pair of abandonedCaptures(leaf.path)) {
      if (statSync(pair.out).mtimeMs < since) continue;
      writeFileSync(
        pair.cleared,
        `Seat D was dropped (${reason}). Its abandoned capture pair was read, its runs were cancelled and stopped, and the worktree was restored to the entry head.\n`,
      );
    }
    if (state.worktree !== undefined && existsSync(state.worktree)) {
      const worktree: string = state.worktree;
      try {
        await deleteSetupMarker(worktree);
      } catch {
        // No marker to delete: the branch check below still has to run.
      }
      const checkout: Result = await run(['git', 'checkout', '-f', state.slug], worktree);
      await command(['git', 'reset', '--hard', harden.entry], worktree);
      await command(['git', 'clean', '-fd'], worktree);
      const onBranch: Result = await run(['git', 'symbolic-ref', '-q', 'HEAD'], worktree);
      if (checkout.code !== 0 || onBranch.stdout.trim() !== `refs/heads/${state.slug}`)
        await command(['git', 'update-ref', `refs/heads/${state.slug}`, harden.entry], repo.root);
    } else {
      await command(['git', 'update-ref', `refs/heads/${state.slug}`, harden.entry], repo.root);
    }
  }
  appendTiming(repo, {
    kind: 'seat_drop',
    slug: state.slug,
    slot: 'D',
    phase: state.phase,
    visit: currentVisit(readLog(repo.root), state.slug, state.phase),
    ...(known === undefined ? {} : { address: known }),
    reason,
  });
  await commitMove(repo, leaf, { ...state, harden: { ...harden, dropped: reason, reported: undefined } }, 'merge', 'D');
  return true;
}

// Taking D's commits off after a refused landing: only while the branch still ends exactly at
// the reported head and the worktree is clean. Branch and worktree go back to the entry, the
// permission is cleared, the batch is cleared and the leaf stays in merge for one more try.
export async function stripHarden(repo: Repo, leaf: Leaf, reason: string): Promise<boolean> {
  const state: State = readState(leaf.path);
  const harden = state.harden;
  if (harden?.reported === undefined) return false;
  if (state.worktree !== undefined && existsSync(state.worktree)) {
    if ((await command(['git', 'status', '--porcelain'], state.worktree)) !== '') return false;
    if ((await command(['git', 'rev-parse', 'HEAD'], state.worktree)) !== harden.reported) return false;
    await deleteSetupMarker(state.worktree);
    await command(['git', 'reset', '--hard', harden.entry], state.worktree);
  } else if ((await branchSha(repo, state.slug)) !== harden.reported) return false;
  else await command(['git', 'update-ref', `refs/heads/${state.slug}`, harden.entry], repo.root);
  saveState(leaf.path, {
    ...state,
    batch: undefined,
    harden: { ...harden, reported: undefined, stripped: reason },
  });
  return true;
}

export async function transition(
  repo: Repo,
  leaf: Leaf,
  requested: Phase,
  explicitSlot: Slot | undefined,
  verdict: Verdict | undefined,
  reason: string | undefined,
  checkOnly: boolean,
  onCommitted?: () => void,
  from?: string,
): Promise<void> {
  const state: State = readState(leaf.path);
  if (checkOnly && requested === 'failed') throw new Error('--check cannot move to failed');
  if (state.phase === 'merged') throw new Error(`Merged is terminal: ${state.slug}`);
  if (state.phase === 'failed' && explicitSlot !== undefined)
    throw new Error(
      `Leaf is failed. A seat cannot resume it. Operator recovery omits --slot after the blocker is resolved.${state.failure?.reason === undefined ? '' : ` Reason: ${state.failure.reason}`}`,
    );
  if (!routing[state.phase].next.includes(requested))
    throw new Error(
      `Illegal move ${state.phase} -> ${requested}; from ${state.phase} the legal moves are ${routing[state.phase].next.join(', ')}`,
    );
  if (requested === 'harden') throw new Error(`harden is entered by the merge turn, not by a seat move: ${state.slug}`);
  if (requested === 'failed' && reason === undefined) throw new Error('Failed requires --reason');
  if (requested !== 'failed' && reason !== undefined) throw new Error('--reason is only valid for failed');
  const required: readonly Slot[] = requiredSlots(
    state.phase,
    state.fix_rounds,
    leafRoute(state),
    state.c_recipe !== undefined,
  );
  const slot: Slot | undefined = explicitSlot ?? (required.length === 1 ? required[0] : undefined);
  if (state.phase !== 'failed' && required.length === 0 && explicitSlot !== undefined)
    throw new Error(`A seat cannot make ${state.phase} calls: ${requested} --slot ${explicitSlot}`);
  if (state.phase !== 'failed' && required.length > 0 && (slot === undefined || !required.includes(slot)))
    throw new Error('A required --slot is missing or invalid');
  if (slot !== undefined && state.done.includes(slot)) throw new Error(`Slot already recorded: ${slot}`);
  if (requested === 'failed' && slot === 'C') {
    await dropSeatC(repo, leaf, reason as string, undefined, onCommitted, from);
    return;
  }
  if (requested === 'failed') {
    await commitMove(
      repo,
      leaf,
      state,
      'failed',
      slot ?? null,
      {
        cause: 'blocked',
        phase: state.phase,
        slot: slot ?? required[0],
        reason: reason as string,
      },
      onCommitted,
    );
    return;
  }
  await moveGuards(repo, leaf, state, requested, from);
  // D's report back to merge: its report file stands beside the clean-worktree guards, the
  // branch is checked out here, and HEAD descends from the entry head.
  let hardenHead: string | undefined;
  if (state.phase === 'harden' && requested === 'merge' && slot === 'D') {
    if (state.harden === undefined)
      throw new Error(`Refusing harden report for ${state.slug}: the leaf holds no harden record`);
    const report: string = resolve(leaf.path, 'harden-D.md');
    if (!existsSync(report) || readFileSync(report, 'utf8').trim() === '')
      throw new Error(`Refusing harden report for ${state.slug}: ${report} is missing or blank`);
    if (state.worktree === undefined)
      throw new Error(`Refusing harden report for ${state.slug}: no worktree is recorded`);
    const onBranch: Result = await run(['git', 'symbolic-ref', '-q', 'HEAD'], state.worktree);
    if (onBranch.stdout.trim() !== `refs/heads/${state.slug}`)
      throw new Error(
        `Refusing harden report for ${state.slug}: branch ${state.slug} is not checked out in ${state.worktree}`,
      );
    hardenHead = await command(['git', 'rev-parse', 'HEAD'], state.worktree);
    if (!(await isAncestor(state.worktree, state.harden.entry, hardenHead)))
      throw new Error(
        `Refusing harden report for ${state.slug}: HEAD ${hardenHead} does not descend from the harden entry ${state.harden.entry}`,
      );
  }
  if (requested === 'check.review' && state.worktree !== undefined) {
    await requireNonEmpty(repo, state.worktree);
    await requireGreenReceipt(repo, await command(['git', 'rev-parse', 'HEAD'], state.worktree), 'leaf');
  }
  if (state.phase === 'check.repair' && requested === 'merge' && state.worktree !== undefined) {
    const head: string = await command(['git', 'rev-parse', 'HEAD'], state.worktree);
    // A red-exited leaf returning unedited already holds its merge-scope proof.
    const uneditedRed: boolean = state.merge_exit?.reason === 'red' && state.merge_exit.top === head;
    if (!uneditedRed) {
      // A direct leaf repairs straight back to merge only as the unedited return after a red
      // exit; every other shape goes through check.fix (plan D7). Lifecycle keeps the
      // green-receipt acceptance unchanged.
      if (state.direct === true)
        throw new Error(
          'Illegal move check.repair -> merge: a direct leaf accepts only the unedited return after a red merge exit; edited work goes through check.fix',
        );
      await requireGreenReceipt(repo, head, 'leaf');
    }
  }
  if ((state.phase === 'check.review') !== (verdict !== undefined))
    throw new Error('Review requires --verdict; other phases forbid it');
  if (state.phase === 'check.review' && requested === 'check.fix') {
    const soleReviewerB: boolean = required.length === 1;
    if (verdict !== 'fix' || !soleReviewerB || state.direct === true)
      throw new Error(
        'A check.fix request from check.review needs a fix verdict, B as the sole required reviewer and a non-direct leaf',
      );
  }
  if (checkOnly) {
    console.log('ok');
    return;
  }
  const recorded: State = {
    ...state,
    done: slot === undefined ? state.done : [...state.done, slot],
    verdict: verdict === undefined || slot === undefined ? state.verdict : { ...state.verdict, [slot]: verdict },
  };
  if (!required.every((requiredSlot) => recorded.done.includes(requiredSlot))) {
    saveState(leaf.path, recorded);
    console.log('recorded');
    return;
  }
  const destination: Phase =
    state.phase === 'check.review'
      ? Object.values(recorded.verdict).includes('fix')
        ? requested === 'check.fix'
          ? 'check.fix'
          : 'check.repair'
        : 'merge'
      : requested;
  // Recovery into check.fix keeps the counter, so even round zero can have a prior fix visit.
  const settledState: State =
    destination === 'check.review' &&
    state.direct !== true &&
    state.fix_rounds === 0 &&
    state.phase !== 'check.fix' &&
    !readLog(repo.root).some(({ record }) => record.slug === state.slug && record.to === 'check.fix')
      ? { ...recorded, c_recipe: resolveSeats(readGlobal(), repo, leaf.path).c }
      : recorded;
  const reportedState: State =
    hardenHead !== undefined && state.harden !== undefined
      ? {
          ...settledState,
          harden: { ...state.harden, reported: hardenHead !== state.harden.entry ? hardenHead : undefined },
        }
      : settledState;
  await commitMove(
    repo,
    leaf,
    state.phase === 'plan.synthesis' && requested === 'implement'
      ? {
          ...settledState,
          frozen: state.worktree === undefined ? {} : await frozenRecord(repo, state.worktree),
          frozen_cited: state.worktree === undefined ? [] : await frozenCitedRecord(repo, state.worktree),
          reset:
            state.direct !== true && state.seat.A !== undefined
              ? { address: state.seat.A.address, stage: 'due', retired: null }
              : undefined,
        }
      : reportedState,
    destination,
    slot ?? null,
    undefined,
    onCommitted,
    undefined,
  );
}

export async function requireClean(worktree: string): Promise<void> {
  if (!existsSync(worktree)) throw new Error(`Missing worktree: ${worktree}`);
  const dirty: string = await command(['git', 'status', '--porcelain'], worktree);
  if (dirty !== '') throw new Error(`Uncommitted work in ${worktree}:\n${dirty}`);
}

export async function requireNoIssueFiles(
  repo: Repo,
  worktree: string,
  leafPath: string,
  from: string = target(repo),
  to: string = 'HEAD',
): Promise<void> {
  const files: string = await command(['git', 'diff', '--name-only', `${from}...${to}`, '--', 'issues'], worktree);
  if (files !== '') throw new Error(`Issue files on leaf branch belong in ${leafPath}:\n${files}`);
}

function trailerValues(values: string): string[] {
  return values
    .split('\n')
    .map((value) => value.trim())
    .filter((value) => /^\S+\s+\S/.test(value));
}

function ledgerCitation(value: string): boolean {
  return value.split(/\s+/)[1].startsWith('ledger:');
}

function trailerCitedPaths(values: string): Set<string> {
  return new Set(
    trailerValues(values)
      .filter((value) => !ledgerCitation(value))
      .map((value) => value.split(/\s/, 1)[0]),
  );
}

async function citedPaths(worktree: string, range: string): Promise<Set<string>> {
  const log: string = await command(
    ['git', 'log', '--format=%(trailers:key=Test-Change,valueonly,unfold)', range],
    worktree,
  );
  return trailerCitedPaths(log);
}

async function emptyCommitTrailerValues(worktree: string, range: string): Promise<string[]> {
  const log: string = await command(
    ['git', 'log', '--format=%x1e%H%x1f%(trailers:key=Test-Change,valueonly,unfold)', range],
    worktree,
  );
  const values: string[] = [];
  for (const entry of log.split('\x1e')) {
    const [sha, ...rest]: string[] = entry.split('\x1f');
    const block: string = rest.join('\x1f').trim();
    if (sha.trim() === '' || block === '') continue;
    const touched: string = await command(
      ['git', 'diff-tree', '--no-commit-id', '--name-only', '-r', sha.trim()],
      worktree,
    );
    if (touched === '') values.push(...trailerValues(block));
  }
  return values;
}

function countValues(values: string[]): Map<string, number> {
  const counts: Map<string, number> = new Map();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return counts;
}

async function changedPaths(worktree: string, from: string, to: string): Promise<[string, string][]> {
  const status: string = await command(['git', 'diff', '--no-renames', '--name-status', `${from}...${to}`], worktree);
  return status
    .split('\n')
    .filter((line) => line !== '')
    .map((line): [string, string] => [line.slice(0, line.indexOf('\t')), line.slice(line.indexOf('\t') + 1)]);
}

export async function requireTestChangeCitations(
  repo: Repo,
  worktree: string,
  from: string = target(repo),
  to: string = 'HEAD',
): Promise<void> {
  const statuses: [string, string][] = await changedPaths(worktree, from, to);
  const log: string = await command(
    ['git', 'log', '--format=%(trailers:key=Test-Change,valueonly,unfold)', `${from}..${to}`],
    worktree,
  );
  const cut: Set<string> = await ledgerCuts(worktree, from, to, statuses, trailerValues(log));
  const cited: Set<string> = trailerCitedPaths(log);
  // A move needs one trailer, on its source's deletion; a ledger-cut source leaves the target to need its own.
  const moved: Set<string> = new Set(
    [...(await renameTargets(worktree, from, to))]
      .filter(([, source]) => !cut.has(source))
      .map(([destination]) => destination),
  );
  const missing: string[] = statuses
    .filter(([status, path]) =>
      status === 'A'
        ? namedTestFile(path) && !moved.has(path)
        : (status === 'M' || status === 'T' || (status === 'D' && !cut.has(path))) && testFile(path),
    )
    .map(([, path]) => path)
    .filter((path) => !cited.has(path));
  if (missing.length === 0) return;
  throw new Error(citationRefusal(missing));
}

// Each rename target whose source is a test file, mapped to that source.
async function renameTargets(worktree: string, from: string, to: string): Promise<Map<string, string>> {
  const status: string = await command(
    ['git', 'diff', '--find-renames', '--diff-filter=R', '--name-status', `${from}...${to}`],
    worktree,
  );
  return new Map(
    status
      .split('\n')
      .filter((line) => line !== '')
      .map((line) => line.split('\t'))
      .filter(([, source]) => testFile(source))
      .map(([, source, destination]): [string, string] => [destination, source]),
  );
}

// `<glob> ledger:<path> <reason>` excuses deleted files the glob matches and the ledger lists,
// the ledger being on the merge base and untouched by the range; each ledger line names a path as its first token.
async function ledgerCuts(
  worktree: string,
  from: string,
  to: string,
  statuses: [string, string][],
  values: string[],
): Promise<Set<string>> {
  const lines: [string, string][] = values
    .filter((value) => ledgerCitation(value))
    .map((value): [string, string] => {
      const [glob, ledger]: string[] = value.split(/\s+/);
      return [glob, ledger.slice('ledger:'.length)];
    });
  if (lines.length === 0) return new Set();
  const base: string = await command(['git', 'merge-base', from, to], worktree);
  const cut: Set<string> = new Set();
  for (const [glob, ledger] of lines) {
    const shown: Result = await run(['git', 'cat-file', 'blob', `${base}:${ledger}`], worktree);
    if (shown.code !== 0)
      throw new Error(`Cut ledger ${ledger} is not a file at the base ${base}: ${shown.stderr.trim()}`);
    // Git resolves the path at both ends and compares object ids, so any spelling or byte change of the file counts.
    const ids: Result = await run(['git', 'rev-parse', `${base}:${ledger}`, `${to}:${ledger}`], worktree);
    const [baseId, headId]: string[] = ids.stdout.split('\n');
    if (ids.code !== 0 || baseId !== headId)
      throw new Error(`Cut ledger ${ledger} is changed on the branch; cite a ledger already on the base`);
    const listed: Set<string> = new Set(
      shown.stdout
        .split('\n')
        .map((line) => line.trim().split(/\s+/)[0])
        .filter((path) => path !== ''),
    );
    const matcher: Bun.Glob = new Bun.Glob(glob);
    for (const [status, path] of statuses) if (status === 'D' && listed.has(path) && matcher.match(path)) cut.add(path);
  }
  return cut;
}

function citationRefusal(missing: string[]): string {
  return `Changed test files need a citation:\n${missing.map((path) => `Test-Change: ${path} <source and reason>`).join('\n')}\nAdd each citation as one line to the final trailer block, the commit message's last paragraph holding only trailer lines; a later empty commit may carry it.`;
}

async function treeBlobs(worktree: string, rev: string): Promise<Map<string, string>> {
  const tree: string = await command(['git', 'ls-tree', '-r', '--full-tree', rev], worktree);
  return new Map(
    tree
      .split('\n')
      .filter((line) => line !== '')
      .map((line): [string, string] => [
        line.slice(line.indexOf('\t') + 1),
        line.slice(0, line.indexOf('\t')).split(/\s+/)[2],
      ]),
  );
}

async function frozenRecord(repo: Repo, worktree: string): Promise<Record<string, string | null>> {
  const tree: Map<string, string> = await treeBlobs(worktree, 'HEAD');
  const changed: [string, string][] = await changedPaths(worktree, target(repo), 'HEAD');
  return Object.fromEntries(changed.map(([, path]): [string, string | null] => [path, tree.get(path) ?? null]));
}

async function frozenCitedRecord(repo: Repo, worktree: string): Promise<string[]> {
  return emptyCommitTrailerValues(worktree, `${target(repo)}..HEAD`);
}

export async function requireFrozenCitations(
  repo: Repo,
  worktree: string,
  frozen: Record<string, string | null>,
  frozenCited?: string[],
  from: string = target(repo),
  to: string = 'HEAD',
): Promise<void> {
  const tree: Map<string, string> = await treeBlobs(worktree, to);
  const violating: string[] = [
    ...Object.keys(frozen).filter((path) => (tree.get(path) ?? null) !== frozen[path]),
    ...(await changedPaths(worktree, from, to))
      .filter(([status, path]) => status === 'A' && testFile(path) && frozen[path] === undefined)
      .map(([, path]) => path),
  ];
  if (violating.length === 0) return;
  const missing: string[] = [];
  const frozenCounts: Map<string, number> = countValues(frozenCited ?? []);
  let emptyCited: Set<string> | undefined;
  for (const path of violating) {
    const lastTouch: string = await command(
      ['git', 'log', '--format=%H', '-1', `${from}..${to}`, '--', path],
      worktree,
    );
    const cited: Set<string> =
      lastTouch === ''
        ? (emptyCited ??= new Set(
            [...countValues(await emptyCommitTrailerValues(worktree, `${from}..${to}`))]
              .filter(([value, count]) => count > (frozenCounts.get(value) ?? 0))
              .filter(([value]) => !ledgerCitation(value))
              .map(([value]) => value.split(/\s/, 1)[0]),
          ))
        : await citedPaths(worktree, `${lastTouch}^..${to}`);
    if (!cited.has(path)) missing.push(path);
  }
  if (missing.length === 0) return;
  throw new Error(citationRefusal(missing));
}

export async function requireNonEmpty(
  repo: Repo,
  worktree: string,
  from: string = target(repo),
  to: string = 'HEAD',
): Promise<void> {
  const changes: string = await command(['git', 'diff', '--name-only', `${from}...${to}`], worktree);
  if (changes === '') throw new Error(`Empty leaf branch: no changes against ${from}`);
}

async function mergeHead(repo: Repo, state: State, record: Batch): Promise<string> {
  if (state.worktree !== undefined) return command(['git', 'rev-parse', 'HEAD'], state.worktree);
  const ref: Result = await run(['git', 'rev-parse', `refs/heads/${state.slug}`], repo.root);
  if (ref.code === 0) return ref.stdout;
  if (record.top === undefined)
    throw new CommandError(['git', 'rev-parse', `refs/heads/${state.slug}`], repo.root, ref);
  return record.top;
}

// The holder may carry B's repair commits past the recorded top.
async function requireBatchTop(worktree: string, record: Batch, head: string): Promise<void> {
  if (record.top === undefined || !(await isAncestor(worktree, record.top, head)))
    throw new Error(`HEAD must descend from the recorded batch top ${record.top}, found ${head}`);
}

async function batchGuards(repo: Repo, leaf: Leaf, record: Batch): Promise<string> {
  const state: State = readState(leaf.path);
  const worktree: string = state.worktree ?? repo.root;
  const head: string = await mergeHead(repo, state, record);
  if (!record.applied) throw new Error('Batch record is not applied; a restack or the next pass owns it');
  if (record.top === undefined) await requireNonEmpty(repo, worktree);
  else {
    await requireBatchTop(worktree, record, head);
    await requireNoIssueFiles(repo, repo.root, leaf.path, record.built_on, head);
    await requireTestChangeCitations(repo, repo.root, record.built_on, head);
  }
  const retired: string[] = await retiredLessonsPresent(worktree, record.built_on, head, [record.holder]);
  if (retired.length > 0)
    throw new Error(
      'Retired lesson lines present in push range: ' +
        retired.join(', ') +
        '. Remove the learnings/LESSONS.md line(s) and commit before pushing.',
    );
  return head;
}

async function recordTested(repo: Repo, leaf: Leaf, record: Batch, head: string, coverRun?: string): Promise<void> {
  await requireGreenReceipt(repo, head, 'merge', coverRun);
  saveState(leaf.path, {
    ...readState(leaf.path),
    batch: {
      ...record,
      tested_top: head,
      tested_main: await command(['git', 'merge-base', head, trackingRef(repo)], repo.root),
    },
  });
}

// The land run's gates: everything a seat's `merged --check` and its move would refuse. A throw is the refusal.
export async function landGates(repo: Repo, leaf: Leaf, record: Batch, coverRun?: string): Promise<void> {
  const head: string = await batchGuards(repo, leaf, record);
  await moveGuards(repo, leaf, readState(leaf.path), 'merged', record.built_on);
  await recordTested(repo, leaf, record, head, coverRun);
}

export class StaleLandError extends Error {}

// A land run acts only while the leaf is still in merge on its attempt and the command owns it.
export function landClaim(repo: Repo, slug: string, attempt: string): { leaf: Leaf; record: Batch } {
  const leaf: Leaf = findLeaf(repo, slug);
  const record: Batch | undefined = leaf.state.batch;
  if (leaf.state.phase !== 'merge' || record === undefined || record.attempt !== attempt)
    throw new StaleLandError(
      `Stale land run ${slug} attempt ${attempt}: phase ${leaf.state.phase}, attempt ${record?.attempt ?? 'none'}`,
    );
  return { leaf, record };
}

type BatchPending =
  | { kind: 'none' }
  | { kind: 'refused'; record: Batch; candidate: string; end: PressureSnapshot | undefined }
  | { kind: 'error'; record: Batch; candidate: string; result: Result; end: PressureSnapshot | undefined };

type Move = (holderNow: Leaf, pushed: string, builtOn: string) => Promise<void>;

async function batchPush(
  repo: Repo,
  leaf: Leaf,
  record: Batch,
  tested: boolean,
  move: Move,
  end: PressureSnapshot | undefined,
  coverRun?: string,
): Promise<BatchPending> {
  const state: State = readState(leaf.path);
  const worktree: string = state.worktree ?? repo.root;
  const head: string = await mergeHead(repo, state, record);
  if (!record.applied) throw new Error('Batch record is not applied; a restack or the next pass owns it');
  // A self-close refusal runs before any candidate or push: an applied record
  // left on the leaf would dispatch a seat for a merge the enclosing capture
  // still blocks.
  refuseEnclosingCompletion(repo, leaf, state, undefined, null);
  if (record.top !== undefined) await requireBatchTop(worktree, record, head);
  if (tested && head !== record.tested_top)
    throw new Error(`Untested top: ${head} does not match tested_top ${record.tested_top}`);
  await requireGreenReceipt(repo, head, 'merge', coverRun);
  await command(['git', 'rev-parse', trackingRef(repo)], repo.root);
  saveState(leaf.path, { ...readState(leaf.path), batch: { ...record, candidate: head } });
  const pushed: Result = await run(
    ['git', 'push', repo.config.remote, `${head}:refs/heads/${repo.config.default_branch}`],
    repo.root,
  );
  if (pushed.code === 0) {
    appendAttempt(repo, leaf.state.slug, record, { outcome: 'merged' }, end);
    saveState(leaf.path, { ...readState(leaf.path), batch: { ...record, candidate: head, recorded: true } });
    await move(findLeaf(repo, leaf.state.slug), head, record.built_on);
    return { kind: 'none' };
  }
  if (pushed.stderr.includes('non-fast-forward') || pushed.stderr.includes('[rejected]')) {
    saveState(leaf.path, {
      ...readState(leaf.path),
      batch: {
        ...record,
        candidate: head,
        applied: false,
        tested_top: undefined,
        tested_main: undefined,
      },
    });
    return { kind: 'refused', record, candidate: head, end };
  }
  saveState(leaf.path, { ...readState(leaf.path), batch: { ...record, candidate: undefined } });
  return { kind: 'error', record, candidate: head, result: pushed, end };
}

export type Restacked =
  { kind: 'restacked'; top: string } | { kind: 'rebase'; reason: 'conflict' | 'dirty'; refusal?: string; base: string };

export async function restack(repo: Repo, slug: string, record: Batch): Promise<Restacked> {
  const builtOn: string = await command(['git', 'rev-parse', trackingRef(repo)], repo.root);
  const holderHead: string = await command(['git', 'rev-parse', `refs/heads/${slug}`], repo.root);
  const staged: Awaited<ReturnType<typeof buildStack>> = await buildStack(
    repo,
    builtOn,
    holderHead,
    record.holder.head,
  );
  const top: string | undefined = await withLock(resolve(globalHome(), '.lock'), async () => {
    const current: Leaf = findLeaf(repo, slug);
    const batch: Batch | undefined = current.state.batch;
    if (batch?.attempt !== record.attempt || current.state.phase !== 'merge')
      throw new Error('Batch attempt superseded during restack; record left for the next pass');
    const applied: string | undefined =
      staged.ok && (await applyTop(repo, current, staged.top, holderHead)) ? staged.top : undefined;
    const now: State = readState(current.path);
    saveState(current.path, {
      ...now,
      // The command's own restack rebased holderHead onto the new top: the strip permission
      // moves along only while the branch ended exactly at the reported head.
      ...(applied !== undefined && now.harden?.reported === holderHead
        ? { harden: { ...now.harden, reported: applied } }
        : {}),
      batch: {
        ...batch,
        ...(applied === undefined ? {} : { built_on: builtOn, holder: { base: batch.holder.base, head: holderHead } }),
        applied: applied !== undefined,
        top: applied,
        candidate: undefined,
        tested_top: undefined,
        tested_main: undefined,
      },
    });
    return applied;
  });
  console.log(
    top === undefined
      ? `rerun rebase ${slug} onto ${builtOn}`
      : `rerun tested=${record.tested_top ?? 'none'} pushed=${top}`,
  );
  if (top !== undefined) return { kind: 'restacked', top };
  return staged.ok
    ? { kind: 'rebase', reason: 'dirty', base: builtOn }
    : { kind: 'rebase', reason: 'conflict', refusal: staged.refusal, base: builtOn };
}

type Finished = { kind: 'landed' } | { kind: 'refused'; record: Batch } | { kind: 'error'; result: Result };

async function finishPush(
  repo: Repo,
  slug: string,
  pending: Exclude<BatchPending, { kind: 'none' }>,
  move: Move,
): Promise<Finished> {
  const fetched: Result = await run(['git', 'fetch', repo.config.remote], repo.root);
  if (fetched.code !== 0) {
    if (pending.kind === 'error')
      throw new Error(`Push failed (${pending.result.stderr}) and verification fetch failed: ${fetched.stderr}`);
    throw new CommandError(['git', 'fetch', repo.config.remote], repo.root, fetched);
  }
  const builtOn: string = await command(['git', 'rev-parse', trackingRef(repo)], repo.root);
  if (await isAncestor(repo.root, pending.candidate, builtOn)) {
    await withLock(resolve(globalHome(), '.lock'), async () => {
      const leaf: Leaf = findLeaf(repo, slug);
      const batch: Batch | undefined = leaf.state.batch;
      if (batch?.attempt !== pending.record.attempt || leaf.state.phase !== 'merge')
        throw new Error('Batch record changed while verifying the push');
      if (batch.recorded !== true) appendAttempt(repo, slug, batch, { outcome: 'merged' }, pending.end);
      saveState(leaf.path, {
        ...leaf.state,
        batch: { ...batch, applied: true, top: pending.candidate, candidate: pending.candidate, recorded: true },
      });
      await move(findLeaf(repo, slug), pending.candidate, batch.built_on);
    });
    return { kind: 'landed' };
  }
  if (pending.kind === 'error') return { kind: 'error', result: pending.result };
  return { kind: 'refused', record: pending.record };
}

export type LandPush = Exclude<Finished, { kind: 'error' }> | { kind: 'error'; stderr: string };

// The land run's push: the claim and the push hold the global lock, the refusal follow-up takes it itself.
export async function landPush(
  repo: Repo,
  slug: string,
  attempt: string,
  coverRun?: string,
  pressureDir: string = '/proc/pressure',
): Promise<LandPush> {
  const move: Move = (holderNow, pushed) => commandMerged(repo, holderNow, pushed);
  const pending: BatchPending = await withLock(resolve(globalHome(), '.lock'), async () => {
    const { leaf, record } = landClaim(repo, slug, attempt);
    const end: PressureSnapshot | undefined =
      record.pressure_start === undefined ? undefined : readPressure(pressureDir);
    return batchPush(repo, leaf, record, true, move, end, coverRun);
  });
  if (pending.kind === 'none') return { kind: 'landed' };
  const finished: Finished = await finishPush(repo, slug, pending, move);
  if (finished.kind === 'error') return { kind: 'error', stderr: finished.result.stderr };
  return finished;
}

export async function phaseCommand(
  slug: string,
  rawPhase: string,
  rawSlot: string | boolean | undefined,
  rawVerdict: string | boolean | undefined,
  rawReason: string | boolean | undefined,
  rawCheck: string | boolean | undefined,
  rawAttempt: string | boolean | undefined,
  pressureDir: string = '/proc/pressure',
): Promise<{ repo: Repo; committed: boolean; to?: Phase }> {
  const requested: Phase = phaseSchema.parse(rawPhase);
  const slot: Slot | undefined = slotSchema.optional().parse(rawSlot);
  const verdict: Verdict | undefined = verdictSchema.optional().parse(rawVerdict);
  const reason: string | undefined = z.string().trim().min(1).optional().parse(rawReason);
  const check: boolean = z.literal(true).optional().parse(rawCheck) === true;
  const attempt: string | undefined = z.string().trim().min(1).optional().parse(rawAttempt);
  const global: GlobalConfig = readGlobal();
  const repo: Repo = await requireRepo(global, process.cwd());
  let committed: boolean = false;
  let committedTo: Phase | undefined;
  let pending: BatchPending = { kind: 'none' };
  const onCommitted: () => void = () => {
    committedTo = requested;
    committed = true;
  };
  const seatMove: Move = (holderNow, _pushed, builtOn) =>
    transition(repo, holderNow, requested, slot, verdict, reason, false, onCommitted, builtOn);
  await withLock(resolve(globalHome(), '.lock'), async () => {
    const leaf: Leaf = findLeaf(repo, slug);
    if (leaf.state.phase === 'merged' && !check) await completeOwner(repo, leaf, false);
    const record: Batch | undefined = leaf.state.batch;
    if (leaf.state.phase === 'merge' && (requested === 'merged' || requested === 'check.fix')) {
      if (slot !== undefined || attempt !== undefined) throw new Error(`A seat cannot make merge calls: ${requested}`);
      if (check) throw new Error('--check is the seat protocol and merge holds no seat: run the move without --check');
      const holder: Leaf | undefined = mergeQueue(global, repo, allLeaves(repo), () => readLog(repo.root))[0]?.leaf;
      if (holder === undefined || holder.state.slug !== leaf.state.slug)
        throw new Error(
          holder === undefined
            ? `Merge turn refused: ${slug} is not eligible and no merge leaf in ${repo.name} is`
            : `Merge turn refused for ${slug}: holder is ${holder.state.slug}`,
        );
    }
    if (leaf.state.phase === 'merge' && requested === 'merged' && record === undefined)
      throw new Error(`Merged refused: ${slug} holds no batch record, so nothing was pushed`);
    if (leaf.state.phase === 'merge' && record !== undefined && requested === 'merged') {
      const end: PressureSnapshot | undefined =
        record.pressure_start === undefined ? undefined : readPressure(pressureDir);
      pending = await batchPush(repo, leaf, record, false, seatMove, end);
    } else if (leaf.state.phase === 'merge' && requested === 'check.fix')
      throw new Error('Merge moves to check.repair itself; a leaf-caused red takes check.fix from check.repair');
    else {
      await transition(repo, leaf, requested, slot, verdict, reason, check, onCommitted, undefined);
    }
  });
  if (pending.kind !== 'none') {
    const finished: Finished = await finishPush(repo, slug, pending, seatMove);
    if (finished.kind === 'error')
      throw new Error(`Push failed: git push exited ${finished.result.code}: ${finished.result.stderr}`);
    if (finished.kind === 'refused') await restack(repo, slug, finished.record);
  }
  return { repo, committed, to: committedTo };
}
