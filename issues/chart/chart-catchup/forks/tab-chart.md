# Which chart does it check?

## Question

How does the skill find the chart this tab works on, and what happens when there is none or it has ended?

Research: better-than-training · `seats.yaml` of five registered repos, skills/chart-issues/scripts/transcript.ts, 2026-12-17 · the newest A seat per terminal already identifies the chart · removed any new pointer file.

- a: the conversation's own chart, else the newest work span whose latest A seat is this tab, ended charts included. Cost: after a restart of the terminal host a repeated address can pick a wrong chart, which the first line shows.
- b: match only the conversation's transcript path. Cost: finds nothing after `/clear`.
- c: save a current-chart pointer at every switch. Cost: a new record that can go stale.

### Carries

signposts 2 (operator's own words).

## Findings

slots/merged/map.md F2 and `## After rebuttals`. Standing dissent: map-rebuttal q8 wants to ask the operator when the conversation differs from the recorded one.

## Charting proofs

- 2026-12-17, read only, identity: local user. The rule run over `seats.yaml` with ended charts included gives `chart-catchup` for t65r, `orphan-copy` for t4vv, `cold-outreach` for t6h0. Each equals the chart in that tab's live transcript record. Limits: three live tabs, no repeated address seen.
- 2026-12-17, `bun <link to transcript.ts> t65r` through a symlink outside the skill folder printed this conversation's path. Limits: claude only.

## Taken

A's pick, 2026-12-17: a.

1. Order: a chart named with the command (`revisit-issues <chart>`), else the chart this conversation works on, else the chart in this registered repo whose latest A seat in `seats.yaml` is this terminal, newest `spans[].from` first (`opened` when there are no spans), ended charts included.
2. The report's first line names the chart and its goal.
3. No match: list the repo's open charts by name with their goals, no verdicts, and ask which one. The reply only picks what to read.
4. The chart has ended: say whether its handed-off work shipped, is running, failed or still owes a step, from `akrogon status` and the leaves' records. Then name every other open chart of the repo in one line, or say nothing is left.
5. A chart whose newest A seat is another terminal that is live in the recorded conversation is being worked on there: report, name that tab, offer no write.

Rejected: b finds nothing in the case the operator described. c adds a record to keep true. Standing value: simplicity.

Corrections after leaf review, A, 2026-12-17, binding over the lines above:

6. A `Held` chart counts as unfinished and is listed as held.
7. When the conversation lookup for another terminal fails or answers `-`, nobody can say who holds the chart: report, say so, offer no write. For a chart whose newest A seat is this terminal, a failed lookup changes nothing.
