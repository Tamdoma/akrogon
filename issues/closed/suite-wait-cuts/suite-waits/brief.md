# Brief: suite-waits

## What

The slowest akrogon tests wait out fixed deadlines and delays: tests/hc-listener.test.ts (hung pass, `AKROGON_PASS_DEADLINE_MS` set to half of WAIT_MS, 45 s), tests/setup-busy.test.ts (`delay-build` 20 s), tests/hc-window-calls.test.ts (pane never shows, default 15 s `AKROGON_PANE_WAIT_MS`), tests/session-routing.test.ts (the fixed 10 s `DISCOVERY_DEADLINE_MS` of src/shell.ts, twice) and tests/watch-timer.test.ts (2-3 s watch intervals over several ticks). Shorten those waits through env values and test inputs, adding one override `AKROGON_DISCOVERY_DEADLINE_MS` (default unchanged), so the full `checks.test` suite runs faster with the same tests, assertions and real processes.

## Why

`checks.test` ran 223 times in akrogon between 2026-11-20 and 2026-12-06; its full-suite command took about 133 s in one run on this host (issues/chart/akrogon-speed/forks/suite-sleeps.md, P1), and green runs since 2026-12-03 ranged 102-430 s. Every implement, fix and repair pass waits on it. A prototype changing three of these values cut one run to 111.6 s (P2).

## Done-criteria

1. The median of three sequential runs of the full-suite command (`bun test --timeout=120000 --parallel=4 --max-concurrency=5 --no-isolate`, the first part of `checks.test`), each through `akrogon run-check` with a label outside `full`, is lower after the change than the median of three before it, on the same host and checkout, with the same test count and no new failure; all six runs are recorded in the implementation report.
2. Every changed test file passes `--rerun-each=5`, and no test fails in 3 concurrent copies of the full-suite command after the change (each through `akrogon run-check` with its own label outside `full`) that passed in 3 concurrent copies before it, each set started while no akrogon land run is live and shown overlapping in its records; both measurements are recorded, and a failure already present before is named, not owned.
3. With `AKROGON_DISCOVERY_DEADLINE_MS` unset, terminal discovery keeps its 10 s deadline; with it set, discovery refuses at the set value.
