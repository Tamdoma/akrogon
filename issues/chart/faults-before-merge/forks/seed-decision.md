# Seed decision of Tamdoma/akrogon#227

## Question

Tamdoma/akrogon#227, `## Operator decision (Ivan Juras, 2026-12-23)`

## Findings

- ivanjuras (author, no body editor): permission `admin`. `lastEditedAt` null, `userContentEdits.totalCount` 0. Pull time 2026-12-23T16:45:34.273Z. Commands: the GraphQL read of issue 227 and `gh api repos/Tamdoma/akrogon/collaborators/ivanjuras/permission --jq .permission`.

## Taken

## Operator decision (Ivan Juras, 2026-12-23)

- The lifecycle itself catches these faults before merge. The post-merge code review that the watcher does in Frelm should not be needed. The watcher only oversees and pushes failed work on, as `watch-issues` says.
- Quality is the most important thing. The system must still stay fast and efficient, with nothing crammed on top for the sake of it.
- A few extra minutes per leaf (2 to 5) are fine when they improve quality and precision. No fixed limit goes into the rules, as long as it does not get crazy long, like 10 minutes or so.
- Any part of the process may be the cause: handoff files, planning, build, review, repair or merge.

seed decision from Tamdoma/akrogon#227, taken at import on 2026-12-23, not asked, decided by ivanjuras
