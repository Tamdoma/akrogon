# Design: attempt-cause

## Binding decisions, verbatim

### Attempt cause (issues/chart/fix-loop-records/forks/attempt-cause.md)

A's pick under semi-autopilot, 2026-12-05: 1a. Red attempt rows carry `cause`: verify_red | gate | conflict | dirty | push_refused | push_error | land_lost; `appendAttempt`'s type refuses a red row without a cause. `run` holds the exact verify pass id on verify_red; `base_verdict` when present. Old rows have no cause and read as unknown. No free text. `keepPlace` keeps outcome red. The cause rides the one existing `appendAttempt` write. Open for the plan: whether the code-2 verify exit returns the pass id (C) or only `redRunId`'s newest-on-tree id (D); the row must hold the exact id. Out: seed 179 duplicates, `cover_run` on merged rows (C, not asked). Reason: removing over adding (type removes the forgotten-cause class). Rejected: 1b optional argument. Dissent: none.

Correction (A, 2026-12-05, after the focused check by B C5–C6, C, D F2): the open item is settled in source: `verify` returns the pass id with its code on code 1 and code 2 (src/verify.ts `verify`, `passOnce`), so `landAttempt` puts `result.id` on the row for both and `redRunId` is not used for it. The red-row type requires `run` exactly when the cause is verify_red. The attempt-row cause enum in src/attempts.ts is the one list; the state's `merge_exit.reason` maps to it in one function (red to verify_red), no second hand-kept list.

Correction (A, 2026-12-05, after the leaf review by B V1–V3, C, D F1): verify exit code 2 means the pass threw (`verifyPassCommand` starts at 2; `reportRun` returns 0 or 1), so it gets its own cause `verify_error` with `run` the pass id, which may name an unfinished row; `verify_red` is code 1 only. `run` is required for both. The call site picks the cause from what it knows (exit kind and verify code); the one enum lives in src/attempts.ts and no mapping function is added (avoids a src/state.ts ↔ src/attempts.ts import cycle, C). `merge_exit` in leaf state keeps today's values, including `redRunId` for the repair prompt. The type proof is shown once at implement with a deliberate break, run kept in the report. Open for the plan: the seam that ends a pass with code 2 in the land fixtures.

Correction (A, 2026-12-05, after the corrected-draft check by B W1, C, D F1–F2): on verify code 2 `landAttempt` uses `result.id` for both the row's `run` and `merge_exit.run`, and no longer calls `redRunId` there, so a pass that threw before writing `end` still gets its row and its exit. When `verify` returns a `baseRun` (a known-red comparison), the head finished red: the cause is `verify_red`, `run` is the head id and `base_run` holds the comparison pass id.

Not in this leaf: record-compat (verify rows; attempt rows already read with plain `z.object`), suite-counts, rescue-seeds, fix-loop-report, seed decisions #185, #188, #189 (no decision covers #186).

Standing design: /home/ivan/.claude/skills/chart-issues/assets/standing-design.md.

This leaf proves mechanical behavior on the existing land and reconcile fixtures with real git; no outside call, no paid run. Each cause is a done-criterion with one right answer written here. The bug is proven by the red-before and green-after run kept as the record; new tests go into the existing land and reconcile test files as steps where they fit.

## Leaf architecture

- Owned: src/attempts.ts (`attemptRecordSchema`, `appendAttempt`, the cause enum), the red call sites in src/land.ts (`repairExit`, `keepPlace`, `commandFailed`, `landAttempt`'s code-1 and code-2 branches), src/next.ts (the reconcile `if (!landed)` red row, the legacy applied-without-top conflict, `mergeTurnExit`), docs/reference/files.md `## Repo records` (its verify row text is pinned by tests/docs-links.test.ts).
- No mapping function in src/state.ts (src/attempts.ts already imports src/state.ts). src/timing-report.ts keeps its own attempt reader, which reads through `attemptRecordSchema`.
- The cause rides the one existing `appendAttempt` write; the persisted `recorded` flag and the phase gates stay as they are (learnings/LESSONS.md "Attempt records", 2026-10-10).
- `landAttempt` takes the row's `run` from `verify`'s returned `id` for code 1 and code 2, and on code 2 also `merge_exit.run`, so `redRunId` (which throws when no completed merge run exists on the tree) is not called on that branch. Open for the plan: whether `redRunId` keeps another caller, and the seam that ends a pass with code 2 inside the land fixtures.
- `keepPlace` keeps `outcome: red` so `timing --cohort` ejection counts do not shift.
- Merged rows are unchanged (no `cover_run`).
- Exclusions: seed 179 (duplicate attempt rows) is its own seed and stays out; `fix_rounds` is not changed (it steers routing); `namedTestFile` and `testFile` in src/test-files.ts are not changed (they serve the `requireTestChangeCitations` merge gate).
