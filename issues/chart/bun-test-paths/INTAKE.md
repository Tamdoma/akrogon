# Intake: bun-test-paths

Split at the map from chart ownerless-reports (Tamdoma/tamdoma-framework `issues/chart/ownerless-reports/`) on 2026-12-01 by A under full autopilot: the report needs an akrogon leaf. Copied verbatim from that chart's INTAKE.md.

## Source: Tamdoma/tamdoma-framework#723

# bun test commands written with a bare path (no ./ prefix) run no tests: bun reads the path as a name filter

Source: Tamdoma/tamdoma-framework#723
URL: https://github.com/Tamdoma/tamdoma-framework/issues/723

Origin repo: Tamdoma/tamdoma-framework
Lesson history: learnings/history/2026-09-13-bun-test-path-needs-dot-slash.md

Unverified intake.

## Observation

A lifecycle worker brief told the worker to run `bun test .claude/hooks/tests/blueprint-phase-split.test.ts`. The path has no `./` prefix, so bun treated it as a test-name filter, found no test and exited 1. The same file run as `bun test ./.claude/hooks/tests/blueprint-phase-split.test.ts` passed 8 tests.

This is the second recorded case. In the first, on 2026-09-13, `bun test .claude/hooks/tests/validate-handoff-schema.test.ts` matched nothing and the run exited green, so it passed with no test run.

## Location

`bun test` commands written into lifecycle briefs, plans and proof commands. This case was the leaf `mockup-content-closes`, worker brief-3, on 2026-11-19. The lesson is `learnings/LESSONS.md:61`.

## Reproduction

Run `bun test .claude/hooks/tests/blueprint-phase-split.test.ts` from the repo root. No test runs: this case exited 1, and the earlier case exited 0. Running the same path with a `./` prefix runs the file. It happens every time.

Logs: `issues/open/mockup-content-evidence/mockup-content-closes/implementation/check-u3-blueprint-split-1795064328687-3882997.log` (bare path, exit 1) and `check-u3-blueprint-split-1795064335230-3884155.log` (`./` prefix, 8 pass).

## Expected behavior

A `bun test` command that names a test file runs that file.

## Urgency

When the bare-path run exits 1, it fails loudly and costs one rerun. When it exits 0, the check passes with no test run, so a proof can look green without proving anything. The workaround is to prefix the path with `./`.

## Suspected cause

The cause is how bun reads arguments: a `bun test` argument that does not start with `./` or `/` is matched against test names, not used as a file path. Authors writing commands into briefs and plans use repo-relative paths without `./`, and nothing checks those commands for the bare-path pattern. A fixed pattern check could detect it.

View: agent.

Files read: `learnings/LESSONS.md:61` and `learnings/history/2026-09-13-bun-test-path-needs-dot-slash.md`.

Not inspected: whether the current bun version exits 0 or 1 for a filter with no match in every setup. The two cases differ (0 in September, 1 now).

Related reports: none found. Searched Tamdoma/tamdoma-framework, all states, for "bun test prefix" (limit 8) and "dot-slash name filter" (limit 6), plus the filing account's reports from the last two days (limit 30).

## Agent findings

See forks/bun-test-paths.md `## Findings` (three bun 1.4.5 runs, 2026-12-01).
