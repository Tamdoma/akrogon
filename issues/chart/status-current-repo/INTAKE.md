# Intake: status-current-repo

## Scope

Plain `akrogon status`, run inside a registered repo, shows only that repo's leaves, waiting steps and pauses, not every registered repo's. One chart, destination akrogon.

## Provenance

- Operator: door message 2026-12-19T19:14Z (door t65r)

## Source: operator door message 2026-12-19T19:14Z

[Image #1] <- When I run Akrogon status, I only want to see what's happening inside of the current repo, not all the repos. manual route, gpt 6.3 astra high in pi harness as slot b consultant. Full autopilot mode.

Image #1, described by the door (a terminal screenshot; names of other registered repos left out, counts only): `akrogon status` run in the akrogon checkout prints `Listener: live`, then `akrogon` with `no open leaves`, then three other registered repos, each with one `waiting steps: <chart>` line.

## Agent findings

Trace at origin/main 3e553a1a (read 2026-12-19):

- `src/status.ts:853-860` `statusCommand`: `current` is the registered repo holding the cwd (`src/config.ts:361` `currentRepo`, matched by Git common directory), null outside one or under `--json`. Only the current repo gets a `scan`; others get `scan: null`. So the leaf table is already local.
- `src/status.ts:966-970`: the board loop walks every registered repo and calls `waitingCharts(root)` (`src/waiting.ts:115`) for each, scanned or not, and prints the repo header plus `waiting steps: ...` for any repo with a live bullet. This is the line the operator does not want from inside a repo.
- `src/status.ts:991-994`: the run line prints `lineRuns()` (`src/admission.ts:183`), runs from every repo, grouped per repo.
- `--charts` (`src/status.ts:969-976`) and `--reports` (`src/status.ts:547-548`) already print only the current repo from inside one. `--json` covers every repo from any folder.
- The all-repo waiting line was A's autopilot pick, not operator words: issues/chart/deferred-triggers/forks/deferral-carrier.md `## Taken`, correction 2026-12-12 "Item 3 scope", landed in ed774267. The operator's note of 2026-12-19 replaces it.
- Text stating the all-repo behaviour: docs/reference/commands.md:44 (status row), docs/guide/02-set-up-a-repo.md:112, docs/guide/09-lifecycle.md:178. Tests: tests/status.test.ts:1180 (waiting lines, run from `/`, so outside a repo) and :1139 (run line, a second repo `other` from inside the fixture repo).
