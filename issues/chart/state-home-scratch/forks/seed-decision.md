# Seed decision: no leftovers for seat scratch (Tamdoma/akrogon#199)

## Question

Tamdoma/akrogon#199, heading line: `## Operator decision (Ivan Juras, 2026-12-07)`

## Findings

- `gh api graphql -f query='query{repository(owner:"Tamdoma",name:"akrogon"){issue(number:199){author{login} lastEditedAt userContentEdits(first:50){totalCount nodes{editor{login} editedAt}}}}}'`: author ivanjuras, lastEditedAt null, userContentEdits totalCount 0.
- `gh api repos/Tamdoma/akrogon/collaborators/ivanjuras/permission --jq .permission`: admin.
- Pull time 2026-12-07T17:56:24Z (`akrogon pull`, 5 open issues pulled). Read by door A t57w, 2026-12-07.

## Taken

## Operator decision (Ivan Juras, 2026-12-07)

- No leftovers: scratch a seat creates is removed once nothing works on it, the same principle as Tamdoma/akrogon#195.
- c-akrogon charts the solution on full autopilot with its consultants and runs `akrogon next` after the chart is done.

seed decision from Tamdoma/akrogon#199, taken at import on 2026-12-07, not asked, decided by ivanjuras
