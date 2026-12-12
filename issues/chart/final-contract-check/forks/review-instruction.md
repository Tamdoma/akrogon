# Review instruction (#202)

## Question

Tamdoma/akrogon#202, `## Operator decision (Ivan Juras, 2026-12-12)`

## Findings

- ivanjuras: author, `permission` admin; `lastEditedAt` null, `userContentEdits.totalCount` 0
- pull started 2026-12-12T01:14:40Z, issue created 2026-12-12T01:11:07Z, no body edit after the pull
- commands: `akrogon pull`; `gh api graphql` (author, lastEditedAt, userContentEdits); `gh api repos/Tamdoma/akrogon/collaborators/ivanjuras/permission --jq .permission`
- A's reading: D1 settles #200 and replaces the look-limit fork's two-look cap (the issue says so under Related reports).

## Taken

## Operator decision (Ivan Juras, 2026-12-12)

The operator, after the tests below: "Yes, this should be the solution. Make it the operators' choice."

Decided:

- D1. Consultants check the final leaf files, the ones that will be handed off, not only the drafts. After a fix to those files, every task the fix touches is checked again before handoff. (This is the fix for #200.)
- D2. Every consultant slot gets the same review instruction: today's implementer reading (`shapes.md:431`: each criterion can be fulfilled within its task and dependencies, cross-leaf promises have an owner, binding decisions have a home, and what would make the builder guess, build something wrong, be unable to prove a criterion, or mix up a person, message or money). No cap on the number of findings and no word limit, each slot in a fresh context. The number of slots stays the operator's (one or more, same model with fresh context allowed). More fresh slots is the lever that measurably finds more.
- D3. The door checks each returned finding against the whole task, not only its quoted line, before changing a contract, and keeps a finding that only one slot reported.

Not in scope: a new or longer review prompt, giving each slot a different question or role, debate between slots, and voting findings out.

Done when: the chart-issues leaf-writing step names the final-file check with the recheck after fixes, the review instruction and its no-cap rule, and the door's per-finding check, and a chart run with any number of consultants follows it.

seed decision from Tamdoma/akrogon#202, taken at import on 2026-12-12, not asked, decided by ivanjuras
