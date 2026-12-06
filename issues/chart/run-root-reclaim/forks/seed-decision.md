# Seed decision: Tamdoma/akrogon#195

## Question

Tamdoma/akrogon#195, heading: `## Operator decision (Ivan Juras, 2026-12-06)`

## Findings

- `gh api graphql` (author, lastEditedAt, userContentEdits) at 2026-12-06T18:32:37Z: author ivanjuras, lastEditedAt null, 0 body edits.
- `gh api repos/Tamdoma/akrogon/collaborators/ivanjuras/permission --jq .permission`: admin.
- Not imported through a pull: the issue was created after this door's last pull and routed by hc from t346; read directly at 2026-12-06T18:32:37Z.

## Taken

## Operator decision (Ivan Juras, 2026-12-06)

- No dead run may keep RAM. When a run is no longer working and no longer being worked on, its RAM folder is reclaimed, always.
- The mechanism is very elegant, small and minimal.
- c-akrogon charts the solution with its consultants immediately and fixes it itself through the manual route.

seed decision from Tamdoma/akrogon#195, taken at import on 2026-12-06, not asked, decided by ivanjuras
