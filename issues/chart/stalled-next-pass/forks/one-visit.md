# One visit per leaf

## Question

### Q1 · What is one unit of work in a sweep?
Research: `better-than-training` · src/next.ts `sweep`, `dispatchDependents`, `dispatchLeaf`, `resumeRepos`, `sweepAll`, read 2026-12-24 at cf1a567c, and trial runs · one sweep visits a leaf once per path through merged leaves, because each completed leaf starts a nested sweep over its dependents, merged ones included · made the traversal the question, where the report names a repeated read.
- O1. One sweep, each leaf once. Merged leaves go first, and each one that completes adds its dependents to the same sweep once. Then every other leaf is dispatched in the documented order. Reason: the multiplication cannot happen. Cost: a dependent starts after all merged leaves, not right after its own.
- O2. Keep the nested sweeps and skip a leaf already visited. Cost: still a full scan and sort per merged leaf, and the order depends on depth.
- O3. A cache for the reads. Cost: hides the repeat, and goes stale because a pass changes states.

### Q2 · Are the reads inside one visit shared?
Research: `better-than-training` · src/turn.ts `unmergedDeps`, src/state.ts `closedLeaf`, and trial runs with 0, 11 and 40 closed links per waiting leaf · each closed link walks all of `issues/closed` again, 349 to 1163 ms, flat at about 410 ms with one listing per check · added O1, where the first leaning was no sharing.
- O1. One listing of `issues/closed` per call of `unmergedDeps`, made at the first slug that needs it. Reason: the 29% the report measured, with no rule for expiry. Cost: one optional argument.
- O2. None. Cost: time grows with closed links times closed folders.
- O3. One inventory and one listing passed through dispatch, completion, turn and capacity. Cost: a rule for when they expire, and a pass moves folders and changes states.

### Q3 · Who starts a leaf that waits on capacity?
Research: `better-than-training` · src/next.ts `resumeRepos` and `refill`, docs/guide/09-lifecycle.md "Start order and capacity refill", read 2026-12-24 · the pass leaves waiters to `refill`, longest-waiting first, but a waiter that depends on an open merged leaf comes back in through the nested sweep and can take the slot of an older one · made it part of the one-visit rule.
- O1. The automatic pass hands its waiters to the sweep as already reached, so only `refill` dispatches them. Reason: one visit, and the documented order holds. Cost: one argument.
- O2. Leave it. Cost: two visits, and an older waiter can lose its slot.

### Q4 · How many leaves?
Research: `better-than-training` · the trial diff touches `sweep`, one call in `resumeRepos`, `unmergedDeps` and `closedLeaf`, about 60 lines · one outcome.
- O1. One standalone leaf in akrogon. Cost: none seen.
- O2. Two, for traversal and listing. Cost: a second lifecycle for a few lines.

## Findings

Map batch: slots/merged/map.md, rebuttal outcomes in the same file. Standing dissent: none on the picks below. Seat B's wish for O3 in Q2 was not repeated in the rebuttal, which asked for a measure and pointed to O1.

## Charting proofs

- 2026-12-24 · `akrogon run-check --holder <chart>/direct --name merged-paths -- timeout 100 bun test --timeout=60000 <scratch>/paths.test.ts` · identity: local user, temporary repo · version: cf1a567c · result: 5, 13, 17, 21 leaves take 85, 294, 1181, 5273 ms · cleanup: the test removes its repo · limits: time of the real `akrogon next --wake`, not a count of visits.
- 2026-12-24 · same fixture, and a wide one (81 open leaves, 1000 closed), on the first trial · result: 21 leaves 245 ms, wide 17,043 ms before and 796 ms after (`direct/proto-wide-before.log`, `direct/proto-wide-after.log`) · limits: trial code in a scratch copy.
- 2026-12-24 · second trial: `sweep` with O1 of Q1 and Q3, one listing per check · result: wide fixture flat at about 410 ms, existing dispatch suites pass · limits: replaced by the third trial after the leaf review.
- 2026-12-24 · third trial (`direct/trial-next.diff`): one pending list, phase read under the lock, the listing shared with the folder check · result: tests/next.test.ts 201 pass, pause-next, batch-dispatch and setup-dispatch 55 pass, none edited. dependents-first, state-inventory, status, pause-status and prune 76 pass and 1 fail, the direct suites and status-json 71 pass and 1 fail. Both failing tests also fail on the untouched base copy, because Bun writes its cache into the test's home there · limits: existing cases only. They do not cover the waiter order of Q3 or a leaf that merges before the lock. The wide timing was not repeated on this trial. No paid runs.
- 2026-12-24 · count of `dispatchLeaf` calls and `issues/closed` listings with counters in scratch copies (`direct/check-dispatch-count-before-1798131861736-2194162.log`, `direct/check-dispatch-count-after-1798131857086-2194163.log`) · result: 5, 13, 21 leaves: 14, 366, 6118 dispatches before, 5, 13, 21 after, every leaf reached. Mixed check: 10 listings before, 1 after, same labels · limits: the closed prerequisites written as merged read as unreadable in the fixture.

## Taken

A's picks (full autopilot), 2026-12-24:
- Q1: O1. Signpost 2a. Rejected O2 (keeps the nested scans) and O3 (stale reads, the trap 2a avoids).
- Q2: O1. Evidence: the measure above, and signpost 1a (fewest moving parts before speed) against O3. Rejected O2 (cost grows with history).
- Q3: O1. Evidence: the guide's stated order. Rejected O2.
- Q4: O1. Standing value simplicity.

Binding for the leaf:
- The result is a sweep in which no leaf is dispatched twice. No cache outlives one call.
- An unstarted leaf whose only wake is an open merged leaf still starts in the same pass.
- A merged leaf whose completion fails does not add its dependents, as today.
- A leaf the operator selected keeps its printed refusal or waiting line when it is also a dependent.
- `next --all` run outside a repo keeps its two sweeps (merged leaves of all repos first).
