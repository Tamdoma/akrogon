# Seed decision #185

## Question

Tamdoma/akrogon#185: `## Operator decision (Ivan Juras, 2026-12-03)`

## Findings

- author ivanjuras, permission admin; lastEditedAt null; userContentEdits totalCount 0 (no body editors).
- Pull started 2026-12-05T19:14:13Z (`akrogon pull`: 22 open issues pulled). Commands: `gh api graphql -f query='query{repository(owner:"Tamdoma",name:"akrogon"){issue(number:<n>){author{login} lastEditedAt userContentEdits(first:50){totalCount nodes{editor{login} editedAt}}}}}'` and `gh api repos/Tamdoma/akrogon/collaborators/ivanjuras/permission --jq .permission`, run 2026-12-05T19:14Z by A of door t126 as caller ivanjuras (admin).
- Mirror issues/seeds/ matches the INTAKE.md copy byte for byte.

## Taken

## Operator decision (Ivan Juras, 2026-12-03)

- The summary of how the change loop is doing (first-try test failures, fix-ups per change, failed merges, for a window) is printed by one akrogon command, such as `akrogon scoreboard`, not by a script in the consumer repo. Until it exists, the framework keeps its saved query. (Operator answer "1a" in the framework chart `issues/chart/lean-scoreboard`, readers fork, 2026-12-03.)

seed decision from Tamdoma/akrogon#185, taken at import on 2026-12-05, not asked, decided by ivanjuras
