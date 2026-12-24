# Design: status-local-lines

## Binding decisions, verbatim

From issues/chart/status-current-repo/forks/signposts.md `## Taken` (A's picks, full autopilot, 2026-12-19):

- 1a. Every line about another repo's work goes: its `waiting steps:` line and its run-line block, in plain status and `--charts`. Machine lines (`Listener:`, `deploy failed:`) stay. Reason: matches the operator's words, not only the screenshot. Rejected 1b (only the `waiting steps:` lines go; other repos still show whenever a run waits).
- 2a. The all-repo view stays outside a registered repo, and in `--json`, as today. No new flag. Reason: the wider view already exists; removing over adding. Rejected 2b (an `--all` flag for a view that already exists).
- 3a. Priorities: (1) the operator's words as stated; (2) the fewest moving parts that remove the cause (one selection of boards and runs by the current repo); (3) each consumer keeps the facts it needs, and the intended loss of other repos' lines inside a repo is documented. Rejected 3b (would keep the removed lines).
- 4a. Every record this chart writes to the public akrogon repo names no other registered repo, chart, file or report identity (counts only); `--json` output, `--reports` owner lookup, `status <slug>` and readiness reads stay as they are. Here: fixtures, tests, commit messages and the report use neutral fixture names only.

From issues/chart/status-current-repo/forks/selection.md `## Taken` (A's picks, full autopilot, 2026-12-19):

- Q1 O1. One predicate, `current === null || name === current.name`, applied to the registered entries before scanning (every selected entry is scanned, so "not selected" and "failed" stay distinct) and to the text run list before the "any run waits" test. `lineRuns`, `lineText`, `currentRepo` and the `--json` branch are unchanged. Reason: one rule, applied where the choice is made; foreign charts are never read from inside a repo. Rejected O2 (keep every board and hide foreign rows after lookup: still reads foreign charts, so a foreign read error can break local status, and a foreign wait still prints a stray run-line header or local holders) and O3 (make `lineRuns` cwd-aware: the scheduler's same-repo reads would depend on the caller's folder).
- Q2 O1. Steps added to kept tests in tests/status.test.ts and tests/status-json.test.ts, under the keep rule: inside and outside calls on two registered fixture repos (waiting lines and pause), the run-line test's multi-repo assertions moved to an outside call plus inside calls (foreign-only wait prints no run line in plain or `--charts`; with local waiters only local runs show), the invalid-readiness case gains a local live waiting step, a foreign unreadable chart leaves local status green, and `--json` from inside still shows a foreign-only wait. Rejected O2 (a new test file duplicating fixture setup).
- Q3 O1. Correct docs/reference/commands.md, docs/guide/02-set-up-a-repo.md, docs/guide/09-lifecycle.md and docs/reference/checks.md to the new scope and say that the all-repo text view is plain status outside a registered repo; no skill text changes.
- Binding avoidance mechanisms: select by name before scanning, never by scan success; filter runs before the wait test; `--json` keeps `current = null`; readiness and `--reports` owner lookup keep reading every repo.

From issues/chart/status-current-repo/forks/split.md `## Taken`: one leaf, standalone issue `status-scope`, leaf `status-local-lines` (slug corrected 2026-12-19 at leaf review, slots/merged/leaf-review-1.md F3).

This replaces issues/chart/deferred-triggers/forks/deferral-carrier.md `## Taken`, correction 2026-12-12 "Item 3 scope" ("plain `akrogon status` names waiting charts for every registered repo"), an earlier autopilot pick, by the operator's words of 2026-12-19. Its other clauses (waiting steps print only in plain status, not in `--charts` or `--json`; prune retention) stand.

Installed path: /home/ivan/.claude/skills/chart-issues/assets/standing-design.md. Here: criteria 1 to 4 take steps added to kept tests (tests/status.test.ts `plain status names charts with waiting steps in both layouts`, `status shows the run line only while a listed run waits`, `invalid readiness.yaml reports its path in overview and detail`; tests/status-json.test.ts for the `--json` run text), each with a keep reason in plan.md and the `Test-Change:` trailer; the existing helpers (`register`, `seedRunRecord`, `cli` with its cwd argument, `pause` via the CLI) reach every case, so no new machinery and no new test file. New behaviour shows red before (the base prints the foreign lines from inside) or one deliberate break. Criterion 4's `Listener:`, `deploy failed:`, `--reports` and `status <slug>` clauses are caught by kept tests (tests/hc-status.test.ts, tests/release-deploy.test.ts, tests/status.test.ts `--reports` and detail cases) that the change must leave green; add nothing for them. Criterion 5 is prose the reviewing seat reads; its link clause is caught by the kept docs-links test (tests/docs-links.test.ts). No hand-copied lists of repo names; fixture names only.

## Leaf architecture

Owned surfaces: `src/status.ts` (`statusCommand` only), `tests/status.test.ts`, `tests/status-json.test.ts`, `docs/reference/commands.md`, `docs/guide/02-set-up-a-repo.md`, `docs/guide/09-lifecycle.md`, `docs/reference/checks.md`. Nothing under `issues/`.

Exclusions with owners: `src/admission.ts` (`lineRuns`, scheduler reads), `src/config.ts` (`currentRepo`), `src/waiting.ts` (`waitingCharts`), `src/readiness.ts`, `reportsCommand`, the `status <slug>` branch, the `--json` branch, skills text (skills/chart-issues/assets/shapes.md "Plain `akrogon status` names each chart holding a waiting step" and skills/prune-issues/SKILL.md stay true as written). No new flag.

State the change alters and its consumers:

- Which repos `statusCommand` scans and prints. Today `boards` holds every registered repo with `scan: null` for unselected ones, and the board loop calls `waitingCharts(root)` for each. After: only selected repos (all outside, the current one inside) reach the loop. Consumers: people reading plain and `--charts` text; skills/chart-issues/scripts/door-open.ts prints `akrogon status` from the door's registered root for the door to judge (own repo only); the watcher reads skills/watch-issues/scripts/observe.ts, not this text. Open for the plan: represent a selected board as the scan itself (each `Scan` carries its repo name and root, failed ones included) or as a name/path/scan tuple with a non-null scan; either keeps a failed local scan's root, waiting lookup, unreadable line and exit 1.
- Which runs the text run line shows. Today `lineRuns()` from every repo, shown when any waits. After: the same list filtered by the predicate, then the wait test, then `lineText`. The `--json` branch keeps its own unfiltered `lineRuns()` call and `run` text.
- `current` resolution is unchanged (`currentRepo`, Git common-directory match): a subfolder or linked worktree of a registered checkout is inside it; a matching checkout without issues/config.yaml is skipped (null when no other match, so every repo shows); a present but malformed matching config or several matches throw as today.

`--charts` prints no `waiting steps:` line, today and after (deferral-carrier's plain-only clause stands); in `--charts` the change scopes the chart table, already local, and the run line.

Literal interfaces: the run-line header `run line (one queue per repo)` and the `  waiting steps: <names>` line keep their text. Docs wording is the plan's.
