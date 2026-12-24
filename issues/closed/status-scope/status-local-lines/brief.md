# Brief: status-local-lines

## What

Inside a registered repo, plain `akrogon status` and `akrogon status --charts` show only that repo's work. In `src/status.ts` `statusCommand`, the registered repos are selected by the current repo (`current === null || name === current.name`) before scanning, so the board loop reads and prints waiting steps only for selected repos, and the text run list is filtered the same way before the "any run waits" test. Outside a registered repo, and in `--json` from any folder, every registered repo shows as today. The command reference and guides state the new scope and where the all-repo text view stays.

## Why

The operator, 2026-12-19: "When I run Akrogon status, I only want to see what's happening inside of the current repo, not all the repos." Today, inside a repo, the leaf table is already local, but every other registered repo with a live waiting step prints its header and `waiting steps:` line, and the run line lists every repo's runs whenever any run waits.

## Done-criteria

1. Inside a registered repo (its root or a subfolder), with a second registered repo that is paused and holds a live waiting step, plain `akrogon status` prints the current repo's header, its pause mark if paused and its `waiting steps:` line, and no header, pause mark or waiting line of the second repo. Run inside the second repo, it prints the inverse. Run outside any registered repo, both repos' headers and waiting lines print as today.
2. Inside a registered repo, plain status and `--charts` print a run line only while a run of the current repo waits, and it lists only the current repo's runs (holders, ended records and waiters in today's order). A wait in another repo alone prints no run line inside the current repo. Outside a registered repo, the run line lists every repo's runs as today.
3. Inside a registered repo, a second registered repo whose chart record cannot be read leaves plain status's output and exit code unchanged. When the current repo's own scan fails (an invalid readiness.yaml), its `waiting steps:` line still prints beside its unreadable line and the exit code stays 1.
4. `akrogon status --json` run inside a registered repo still covers every registered repo, including a wait in another repo in its run text. Inside a repo, the `Listener:` and `deploy failed:` lines still print, and `--reports` and `status <slug>` output is unchanged.
5. docs/reference/commands.md (status row), docs/guide/02-set-up-a-repo.md, docs/guide/09-lifecycle.md and docs/reference/checks.md state that inside a registered repo plain status shows only that repo's board, `waiting steps:` line and run-line block, that `--charts` shows only that repo's chart table and run-line block (it prints no waiting line, as today), and that plain status outside a registered repo covers every registered repo. Every link in those docs resolves.
