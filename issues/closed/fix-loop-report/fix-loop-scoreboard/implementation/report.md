# Implementation report: fix-loop-scoreboard

Mode: inline (config `implement: inline`), implemented by A with no workers.

Base: c775495d06a79d63fed5edfd7bf3b621fa59734 (origin/main after the implement-end refresh).
Committed head: 8667391699d5a6fb7291a1c2988ecbce85ed88ae.

## Refresh record

The implement-end refresh moved the branch: prior base 4f07e261194a4d6415a1fa4af47ea5a5321f57df,
prior head cf32cf0ef5852dfb670759c0538680887cf61daa, new base c775495d06a79d63fed5edfd7fbf3b621fa59734,
new head 8667391699d5a6fb7291a1c2988ecbce85ed88ae. Main had merged rescue-seeds, which added `--since`
to `flaky` and touched the same surfaces in src/akrogon.ts, src/usage.ts, docs/reference/commands.md and
tests/command-reference.test.ts. Conflicts resolved keeping both true sides: main's flaky entries and
validation block stand unchanged, the leaf's scoreboard entries stand beside them; the migrateStateHome
guard reads `verb !== 'timing' && verb !== 'scoreboard'` (flaky needs no skip since main validates its
flag in a pre-migration block, while scoreboard validates inside its case after the guard skip, the
shape the design names). No assertion, fixture or recorded output of main changed.

## Changed files

- `src/scoreboard.ts` (new): the read-only report. Reads `readLog`, `readVerifyRuns` and `readAttempts`
  through their existing schemas; counting rules per plan.md `## Implementation notes` 1–5.
- `src/akrogon.ts`: the `scoreboard` dispatch case validating `--since`/`--until` (missing `--since`,
  both bad-date shapes, `--until` before `--since` print the usage line on stderr and exit 1 before
  `migrateStateHome()`), and the migrateStateHome skip guard extended to `scoreboard`.
- `src/usage.ts`: `VERB_OPTIONS.scoreboard`, `SCOREBOARD_USAGE`, `USAGE_LINES.scoreboard`.
- `docs/reference/commands.md`: the scoreboard row under Inspect.
- `tests/scoreboard.test.ts`: corrected expectations, see below.
- `tests/command-reference.test.ts`: unchanged since planning beyond the rebase merge (the
  `contracts.scoreboard` line is from the planning test commit).

## Test expectation correction (first implement-issue exception)

Commit 81abf6f7, one commit, `Test-Change:` trailer citing the brief lines. Four pinned lines of the
planned exact output contradicted the brief's own wording and were arithmetically inconsistent:

1. `6 rounds across 6 leaves, 0.83 per leaf` is impossible: rounds/leaves with those counts is 1.00.
   The 0.83/0.67/0.33 triple is reproducible only as leaf shares (share of merge rows carrying at
   least one round of the source), which duplicates the `leaves with no round` line exactly and
   contradicts fix-loop.py's `(rev+mrg)/n` shape the design says the print follows. Corrected to
   1.00/0.50/0.50 (rounds divided by merged rows, the per-leaf ratio fix-loop.py prints).
2. The pinned split 4 review / 2 merge requires the fixture's `merge -> check.fix` row counted as
   review-sourced, against the brief's "moves from `check.review` or `merge` into `check.repair` or
   `check.fix`" split by source: the round's source is its move's `from` phase. (The routing table
   never moves merge into check.fix in the real lifecycle; the fixture row is synthetic and counts
   merge-sourced either way.) Corrected to 3 review / 3 merge.
3. `merge verify first-run red: 2 of 6` counts only unrescued red runs, which equals final red
   exactly and makes the two measures identical and redundant. The brief's "first-run red (any
   counted command red or holding `rerun`)" counts the rescued run too (its verify command holds a
   rerun), and D4 states rescued is first-run red and not final red, placing rescued inside
   first-run red, as fix-loop.py's independent booleans do. Corrected to 3 of 6 (50.0%).

The fixture rows and structure are unchanged; the criterion's named cases all still discriminate.

## Proof results

Criterion 1 (fixture ledgers print exactly the expected output) — `tests/scoreboard.test.ts`,
proof form 4 as planned. The planning red run (log `check-criteria-red-1796507141768-3239550.log`)
showed the file red for the missing verb while the kept tests stayed green, so no deliberate break
is needed under the implement-issue rule. Green runs:

- `check scoreboard-tests: 0 implementation/check-scoreboard-tests-1796509054106-151443.log` —
  15 pass 0 fail across scoreboard, command-reference and cli-help tests, run on the pre-refresh
  implementation commit cf32cf0e.
- `check scoreboard-rebased: 0 implementation/check-scoreboard-rebased-1796509294729-176087.log` —
  28 pass 0 fail across scoreboard, command-reference, cli-help and flaky tests on the rebased head
  86673916 (command `bun test --timeout=120000 ./tests/scoreboard.test.ts ./tests/command-reference.test.ts
  ./tests/cli-help.test.ts ./tests/flaky.test.ts`; flaky included because the rebase merged its
  main-side changes into the same files). Seconds.

Criterion 3 (refusals and docs listing) — same two runs: the refusal test in
`tests/scoreboard.test.ts` (exit 1, empty stdout, exact usage line, unchanged state-home listing)
and the cli-help/command-reference tests are green in both logs above.

