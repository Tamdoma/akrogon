# Design: suite-waits

## Binding decisions, verbatim

### Suite sleeps (issues/chart/akrogon-speed/forks/suite-sleeps.md)

A's pick under Semi-autopilot, 2026-12-06: 1a (shorten waits, keep every test), corrected the same day after the final-shape check (B, C, D):

- Same tests, same assertions, same real processes. Only wait lengths change: values passed through env overrides the code already reads (`AKROGON_PASS_DEADLINE_MS`, `AKROGON_PANE_WAIT_MS` and the like), stand-in delay files the tests write (tests/setup-busy.test.ts `delay-build`), watch intervals the tests pass, and one new override `AKROGON_DISCOVERY_DEADLINE_MS` for the fixed `DISCOVERY_DEADLINE_MS` in src/shell.ts, read with the existing pattern (`msSchema.parse(process.env.AKROGON_..._MS) ?? <today's value>`, as in src/seat.ts and src/listen.ts), default unchanged.
- Floor: each shortened wait still admits the slowest ordinary run it must admit (for a deadline, the ordinary pass including its launch; for a delay, the steps that must happen inside it), shown by `--rerun-each=5` on every changed file and by 3 concurrent plain `bun test` copies of the full suite outside `akrogon run-check` (its `full` admission runs one at a time), measured before and after the change on the same host.
- The gain is the suite's wall time against a baseline measured on the same host before the change.

Correction 2026-12-06 (A's, after the leaf review; B, C, D):
- The load runs go through `akrogon run-check --name <label>` with labels outside `full` (only names in `full` take the one-at-a-time admission, src/run-check.ts `full: repo.config.full.includes(name)`), so they run side by side, keep logs and drop seat wiring (src/run-check.ts env construction), which is the cause of the scratch-path failure in P1 and P2 (tests/isolation.test.ts). (C,D)
- Load floor: no test fails in the 3 concurrent copies after the change that passed in the 3 concurrent copies before it, on the same host and checkout; a failure present before is named, not owned. (B,D)
- Gain: the median of three sequential full-suite runs (the first command of `checks.test`) after the change is below the median of three before; the changed-file `--rerun-each=5` part is not counted. (B,D)
- The new override uses the strict parse of src/seat.ts `msSchema` (digits only); Open for the plan: export it or define it in src/shell.ts. tests/watch-timer.test.ts `hold-observe` scales with any shortened interval. (B,C)

Correction 2026-12-06 (A's, after the corrected-draft check slots/final-review-B.md, -C.md, -D.md, adopted as the check proposed it):
- `msSchema` is defined in src/shell.ts with src/seat.ts's digits-only parse, not exported from src/seat.ts (src/seat.ts imports src/shell.ts, so an import back would be a cycle). (C)
- Benchmark window: the before and after load runs start only while no land run is live in akrogon (`akrogon status` run line empty), and the record shows the three copies overlapping (their `check_start` rows with near-zero `wait_ms` and overlapping start and end times); a window crossed by a land start is run again. (B,D)

Reason: removes waiting and keeps every covered outcome. Rejected 1b: splitting files moves the waits without removing them.

### Scope (issues/chart/akrogon-speed/forks/scope.md)

A's pick 1a: four leaves. Not in this leaf: the other three leaves' decisions.

Standing design: /home/ivan/.claude/skills/chart-issues/assets/standing-design.md. A cost criterion: less than a baseline measured on the same host, before and after recorded, never a guessed seconds cap. Criterion 3 is new behaviour with one right answer, proven as a step in the existing session-routing tests with one deliberate break. The suite-time chart's lesson (deadlines too tight flake under load) is the reason for criterion 2.

## Leaf architecture

- Owned (src/hc.ts, the deadline's one reader, keeps its behaviour):
  tests/hc-listener.test.ts, tests/setup-busy.test.ts, tests/hc-window-calls.test.ts, tests/session-routing.test.ts, tests/watch-timer.test.ts, and any other test whose fixed wait the plan finds among the slowest (akrogon verify-runs.jsonl merge `durations`), plus src/shell.ts (the discovery deadline read) and its reader src/hc.ts unchanged in behaviour.
- Open for the plan: whether skills/watch-issues/scripts/timer.ts accepts sub-second intervals; if not, watch-timer keeps its intervals and is left out with the reason in the report.
- Exclusions: no test deleted, skipped or filtered; no assertion widened; issues/config.yaml `checks.test` unchanged.
