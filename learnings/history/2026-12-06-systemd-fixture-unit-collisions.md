# Concurrent systemd fixture unit collisions

## Case

2026-12-06, suite-waits check.repair, head
`3c72f2730e98de8638ad66af45f8856cb42b4fed`, compared baseline
`96d7175c3100ff248cac2b3894751f22250f081e`. Criterion 2 requires three concurrent
full-suite copies without a test failing after that passed in all before copies.
The original after-set and its unchanged-command retry both fail this comparison.

## Evidence

Run command: `akrogon run-check --name swr-acon-<1|2|3> -- bun test --timeout=120000 --parallel=4 --max-concurrency=5 --no-isolate`.
The three copies started at 19:35:13.020/.023/.025Z and overlapped until
19:37:25.808Z. No akrogon land started during the window. Their respective outcomes
by copy number were 1641/1, 1640/2 and 1642/0 pass/fail.

Logs under `issues/open/suite-wait-cuts/suite-waits/implementation/`, read with
`akrogon log`:

- `check-swr-acon-1-1796585845808-2937659.log`: `tk-s1.scope` already loaded.
- `check-swr-acon-2-1796585846544-2937657.log`: `tk-s1.scope` and `tk-active.scope` already loaded.
- `check-swr-acon-3-1796585845989-2937656.log`: both affected tests pass.

`tests/tool-kill.test.ts:161-182` passes fixed unit names to `systemd-run --user
--scope --unit=...`. Lines 219-222 and 254-257 use `tk-s1.scope` through
`tk-s4.scope`; lines 423-435 use `tk-active.scope` and `tk-bare.scope`.
`testSlice` and `src/scope.ts:8-11` derive distinct slices from each fixture home,
but all copies use the same user manager. The test file is unchanged between the
compared base and head. No new base execution was performed in this repair pass.

## Learning

A slice controls placement, not the user manager's unit-name namespace. Fixed
scope names remain shared across suite processes even when their fixture folders
and slices differ. Review resource identity at the external manager boundary when
running concurrent copies. This mechanism is not stopped by the wait-only leaf.

The finding holds criterion 2 red. The leaf's locked design permits only wait
length changes, so changing this unrelated fixture identity is outside its scope.
This lesson is checkable: the reachable fixed `--unit` inputs can be detected.

Report: https://github.com/Tamdoma/akrogon/issues/196 (unverified intake, 2026-12-06).
