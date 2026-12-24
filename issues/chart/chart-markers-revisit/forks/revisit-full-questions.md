# revisit-issues gives every owed question in full

## Question

Tamdoma/akrogon#220, heading line: `## Operator decision (Ivan Juras, 2026-12-19)`

## Findings

- Pull time 2026-12-19T08:41:40.331Z (door-open.ts, `akrogon pull`).
- `gh api graphql ... issue(number:220){author{login} lastEditedAt userContentEdits(first:50){totalCount nodes{editor{login} editedAt}}}` → author `ivanjuras`, `lastEditedAt` null, `totalCount` 0.
- `gh api repos/Tamdoma/akrogon/collaborators/ivanjuras/permission --jq .permission` → `admin`.

## Taken

## Operator decision (Ivan Juras, 2026-12-19)

- Every `revisit-issues` run gives the operator every unanswered question and owed operator step in full, in `elid` style, with the context needed to make a good decision, as the chart-issues round does. One-line summaries are not enough.
- This holds for ended charts too, not only for an unfinished chart's current fork.

Operator's words: "give me the full questions and answers that haven't been answered. This is what you should always give to me when I'm running the skill (revisit-issues). You only gave me the summaries, which is not what the skill should do. It needs to provide the full context in elid mode so I can make a great decision, just like what the chart-issues skill does it."

seed decision from Tamdoma/akrogon#220, taken at import on 2026-12-19, not asked, decided by ivanjuras
