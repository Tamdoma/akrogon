# Design: one-visit-per-leaf

## Binding decisions, verbatim

From issues/chart/stalled-next-pass/forks/signposts.md `## Taken` (A's picks, not operator words, Full autopilot, 2026-12-24):

- Q1: a. The operator's order. Avoids the trap of a faster pass that skips owed work. Rejected b.
- Q2: a. Avoids the trap of a cache that hides the repeat and serves old state. Rejected b.
- Q3: a. Avoids the trap of one more rule on top of a contradiction. Rejected b.
- Q4: a. The harm that happens today goes first. Rejected b.

Where Q1 a: no lost work and no wrong decision, then the fewest moving parts, then time to the next prompt. Q2 a: remove the repeated or wrong step itself, and add a cache, state, check or step only when removal cannot reach the fault. Q3 and Q4 concern the skill texts and the order of the session's charts, so they do not bind this leaf.

From issues/chart/stalled-next-pass/forks/one-visit.md `## Taken` (A's picks, full autopilot, 2026-12-24):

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

Where Q1 O1: one sweep, each leaf once, merged leaves first, each completed one adding its dependents once, then every other leaf in the documented order. "Merged leaves of all repos first" is about the roots `sweepAll` passes in, as today: a dependent woken in one repo may start before another repo's merged leaves, and the second sweep may visit it again. `sweepAll` does not change. Q2 O1: one listing of `issues/closed` per call of `unmergedDeps`, made at the first slug that needs it. Q3 O1: the automatic pass hands its waiters to the sweep as already reached, so only `refill` dispatches them. Q4 O1: one standalone leaf.

/home/ivan/.akrogon/releases/cf1a567cf2d559de870903f860c4842e9437a4df/skills/chart-issues/assets/standing-design.md

Interpretation for this leaf: every criterion is mechanical and local, so a recorded run in a temporary repo with the helpers in tests/helpers.ts and tests/hc-fixture.ts proves it. No absolute time is a pass mark. The count of dispatches is, and the run also shows that every expected leaf was reached. A later phase in the same command, such as the merge step prompting a leaf through `phaseWake`, is an owed dispatch and no second visit, so nothing deduplicates across the command. A kept test needs its keep reason. The plan decides whether criterion 1 earns one, since a later change could bring the nested sweep back with every present test green. No paid or live run.

## Leaf architecture

- Owned surfaces: src/next.ts (`sweep`, its call in `resumeRepos`, `dispatchDependents` only as far as `sweep` changes), src/turn.ts (`unmergedDeps`), src/state.ts (`closedLeaf`, `hasLeafFolder`, `slugFolders`).
- Shape that worked in the charting trial (issues/chart/stalled-next-pass/direct/trial-next.diff in the registered checkout, a local reference, not a contract): `sweep` reads the open leaves once and keeps the set of slugs already reached, starting from the given leaves plus the waiters. It swaps each given leaf for its entry in that read, so the order uses the current phase. It keeps one pending list, takes the first leaf by the documented order, dispatches it, and on `completed` adds the dependents not yet reached. `closedLeaf` and `hasLeafFolder` take an optional listing of `issues/closed`, which `unmergedDeps` fills at the first slug that is not open.
- `dispatchLeaf` rereads the leaf and its state on every call. That stays, because an earlier dispatch in the same sweep can change states and `completeOwner` can move an owner to `issues/closed`.
- Callers that rely on `sweep`: `resumeRepos` (roots without waiters), `sweepAll` (two sweeps over all repos), `nextCommand` (a folder selection, and `--all` inside a repo), `dispatchDependents`. Callers of `dispatchDependents` outside `sweep`: `nextCommand` for one selected leaf, `phaseWake`, `landedWake`. They keep passing one completed slug.
- Callers that rely on `unmergedDeps`: `blockDetail`, `eligibility` (through it `mergeQueue`), `activeCount` in src/next.ts, src/status.ts. The labels and their order of evidence stay: open leaf, closed leaf, parked, unreadable folder, log row, missing.
- `nextCommand` resolves a folder selection before self-update and before the global lock, so a leaf selected in `merge` can be merged when the sweep starts. `dispatchLeaf` then returns `completed` for it, and the sweep must act on that for any leaf, not only for those it saw as merged.
- docs/guide/09-lifecycle.md "Start order and capacity refill" already describes the resulting order. No docs change is expected.
- Exclusions, with owner or reason: the global lock and the listener's queue stay (they do not cause the repeat). `ownerKeeps` in src/reconcile.ts, `completeOwner`'s own inventory read and `activeCount` stay (one read per leaf, not per path). The slot D drop in `dispatchLeaf` belongs to chart harden-setup-drop (Tamdoma/akrogon#229), which changes the block around `allocate`.
- Dependencies: none.
- Counting: a counter at the entry of `dispatchLeaf` in a scratch copy, as the charting run did. Reads of `state.yaml` do not count dispatches, because every dispatch reads all open states.
