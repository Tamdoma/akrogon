# Leaf split

## Question

### Q1 · How does the chart's work split into leaves and completion owners?

Research: better-than-training · slots/merged/map.md P10 and P25 with its rebuttal section; handoff.md `## Handoff tree` (one GitHub report has exactly one completion owner); read 2026-12-19 · the code readers share one fence-aware scanner and one real ordering need (Pending protection before accepting suffixed dates, a suffixed handoff in another registered repo); the revisit work is skill text with no dependency on the code.

- O1 Two standalone issues, each its own completion owner: `chart-record-readers` with leaf `one-chart-reader` (#218, #219, Pending protection, `section()`, Held ownership; sources #218, #219) and `revisit-full-questions` with leaf `revisit-owed-in-full` (#220; source #220). Parallel, no `blocked-by`. Cost: one larger code leaf.
- O2 One issue with two leaves. Cost: #218 and #219 stay open until the revisit leaf lands too.
- O3 Four leaves (fields and Taken, Pending, markers and Held blocked by Pending, revisit). Cost: three leaves editing the same three files with a build order, for about one module of code.

### Carries

- forks/chart-readers.md and forks/revisit-report.md `## Taken`; signposts 3b.

## Findings

- Map batch (b9, m8, o6): two of three maps proposed two leaves; one proposed four with a dependency that one leaf removes (map P10, P25). Map rebuttal (w7, y2): no disagreement on the split.
- Slugs checked free on 2026-12-19 in issues/open, issues/closed, issues/parked and issues/log.jsonl.
- No model-sensitive work: default seats, no `slots:` block.

## Taken

A's pick under semi-autopilot, 2026-12-19: O1. Reason: two independently checkable outcomes; each report closes when its own work lands; the one real ordering need lives inside one leaf. Rejected: O2 (holds #218 and #219 on unrelated work), O3 (extra moving parts and a build order for one module).
