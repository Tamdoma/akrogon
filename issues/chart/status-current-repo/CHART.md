# Chart: status-current-repo

## Destination

Inside a registered repo, plain `akrogon status` shows only that repo's board, `waiting steps:` line and run-line block, and `akrogon status --charts` shows only its chart table and run-line block; a run line appears there only while a run of that repo waits. `Listener:` and `deploy failed:` lines stay. Outside a registered repo both views cover every registered repo, and `--json` covers every repo from any folder, as today.

Route: lifecycle
Checked: 2026-12-19T19:15Z akrogon@3e553a1a

## Forks taken

- [signposts](forks/signposts.md): A's picks 1a 2a 3a 4a
- [selection](forks/selection.md): Q1 O1, Q2 O1, Q3 O1
- [split](forks/split.md): O1, one leaf

## Open forks

- none

## Fog

- none

## Off route

- `akrogon status --json`: stays global from any folder (signpost 4a, machine consumers).
- `akrogon status --reports`: seed list already local; owner lookup stays cross-repo so no report is imported twice (signpost 4a).
- `akrogon status <slug>` and readiness reads: unchanged (signpost 4a).
- An `--all` flag: not added; the all-repo view is plain status outside a registered repo (signpost 2a).

## Waiting steps

- none

## Done steps

- none

## Mode record

- mode 2026-12-19T19:15:47Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/2cf5b202-a4ac-4df5-8f93-4211dff4c032.jsonl: on full autopilot; handed status-current-repo; consultants B door-created (pi, openai/gpt-6.3-astra, high)

## Autopilot

- switch-on: INTAKE.md `## Source: operator door message 2026-12-19T19:14Z` ("manual route" read as the lifecycle route: the door does not build the leaf)
- consultant: B door-created, pi openai/gpt-6.3-astra high: t6ym (signposts research, map, map rebuttal), restarted fresh as t6yn for leaf review 1; no loss
- signposts: A, original in issues/chart/status-current-repo/forks/signposts.md
- route: lifecycle
- handed off: status-scope/status-local-lines
- pick against recommendation: none
- recorded only: `akrogon flaky` listed 85 entries at Open, none outside or inside the handed list charted
- closed: none
- friction: none
- usage: chart status-current-repo - operator wait 14.7 min, operator turns 1; A=43982 (subagents 0), B=12045 (subagents unmeasured) output (USAGE.md, at handoff)

## Handoff review

A, full autopilot, 2026-12-19: tree issues/open/status-scope/ISSUE.md + status-local-lines/{brief.md, design.md, readiness.yaml, state.yaml}; registered repo akrogon; scope as Destination; choices: signposts 1a 2a 3a 4a, selection Q1-Q3 O1, split O1 (all A's); grants none; seats default (no model-sensitive work); route lifecycle (direct refused: autopilot); waiting steps none, drops none; live runs none; key parts: the kept status tests and their helpers, reached by the `status-scope` proof in forks/selection.md `## Charting proofs`; skill text unchanged; reports closed none. Leaf review 1: three findings (F1-F3), all fixed (slots/merged/leaf-review-1.md). Presence `[]`, collision none, preflight exit 0, destination pull 0 open issues (no seed to compare), `akrogon status` exit 0 listing status-local-lines in plan.synthesis.

## Left open

- none

Handed off 2026-12-19
