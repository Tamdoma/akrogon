# Fix-loop report (#185)

## Question

1. What does the one command print, over which rows, and how is it proven to replace the framework's saved query?

### Carries

- seed-decision-185.md `## Taken` (lock).
- attempt-cause.md (cause split).

## Findings

- Repair rounds from log moves (`check.review` or `merge` into `check.repair` or `check.fix`), never `fix_rounds`, which also steers routing (A,B,C,D). Count all entries of leaves merged in the window, including earlier ones (D).
- Verify: merge-scope completed runs, setup 0, no `compares`; per run, not per command (B,D); the saved query's literal `verify` selector yields zero rows on akrogon (D).
- Attempts: window by `start ?? end` (one akrogon row lacks `start`) (C); legacy `ejected` counted red (B); rows vs unique attempt ids stated (B,D); prune keeps rows by surviving holder, so an old window is "retained rows" (D).
- "non-satellite": 145 of 209 framework satellite leaves lack "satellite" in the slug, so a slug filter cannot reproduce it (C); an owner-path filter fails for pruned leaves (B,C,D).
- The saved query rerun today on the same closed window gives n=490, 240, 722, not fix-loop.md's 487, 235, 718: compare against the query on the same ledger copy (B,D).
- Normal-approximation range breaks at k=0 or small n; Wilson if a range is printed (C).

## Taken
A's pick under semi-autopilot, 2026-12-05: 1a. `akrogon scoreboard --since <date> [--until <date>]` prints k, n and percent per measure: repair rounds per leaf merged in the window from log moves (check.review or merge into check.repair or check.fix), split by source, counting all rounds of those leaves; merge verify runs (merge scope, completed, setup 0, no compares, any command name, per run) first-run red, final red, rescued; merge attempt rows windowed by start or end when start is missing, red share (legacy ejected counted red) split by cause with unknown for causeless rows; earliest row read; no data when n is 0; rows described as retained rows. No satellite filter, no range. Blocked by the attempt-cause leaf. Proof: the command and fix-loop.py run on one frozen copy of the framework ledgers; the implementation report traces each difference. Reason: one generic reader replaces the consumer script (lock). Rejected: 1b copy the query (framework-specific). Dissent: D no cause split; C Wilson range; B slug filter.

Correction (A, 2026-12-05, after the focused check by B C19–C23, C, D F5): repair rounds print as rounds, leaves and the per-leaf ratio, split by source, plus the share of merged leaves with no round; percentages only for the binary verify and attempt measures. A slug merged more than once counts only moves after its previous `to: merged` row. Verify runs are windowed by start; a run whose commands are all reused is excluded; reused or blocked commands add nothing inside a run. The attempt denominator is every row of every outcome in the window. The earliest row read is printed per ledger. Dates use the existing `--flow` date rule: --since is the UTC day's start, --until the day's end inclusive, --until before --since refused, both validated before any state-home work. Proof: on one frozen copy of the framework ledgers, the command's 'all' lines match fix-loop.py's 'all' lines for the same end date, the verify window set to the query's 2026-11-23 start by a second run; each difference traced in the implementation report.

Correction (A, 2026-12-05, after the leaf review by B V17–V21, C, D F6–F7): each `to: merged` row in the window is one merged leaf, its rounds the moves since that slug's previous `to: merged` row. Causes print as count and share of red rows, causes with no rows omitted, `verify_error` apart from `verify_red`. The earliest row is the earliest in each ledger file, or `empty`. A run with no command that is neither reused nor blocked is excluded. Dates as suite-counts: `--since` UTC midnight inclusive, `--until` before the next UTC midnight, validated before `migrateStateHome()` (the guard in src/akrogon.ts that today skips only `timing`). Proof: copy the framework's three ledgers into a registered fixture repo under a scratch AKROGON_HOME; run fix-loop.py there with end 2026-12-03T23:59:59Z, and the verb with `--since 2026-11-04 --until 2026-12-03` (repair and attempts) and `--since 2026-11-23 --until 2026-12-03` (verify); reconcile every k and n, each difference traced to a named rule in the implementation report.
