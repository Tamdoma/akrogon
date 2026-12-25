# Merged: map

Skipped batch (one consultant return, no relabelling): seat B, address t108m, session /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-24T16-44-19-812Z_6e52f2f6-7357-4827-bd8d-d0219cb73f38.jsonl, 2026-12-24. The door's own points are tagged A. One batch for three charts. Code at cf1a567c.

## stalled-next-pass

- P1 [A, B]: the cause is the recursion `sweep` → `dispatchLeaf` = completed → `dispatchDependents` → `sweep`, which visits a leaf once per path through merged leaves. Entry points: `resumeRepos`, `sweepAll`, `nextCommand`, `phaseWake`, `landedWake`.
- P2 [A]: trial in a scratch copy, one queue in `sweep`. A completed leaf adds its dependents to the same queue, and a leaf already queued is not added again. Layers fixture, 21 leaves: 5273 ms before, 245 ms after. Wide fixture, 81 open leaves (70 merged) and 1000 closed: 17,043 ms before, 796 ms after (`direct/proto-wide-before.log`, `direct/proto-wide-after.log`). The dispatch suites passed unchanged: tests/next.test.ts 201, tests/pause-next, batch-dispatch and setup-dispatch 55.
- P3 [B]: an unstarted child of an open merged leaf has no other wake, so dependents of completed leaves stay in the queue. Selected leaves keep their `picked` diagnostics when they are also dependents.
- P4 [B]: `resumeRepos` keeps capacity waiters out of the sweep for `refill`, which goes by wait time, but the recursion brings a younger waiter back in ahead of an older one.
- P5 [B]: completion moves owners, closes sources and rereads the inventory. A pass changes states. Any shared read needs a rule for when it expires.

Forks and leanings:
- S-Q1 unit of dispatch. a. one queue per sweep, dependents added on completion, each leaf once (A's leaning, P2). b. a full set expansion before dispatch [B's pick]. It also treats dependents of a leaf whose completion failed as due, and it needs the set worked out ahead at each entry point. c. depth-first with a visited set.
- S-Q2 shared reads. a. none: after S-Q1 the wide case takes 0.8 s, so new plumbing for expiry buys little (A's leaning, P2). b. one lazy closed-folder listing inside each `unmergedDeps` call. c. one inventory and one folder listing passed through dispatch, completion, turn and capacity [B's pick].
- S-Q3 capacity waiters. a. `resumeRepos` hands its waiters to `sweep` as already reached, so only `refill` dispatches them [A, B]. b. leave as is.

Done-criteria: before and after run of the wide case on the real command, with every leaf dispatched once. An unstarted child of an open merged leaf still starts in the same pass. An older waiter beats a younger child of a merged leaf for one free slot. Existing dispatch suites stay green.
Fog: none that changes the work. Off route: `ownerKeeps`, `activeCount`, listener and lock split, since none causes the recursion. One leaf.

## harden-setup-drop

- P6 [A, B]: `dispatchLeaf` treats every error of `allocate` as a failed setup. `allocate` first lists the seats again through hc.
- P7 [A]: reproduced in a scratch fixture with a working D that has committed. Failing only the second leaf-labelled hc read drops D: terminal gone, commit gone, leaf in merge, reason `seat D worktree setup failed: ...`. Failing the first or third read leaves D alone (`../harden-setup-drop/direct/repro-second-read-fails-before.log`).
- P8 [B]: rethrowing alone moves the loss: with the start note written and no D recorded, the next pass drops D as an interrupted start.
- P9 [A]: trial: the setup step in `ensureWorktree` throws its own error class with the same message. `dispatchLeaf` drops only for that class. For any other error it takes back the start note when no D is recorded, the same lines the busy path uses today, and rethrows. With it the second-read failure prints the error, D and its commit stay, and the next pass is clean (`../harden-setup-drop/direct/repro-second-read-fails-after.log`).

Forks and leanings:
- H-Q1 what proves a failed setup. a. an error class thrown by the setup step alone [A, B]. b. rethrow whenever a D is recorded: smaller, but a setup that keeps failing on a later pass never reaches a drop and the leaf stays in harden. c. drop the second seat read.
- H-Q2 an error before the first terminal. a. take the start note back and try again next pass, as the busy path does [A, B]. `startSeat` runs only after `allocate` returned, so nothing was launched. b. drop, as today.

Done-criteria: the second-read failure keeps the terminal, the commits and dirty files. A read failure on the starting pass leads to D starting on the next pass. A failing setup command still drops D once with its reason.
Fog: none. One leaf.

## repair-by-substance

- P10 [A, B]: `repair.md` has B confirm only C's Fixes and forbids repairing C's Nits, so C's label decides.
- P11 [B]: when nobody votes `fix`, repair does not open and nobody reads C's Nits.
- P12 [A, B]: the keep reason is demanded twice, in plan.md and in the trailer, by standing-design.md, plan-issue, implement-issue (two places) and check-issue. The command checks path and citation timing only.
- P13 [A]: K1, K2 and K3 have a complete keep reason each in harden-phase plan.md, and F10 named no other ground. They pass on the current head: 3 tests, 48 assertions, 2.7 s.

