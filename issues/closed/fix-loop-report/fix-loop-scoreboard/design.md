# Design: fix-loop-scoreboard

## Binding decisions, verbatim

### Seed decision #185 (issues/chart/fix-loop-records/forks/seed-decision-185.md)

## Operator decision (Ivan Juras, 2026-12-03)

- The summary of how the change loop is doing (first-try test failures, fix-ups per change, failed merges, for a window) is printed by one akrogon command, such as `akrogon scoreboard`, not by a script in the consumer repo. Until it exists, the framework keeps its saved query. (Operator answer "1a" in the framework chart `issues/chart/lean-scoreboard`, readers fork, 2026-12-03.)

seed decision from Tamdoma/akrogon#185, taken at import on 2026-12-05, not asked, decided by ivanjuras

### Fix-loop report (issues/chart/fix-loop-records/forks/fix-loop-report.md)

A's pick under semi-autopilot, 2026-12-05: 1a. `akrogon scoreboard --since <date> [--until <date>]` prints k, n and percent per measure: repair rounds per leaf merged in the window from log moves (check.review or merge into check.repair or check.fix), split by source, counting all rounds of those leaves; merge verify runs (merge scope, completed, setup 0, no compares, any command name, per run) first-run red, final red, rescued; merge attempt rows windowed by start or end when start is missing, red share (legacy ejected counted red) split by cause with unknown for causeless rows; earliest row read; no data when n is 0; rows described as retained rows. No satellite filter, no range. Blocked by the attempt-cause leaf. Proof: the command and fix-loop.py run on one frozen copy of the framework ledgers; the implementation report traces each difference. Reason: one generic reader replaces the consumer script (lock). Rejected: 1b copy the query (framework-specific). Dissent: D no cause split; C Wilson range; B slug filter.

Correction (A, 2026-12-05, after the focused check by B C19–C23, C, D F5): repair rounds print as rounds, leaves and the per-leaf ratio, split by source, plus the share of merged leaves with no round; percentages only for the binary verify and attempt measures. A slug merged more than once counts only moves after its previous `to: merged` row. Verify runs are windowed by start; a run whose commands are all reused is excluded; reused or blocked commands add nothing inside a run. The attempt denominator is every row of every outcome in the window. The earliest row read is printed per ledger. Dates use the existing `--flow` date rule: --since is the UTC day's start, --until the day's end inclusive, --until before --since refused, both validated before any state-home work. Proof: on one frozen copy of the framework ledgers, the command's 'all' lines match fix-loop.py's 'all' lines for the same end date, the verify window set to the query's 2026-11-23 start by a second run; each difference traced in the implementation report.

Correction (A, 2026-12-05, after the leaf review by B V17–V21, C, D F6–F7): each `to: merged` row in the window is one merged leaf, its rounds the moves since that slug's previous `to: merged` row. Causes print as count and share of red rows, causes with no rows omitted, `verify_error` apart from `verify_red`. The earliest row is the earliest in each ledger file, or `empty`. A run with no command that is neither reused nor blocked is excluded. Dates as suite-counts: `--since` UTC midnight inclusive, `--until` before the next UTC midnight, validated before `migrateStateHome()` (the guard in src/akrogon.ts that today skips only `timing`). Proof: copy the framework's three ledgers into a registered fixture repo under a scratch AKROGON_HOME; run fix-loop.py there with end 2026-12-03T23:59:59Z, and the verb with `--since 2026-11-04 --until 2026-12-03` (repair and attempts) and `--since 2026-11-23 --until 2026-12-03` (verify); reconcile every k and n, each difference traced to a named rule in the implementation report.

### Attempt cause (the cause field this leaf reads) (issues/chart/fix-loop-records/forks/attempt-cause.md)

