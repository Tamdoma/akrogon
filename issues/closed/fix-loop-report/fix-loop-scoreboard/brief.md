# Brief: fix-loop-scoreboard

## What

A new verb `akrogon scoreboard --since <YYYY-MM-DD> [--until <YYYY-MM-DD>]`, read-only, run in a registered repo; rows are kept from the `--since` UTC midnight to before the UTC midnight after `--until`, `--until` before `--since` is refused, and both are validated before `migrateStateHome()`. It prints: repair rounds, where each `to: merged` row in the window is one merged leaf whose rounds are its moves from `check.review` or `merge` into `check.repair` or `check.fix` since that slug's previous `to: merged` row, as rounds, leaves and the per-leaf ratio, split by source, plus the share of those leaves with no round; merge verify runs from `issues/verify-runs.jsonl` (merge scope, completed, setup 0, no `compares`, at least one command neither reused nor blocked, any command name, windowed by start), per run, first-run red (any counted command red or holding `rerun`), final red and rescued, each with k, n and percent; merge attempt rows windowed by `start`, else `end`, every outcome in the denominator, red share (legacy `ejected` counted red), and per `cause` the count and share of red rows with `unknown` for rows without one, causes with no rows omitted; the earliest row in each ledger file, or `empty`; `no data` when n is 0; and that attempt rows are retained rows. It uses no `fix_rounds` and no consumer-specific filter.

## Why

Tamdoma/akrogon#185 and its operator decision: the framework keeps a saved query (fix-loop.py) as a second reader of akrogon's record formats; one akrogon command should print these rates. The cause split answers #186's stated need and reads the field attempt-cause adds.

## Done-criteria

1. On fixture ledgers covering a B-repaired leaf (`fix_rounds` 0), an A-fixed leaf, a slug merged twice in the window, a rescued run, a base run, an all-reused run, an attempt row without `start`, and causeless and caused red rows including `verify_error`, `akrogon scoreboard --since --until` prints exactly the expected rounds, ratios, k, n and causes (own test).
2. With the framework's three ledgers (/home/ivan/Work/infra/tamdoma/framework/issues/log.jsonl, verify-runs.jsonl, merge-attempts.jsonl) copied into a registered fixture repo under a scratch AKROGON_HOME, fix-loop.py (framework issues/chart/lean-scoreboard/baseline/fix-loop.py) run there with end 2026-12-03T23:59:59Z and the verb run with `--since 2026-11-04 --until 2026-12-03` and with `--since 2026-11-23 --until 2026-12-03` give k and n that the implementation report reconciles line by line for the "all" group, each difference traced to a named rule (recorded run).
3. A bad date, a missing `--since` and `--until` before `--since` are refused with the usage line and leave the state home untouched (own test); `akrogon --help` and docs/reference/commands.md list the verb under the existing pinned help and command-reference tests.
