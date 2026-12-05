# Seed decision #188

## Question

Tamdoma/akrogon#188: `## Operator decision (Ivan Juras, 2026-12-04)`

## Findings

- author ivanjuras, permission admin; lastEditedAt null; userContentEdits totalCount 0 (no body editors).
- Pull started 2026-12-05T19:14:13Z (`akrogon pull`: 22 open issues pulled). Commands: `gh api graphql -f query='query{repository(owner:"Tamdoma",name:"akrogon"){issue(number:<n>){author{login} lastEditedAt userContentEdits(first:50){totalCount nodes{editor{login} editedAt}}}}}'` and `gh api repos/Tamdoma/akrogon/collaborators/ivanjuras/permission --jq .permission`, run 2026-12-05T19:14Z by A of door t126 as caller ivanjuras (admin).
- Mirror issues/seeds/ matches the INTAKE.md copy byte for byte.

## Taken

## Operator decision (Ivan Juras, 2026-12-04)

- Verify rows record per-script wall time and counts of test files, cases and test lines, shown in `akrogon timing`; the counts are recorded, never a gate (operator reply "1a" to the framework regrowth fork, seed K3, and reply "3a" to the seed-shape fork: "counts on verify rows (files, cases, test lines, recorded never gated)").

seed decision from Tamdoma/akrogon#188, taken at import on 2026-12-05, not asked, decided by ivanjuras
