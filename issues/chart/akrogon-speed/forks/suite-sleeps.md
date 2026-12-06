# akrogon suite sleeps

## Question

1. How does akrogon's `checks.test` stop waiting out fixed 10-45 s deadlines?
   - 1a (recommended) The slow tests pass short values through the env overrides the code already reads (`AKROGON_PASS_DEADLINE_MS`, `AKROGON_PANE_WAIT_MS` and the like), and a fixed deadline with no override gets one, following the same pattern. No test is dropped and no assertion changes; each shortened wait stays at least 10x the fake's own response time.
   - 1b Split the slow files so `--parallel=4` spreads them, keeping the waits.

### Carries

- forks/scope.md `## Taken` (K6 is a leaf). akrogon issues/config.yaml `checks.test`: `bun test --timeout=120000 --parallel=4 --max-concurrency=5 --no-isolate` plus `--rerun-each=5` on changed test files.
- suite-time chart (Closed 2026-10-26): tight deadlines flaked under load; its proof standard was 3 concurrent suites green.

## Findings

- Research: better-than-training · akrogon verify-runs.jsonl merge `durations` since 2026-12-01 (A): slowest tests 45.4 s "a hung pass is killed at its deadline with the commands it started, and retried", 24.9 s "an unreceipted due is resent once then dropped while later dues continue", 20.8 s "criterion 4: a live seat with a null status holds the due setup", 16.1, 15.2, 15.1, 13.9, 13.4 s; C names the env and file of each (tests/hc-listener.test.ts `AKROGON_PASS_DEADLINE_MS: String(WAIT_MS / 2)`, tests/setup-busy.test.ts delay 20, tests/hc-window-calls.test.ts default 15 s pane wait, tests/session-routing.test.ts 10 s discovery deadline twice, tests/watch-timer.test.ts 2-3 s intervals over several ticks) · baseline 133.1 s wall for 1639 tests on this host (A, 2026-12-06, scratch worktree at 0e4f8aa9) · it set 1a, since the suite's wall is bounded by its longest serial files.
- C: the suite ran 223 times in 16 days on akrogon, 10% of akrogon active time.

## Taken

A's pick 1a (Semi-autopilot, 2026-12-06).

Binding decisions:
- Same tests, same assertions, same real processes; only wait lengths change, through env values the code reads.
- Every shortened wait stays at least 10x the response time of the fake or shim it waits on.
- The gain is proven against a baseline measured on the same host before and after, and the changed files pass `--rerun-each=5` and 3 concurrent full suites green (suite-time's standard).

Reason: it removes waiting, keeps every covered outcome, and costs nothing at run time. Rejected 1b: it moves the waits around without removing them. No dissent.

Correction 2026-12-06 (A's, after slots/final-check-B.md, -C.md, -D.md): the mechanism and the floor are stated exactly.

Binding decisions (replace the list above):
- Same tests, same assertions, same real processes. Only wait lengths change: values passed through env overrides the code already reads (`AKROGON_PASS_DEADLINE_MS`, `AKROGON_PANE_WAIT_MS` and the like), stand-in delay files the tests write (tests/setup-busy.test.ts `delay-build`), watch intervals the tests pass, and one new override `AKROGON_DISCOVERY_DEADLINE_MS` for the fixed `DISCOVERY_DEADLINE_MS` in src/shell.ts, read with the existing pattern (`msSchema.parse(process.env.AKROGON_..._MS) ?? <today's value>`, as in src/seat.ts and src/listen.ts), default unchanged.
- Floor (replaces "10x the fake's response"): each shortened wait still admits the slowest ordinary run it must admit (for a deadline, the ordinary pass including its launch; for a delay, the steps that must happen inside it), shown by `--rerun-each=5` on every changed file and by 3 concurrent plain `bun test` copies of the full suite outside `akrogon run-check` (its `full` admission runs one at a time), measured before and after the change on the same host.
- The gain is the suite's wall time against a baseline measured on the same host before the change.

## Charting proofs

Budget: free CPU on this host; A, 2026-12-06, scratch worktree of akrogon 0e4f8aa9, bun 1.4.5, discarded after.

- P1 baseline: `bun test --timeout=120000 --parallel=4 --max-concurrency=5 --no-isolate` in the scratch worktree: 1639 tests, 133.1 s, 1 fail ("a direct bun test of the tool-entry suite behaves like a clean shell under either seat wiring", tests/isolation.test.ts, fails the same way with no change, from the scratch path). Limits: one run.
- P2 prototype, three values only: tests/hc-listener.test.ts `AKROGON_PASS_DEADLINE_MS` 45000 -> 8000, tests/setup-busy.test.ts `delay-build` 20 -> 6, tests/hc-window-calls.test.ts pane-never-shows `AKROGON_PANE_WAIT_MS` 15000 -> 3000. Each file alone: 10/10, 7/7, 4/4 pass in 8.6, 7.7, 3.3 s. Full suite: 111.6 s (-16%), same single unrelated failure. Limits: one run each, no load probe yet; session-routing and watch-timer untouched; the leaf proves the full set under the floor above.

Correction 2026-12-06 (A's, after the leaf review slots/leaf-review-B.md, -C.md, -D.md):
- The load runs go through `akrogon run-check --name <label>` with labels outside `full` (only names in `full` take the one-at-a-time admission, src/run-check.ts `full: repo.config.full.includes(name)`), so they run side by side, keep logs and drop seat wiring (src/run-check.ts env construction), which is the cause of the scratch-path failure in P1 and P2 (tests/isolation.test.ts).
- Load floor: no test fails in the 3 concurrent copies after the change that passed in the 3 concurrent copies before it, on the same host and checkout; a failure present before is named, not owned.
- Gain: the median of three sequential full-suite runs (the first command of `checks.test`, `bun test --timeout=120000 --parallel=4 --max-concurrency=5 --no-isolate`) after the change is below the median of three before; the changed-file `--rerun-each=5` part is not counted (B: green runs since 2026-12-03 ranged 102-430 s).
- The new override uses the strict parse of src/seat.ts `msSchema` (digits only); Open for the plan: export it or define it in src/shell.ts. tests/watch-timer.test.ts `hold-observe` scales with any shortened interval.

Correction 2026-12-06 (A's, after the corrected-draft check slots/final-review-B.md, -C.md, -D.md, adopted as the check proposed it):
- `msSchema` is defined in src/shell.ts with src/seat.ts's digits-only parse, not exported from src/seat.ts (src/seat.ts imports src/shell.ts, so an import back would be a cycle). (C)
- Benchmark window: the before and after load runs start only while no land run is live in akrogon (`akrogon status` run line empty), and the record shows the three copies overlapping (their `check_start` rows with near-zero `wait_ms` and overlapping start and end times); a window crossed by a land start is run again. (B,D)