A's pick under semi-autopilot, 2026-12-05: 1a. Red attempt rows carry `cause`: verify_red | gate | conflict | dirty | push_refused | push_error | land_lost; `appendAttempt`'s type refuses a red row without a cause. `run` holds the exact verify pass id on verify_red; `base_verdict` when present. Old rows have no cause and read as unknown. No free text. `keepPlace` keeps outcome red. The cause rides the one existing `appendAttempt` write. Open for the plan: whether the code-2 verify exit returns the pass id (C) or only `redRunId`'s newest-on-tree id (D); the row must hold the exact id. Out: seed 179 duplicates, `cover_run` on merged rows (C, not asked). Reason: removing over adding (type removes the forgotten-cause class). Rejected: 1b optional argument. Dissent: none.

Correction (A, 2026-12-05, after the focused check by B C5–C6, C, D F2): the open item is settled in source: `verify` returns the pass id with its code on code 1 and code 2 (src/verify.ts `verify`, `passOnce`), so `landAttempt` puts `result.id` on the row for both and `redRunId` is not used for it. The red-row type requires `run` exactly when the cause is verify_red. The attempt-row cause enum in src/attempts.ts is the one list; the state's `merge_exit.reason` maps to it in one function (red to verify_red), no second hand-kept list.

Correction (A, 2026-12-05, after the leaf review by B V1–V3, C, D F1): verify exit code 2 means the pass threw (`verifyPassCommand` starts at 2; `reportRun` returns 0 or 1), so it gets its own cause `verify_error` with `run` the pass id, which may name an unfinished row; `verify_red` is code 1 only. `run` is required for both. The call site picks the cause from what it knows (exit kind and verify code); the one enum lives in src/attempts.ts and no mapping function is added (avoids a src/state.ts ↔ src/attempts.ts import cycle, C). `merge_exit` in leaf state keeps today's values, including `redRunId` for the repair prompt. The type proof is shown once at implement with a deliberate break, run kept in the report. Open for the plan: the seam that ends a pass with code 2 in the land fixtures.

Correction (A, 2026-12-05, after the corrected-draft check by B W1, C, D F1–F2): on verify code 2 `landAttempt` uses `result.id` for both the row's `run` and `merge_exit.run`, and no longer calls `redRunId` there, so a pass that threw before writing `end` still gets its row and its exit. When `verify` returns a `baseRun` (a known-red comparison), the head finished red: the cause is `verify_red`, `run` is the head id and `base_run` holds the comparison pass id.

Not in this leaf: record-compat, suite-counts, rescue-seeds, seed decisions #188 and #189. The rescue-seeds fork's shared ISO date-or-datetime parser was withdrawn (forks/rescue-seeds.md correction after the leaf review). Off route: the framework's non-satellite slice and a ± range; deleting fix-loop.py (a framework step after this lands).

Standing design: /home/ivan/.claude/skills/chart-issues/assets/standing-design.md.

Read-only reporting at the CLI boundary; own tests on fixture ledgers with one right answer each, plus one recorded run against a frozen copy of the framework ledgers compared with the saved query run on the same copy. No outside call, no paid run.

## Leaf architecture

- Owned: a new report module, src/akrogon.ts dispatch and the `migrateStateHome()` guard above `switch (verb)` (today it skips only `timing`), src/usage.ts `VERB_OPTIONS` and `USAGE_LINES` (pinned by tests/cli-help.test.ts), docs/reference/commands.md and tests/command-reference.test.ts `contracts.scoreboard`.
- Reads `readLog`, `readVerifyRuns`, `readAttempts` through their existing schemas; the `cause` field comes from attempt-cause (blocked-by).
- Dates: `z.iso.date()` as the existing `--flow` form parses, with the bounds the brief states written in this leaf.
- Exclusions: seed 179 (duplicate attempt rows) is its own seed and stays out; `fix_rounds` is not changed (it steers routing); `namedTestFile` and `testFile` in src/test-files.ts are not changed (they serve the `requireTestChangeCitations` merge gate).