Criterion 2 (frozen-copy reconciliation) — recorded runs. Setup: the framework's three ledgers
copied 2026-12-05 ~23:02 UTC into a fixture-shaped repo (git init, `issues/config.yaml`,
registered as `reconrepo`) under a scratch AKROGON_HOME, with fix-loop.py copied beside them.
Commands (each through `akrogon run-check`, wall time seconds each):

- `python3 issues/chart/lean-scoreboard/baseline/fix-loop.py 2026-12-03T23:59:59Z` in the copy —
  `check fixloop-query: 0 implementation/check-fixloop-query-1796509130403-161107.log`.
- `akrogon scoreboard --since 2026-11-04 --until 2026-12-03` — first run
  `check scoreboard-nov04: 0 implementation/check-scoreboard-nov04-1796509141010-161758.log` on
  cf32cf0e, rerun `check scoreboard-nov04-r2: 0 implementation/check-scoreboard-nov04-r2-1796509315962-179603.log`
  on the rebased head 86673916 (rerun trigger: the rebase changed src/verify.ts, a reader input).
- `akrogon scoreboard --since 2026-11-23 --until 2026-12-03` — first run
  `check scoreboard-nov23: 0 implementation/check-scoreboard-nov23-1796509154804-162788.log`, rerun
  `check scoreboard-nov23-r2: 0 implementation/check-scoreboard-nov23-r2-1796509318735-179897.log`.
  Both reruns produced byte-identical measure lines to the first runs.

Reconciliation, verb 'all' lines against fix-loop.py 'all' lines:

| measure | fix-loop.py k/n | verb k/n | traced difference |
| --- | --- | --- | --- |
| repair rounds total | 749 across n=490 (1.53/leaf) | 749 rounds across 490 leaves (1.53) | none |
| from review | rev/n = 1.07 (522) | 522 rounds (1.07) | none |
| from merge | mrg/n = 0.46 (227) | 227 rounds (0.46) | none |
| leaves with none | k=102, n=490 | 102 of 490 | none |
| verify first-run red | k=117, n=240 | 117 of 240 (under --since 2026-11-23) | none |
| verify final red | k=63, n=240 | 63 of 240 | none |
| verify rescued | k=54, n=240 | 54 of 240 | none |
| attempts red | k=232, n=722 | 232 of 722 | none |

Named rules the equality rests on, verified on the copy:

1. Window seams: fix-loop.py windows attempts by `end - 30 days` (2026-11-03T23:59:59Z, half a second
   earlier than the verb's --since 2026-11-04 midnight) and ends inclusively at 2026-12-03T23:59:59Z
   (half a second earlier than the verb's before-midnight upper bound). The copy holds no attempt row
   in either seam (checked: zero rows with start in [2026-11-03T23:59:59, 2026-11-04T00:00:00) and no
   verify row in the upper seam), so both windowing rules yield identical sets.
2. fix-loop.py counts rounds per unique slug over the slug's whole history; the verb counts per merge
   row since the previous `to: merged` row (D1). In the copy all 490 in-window merged rows are unique
   slugs and the two countings agree exactly (computed: review 522, merge 227 both ways), because no
   slug merges twice in the window and no rounds sit outside their merge row's interval.
3. Verify measures match under `--since 2026-11-23` because that is the query's hardcoded verify
   window start (the design's stated reason for the second run). Under `--since 2026-11-04` the verb
   counts n=902, which is correct for its wider window and needs no match: the criterion fixes the
   verify comparison on the second run.
4. Causes: every red row in the copy predates the attempt-cause rows (0 of 232 carries `cause`), so
   the cause split prints `unknown` 232 of 232 (100.0%); fix-loop.py prints no cause split at all.
   Rows are the retained rows the copy holds.
5. Presentation-only difference, no k/n: percent rounding of 63/240 (26.25%) prints 26.2% in
   fix-loop.py (Python round-half-even) and 26.3% in the verb (toFixed round-half-up). k and n are
   identical; the verb pins one decimal per D3.
6. The non-satellite group is not reconciled (the criterion fixes the 'all' group): the copy holds
   no leaf state files, so the query's satellite scan finds nothing and its two groups are identical.

Verify receipt: `akrogon verify` on the committed head 86673916 — setup, format, typecheck and test
all exit 0, `verify leaf 8667391699d5a6fb7291a1c2988ecbce85ed88ae: green` (logs
`check-setup-1796509324216-180437.log`, `check-format-1796509328164-180437.log`,
`check-typecheck-1796509331767-180437.log`, `check-test-1796509462266-180437.log`). Wall time of the
verify command: about 2.3 minutes end to end (test stage about 130 s).

## Known limitations and unverified criteria

- The open-ended window form (`--since` without `--until`) prints `window: <since> .. open`; no test
  pins it (D5). Exercised manually: not part of any criterion.
- Attempt rows without `start` are windowed and timestamped by `end`; the frozen copy holds none
  (checked), so that path is proven only by the fixture test (`a-nostart`).
- No criterion is unverified: criteria 1 and 3 green in the two test runs, criterion 2 reconciled
  line by line above.
