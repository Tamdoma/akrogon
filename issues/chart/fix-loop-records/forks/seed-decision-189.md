# Seed decision #189

## Question

Tamdoma/akrogon#189: `## Operator decision (Ivan Juras, 2026-12-04)`

## Findings

- author ivanjuras, permission admin; lastEditedAt null; userContentEdits totalCount 0 (no body editors).
- Pull started 2026-12-05T19:14:13Z (`akrogon pull`: 22 open issues pulled). Commands: `gh api graphql -f query='query{repository(owner:"Tamdoma",name:"akrogon"){issue(number:<n>){author{login} lastEditedAt userContentEdits(first:50){totalCount nodes{editor{login} editedAt}}}}}'` and `gh api repos/Tamdoma/akrogon/collaborators/ivanjuras/permission --jq .permission`, run 2026-12-05T19:14Z by A of door t126 as caller ivanjuras (admin).
- Mirror issues/seeds/ matches the INTAKE.md copy byte for byte.

## Taken

## Operator decision (Ivan Juras, 2026-12-04)

- A test rescued by rerun gets one seed per test, not one per rescue, and `akrogon flaky` gets `--since` (operator reply "1a" to the framework regrowth fork, seed K4, and reply "3a" to the seed-shape fork: "one seed per rerun-rescued test and `akrogon flaky --since`").

seed decision from Tamdoma/akrogon#189, taken at import on 2026-12-05, not asked, decided by ivanjuras
