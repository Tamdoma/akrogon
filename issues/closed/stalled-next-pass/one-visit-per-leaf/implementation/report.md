# Implementation report: one-visit-per-leaf

Base: cf1a567cf2d559de870903f860c4842e9437a4df (`origin/main` at both refreshes; no rebase moved the branch). Head: 2e61e493a39527f5edbf71bdcc12445c9d90e3d3.

Commits:

- eb17bd7c Dispatch each leaf once per sweep and list closed leaves once per dependency check
- 2e61e493 Say woken dependents join the sweep order instead of starting at once

## Changed files

- src/next.ts: `sweep` reads open leaves once, swaps each given leaf for its entry in that read (current phase under the lock), keeps one pending list plus a reached set seeded with the given slugs and the `waiting` slugs `resumeRepos` passes. It repeatedly takes the first pending leaf by merged-first then most-unmerged-dependents, dispatches it with `picked` only when the selection named it, and on `completed` adds its not-yet-reached dependents once. `dispatchDependents` outside `sweep` is unchanged.
- src/turn.ts: `unmergedDeps` fills one `issues/closed` listing at the first slug that needs it and passes it to `closedLeaf` and `hasLeafFolder`. Labels unchanged.
- src/state.ts: `closedLeaf` and `hasLeafFolder` take an optional closed listing; `slugFolders` takes it with a default that lists `issues/closed` as before.
- docs/guide/09-lifecycle.md, docs/pictures/start-order.svg: start-order wording corrected (see docs check below).

## Proof results

Recorded runs are the planner's `recorded-runs.test.ts` and `zz-recorded-count.test.ts` in the leaf folder, never committed. Red-before is plan.md's criteria-red run (4 pass, 4 fail on cf1a567c).

- Criteria 2-6, command `akrogon run-check --name criteria-green -- timeout 600 bun test --timeout=120000 recorded-runs.test.ts` on eb17bd7c content: `check criteria-green: 0 .../implementation/check-criteria-green-1798132253269-3102079.log`, 6 pass, 0 fail, 2.41 s. Covers crit2 transitive wake, crit3 dependent-count slot, crit4 older waiter, crit5 waiting line once, crit6 both variants.
- Criteria 1 and 7, scratch copy under `$TMPDIR/one-visit-scratch` (deleted after the run) with counters at the `dispatchLeaf` entry and at `leafFolders` for `issues/closed`, count file copied into its `tests/`: `check criteria-count: 0 .../implementation/check-criteria-count-1798132272859-3170916.log`, 2 pass, 0.87 s. Decisive lines: `{"lines":7,"counts":{"lf":1,"le":1,"ld":1,"lc":1,"lb":1,"la":1,"lu":1}}` and `{"listings":1,"deps":[{"slug":"failedc7","label":"failed"},{"slug":"parked7","label":"parked"},{"slug":"unread7","label":"unreadable"},{"slug":"missing71","label":"missing"},{"slug":"missing72","label":"missing"},{"slug":"openc7","label":"implement"}]}`.
- Crit6 rerun after break revert, same recorded file filtered to crit6: `check criteria6-green: 0 .../implementation/check-criteria6-green-1798132324322-3331137.log`, 2 pass.

## Deliberate breaks (never-red criteria 2, 5, 6), each reverted before commit

- Crit2 break (completed leaf adds no dependents): `check break-crit2: 1 .../implementation/check-break-crit2-1798132285122-3201406.log`, crit2 fail.
- Crit5 break (named leaves dispatched as not picked): `check break-crit5: 1 .../implementation/check-break-crit5-1798132293399-3223123.log`, crit5 fail.
- Crit6 break, first form (wake-up gated on selection-time merged phase only): `check break-crit6: 0 .../implementation/check-break-crit6-1798132298383-3239673.log`, still green because dep6 is also a selected root in the fixture, so it starts without wake-up. The break was therefore extended with the same variant's other half: selected dependents of a not-yet-merged selected leaf rely on wake-up instead of root dispatch. `check break-crit6b: 1 .../implementation/check-break-crit6b-1798132319578-3319682.log`, both crit6 variants fail. All break parts reverted; no break text remains in the branch.

## Docs check

Read-only helper `docs-check-one-visit` on the base-to-head diff. F1 (guide rule 1 and start-order.svg said waking dependents happens before new work; a woken dependent now joins the pending order) corrected in 2e61e493. F2 once-per-sweep entry added to the guide rule 1 sentence in the same commit. F3-F5 (svg once-entry, limits.md and files.md qualifiers) judged not false: those pages do not claim immediate wake or completion-wake for capacity waiters, and their statements still hold through refill.

## Verify

`akrogon verify` on 2e61e493: setup 0, format 0, typecheck 0, test 0 (about 197 s), `verify leaf 2e61e493a39527f5edbf71bdcc12445c9d90e3d3: green`. Receipt logs in this folder: check-setup-1798132466673-3577299.log, check-format-1798132470537-3577299.log, check-typecheck-1798132474396-3577299.log, check-test-1798132667435-3577299.log.

## Limitations

None known. Criterion 1's dispatch count is proven only in the scratch-copy recorded run, as planned; no kept test observes the count.
