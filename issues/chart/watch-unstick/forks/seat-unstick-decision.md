# Seat unstick is the watcher's job (seed decision)

## Question

Tamdoma/akrogon#166, heading line: `## Operator decision (Ivan Juras, 2026-12-01)`

## Findings

- Pull time 2026-12-06T17:26:21Z (`akrogon pull` at /home/ivan/Work/infra/akrogon).
- `gh api graphql ... issue(number:166){author{login} lastEditedAt userContentEdits(first:50){...}}`: author ivanjuras, lastEditedAt null, userContentEdits totalCount 0.
- `gh api repos/Tamdoma/akrogon/collaborators/ivanjuras/permission --jq .permission`: admin.
- The section counts.

## Taken

## Operator decision (Ivan Juras, 2026-12-01)

- Unsticking a seat that is visibly stuck is the watcher's job. When `watch-issues` sees a seat hung with concrete evidence, it acts on its own instead of notifying and waiting for the operator.
- Done when: a watch that meets this case (a seat idle at its prompt, held `working` by a background shell that can never finish) recovers the seat without operator action.


seed decision from Tamdoma/akrogon#166, taken at import on 2026-12-06, not asked, decided by ivanjuras