Forks and leanings:
- R-Q1 what B confirms in repair. a. every finding of C, Fix or Nit, against the Fix definition [A, B]. b. only Nits that name one of the listed harms.
- R-Q2 C's Nits when no one votes fix. a. unchanged, no new step, and `attack-issue` says that a probe and a reading confirm equally and neither decides the label [A]. b. B reads C's review before every merge.
- R-Q3 where the keep reason lives. a. plan.md only (review-B.md for B). The trailer keeps path, source and what was added [A, B]. b. keep both, an incomplete trailer is corrected and never a reason to delete.
- R-Q4 K1 to K3. a. put them back in this leaf, because the rule being fixed is what removed them and nothing else in the suite covers harden entry, strip and drop [A]. b. leave them out [B, off route: no assumption that all three are perfect].
- P14 [B]: a complete reason still loses to a named kept test that catches the same failure. That bar stays.

Done-criteria: a reader with the new text takes N2, declines a stale claim and leaves a true Nit. No instruction asks for the full keep reason in the trailer. The three steps are back and green, and each goes red on one break of the code it guards. The skill text does not grow.
One leaf.

## Not carried

- B's S-Q2 c [B]: measured need is gone after S-Q1, and signpost 2a allows new state only when removal cannot reach the fault.
- "Compare elapsed, lock wait, dispatch hold and time to a competing prompt separately" [B]: the pass time on one fixture before and after shows the outcome, and lock wait follows from it.

## Rebuttal outcomes

From slots/map-rebuttal-B.md, seat B, 2026-12-24. The two later charts settle theirs in their own forks.

- sweepAll runs two sweeps: carried. The outcome is stated per sweep, and `next --all` outside a repo stays at two at most.
- Order of newly woken leaves: carried. Merged leaves run first and collect dependents, then all other leaves are sorted once by dependent count.
- S-Q1b was meant as successful completions only: folded into S-Q1a.
- S-Q2 needs a measure with more closed links: done. 81 open leaves, 1000 closed, with 0, 11 and 40 closed links per waiting leaf: 349, 574 and 1163 ms with one walk per slug, 412, 409 and 404 ms with one listing per check (`direct/proto-closed-deps-per-slug.log`, `direct/proto-closed-deps-one-listing.log`). S-Q2b taken in place of S-Q2a.
- Visits must be counted, not read off time: carried into the done-criteria. Timing a competing handoff: not carried, because the outcome is the visits and the walks, and the lock wait is made of them.
- P7 controls: recorded now (`../harden-setup-drop/direct/repro-read-1-fails-before.log`, `repro-read-3-fails-before.log`).
- P9 after setup, H-Q1 criteria, R-Q3 guide line, R-Q4 and the F10 replay: open for the charts harden-setup-drop and repair-by-substance.

## State for the later charts

A's leanings after the rebuttal, 2026-12-24, not picks. The fresh A decides each fork in its own chart.

harden-setup-drop (#229):
- Proven at cf1a567c: failing only the second leaf-labelled hc read of a pass drops a live, working D and its commit with a "worktree setup failed" reason. Failing the first or third read does no harm (four logs in that chart's `direct/`).
- Leaning: only a failure of the setup step itself drops D (`direct/trial-next.diff`, a `WorktreeSetupError` thrown by the setup step alone). Any other error keeps D and its commit, stays visible and exits nonzero, and a start note with no D is taken back as the busy path does.
- Tried: with that diff the second-read failure exits 1 with the visible error, D live, the commit kept, and the next pass is clean. Not tried: a real setup failure and a starting pass on the diff.
- Still to decide: a failure after setup has run and before D is recorded (a state save, `writeLeafEnv`), because taking the start note back there can leave files behind.
- Criteria B asked for: the error and the nonzero exit stay, a recorded idle D whose newly due setup fails is dropped once, and a Git failure in `writeLeafEnv` while D works drops nothing.

repair-by-substance (#230, #231):
- R-Q1 leaning a: B judges every C finding, Fix or Nit, against the Fix definition. R-Q2 leaning a: no new step when nobody votes fix, and attack-issue says that a probe and reading confirm equally. R-Q3 leaning a: the full keep reason lives in plan.md only (review-B.md for B's own), and the trailer keeps a short source and reason.
- B's additions carried: correct the keep rule in docs/guide/09-lifecycle.md Planning too. Criteria replay the reported deletion with a complete plan and a short trailer (the test stays), a missing path (the citation is repaired) and a named existing test that catches the same failure (the test goes).
- R-Q4, open: restore K1 to K3 (removed in 16167945 from tests/merge-red-exit.test.ts, 3 pass at cf1a567c) or use them only as the replay. B is against restoring as they are: K2's absent-batch case passes the negative attempt assertion, and `claimed` calls next itself, which hides a missing automatic retry.
