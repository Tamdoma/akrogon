# Brief, slot B: human-loop pass on the report lifecycle

Work blind: do not read other slots' returns for this exchange.

## Operator words, 2026-12-01, verbatim

"Yes, consult with consultants. We need a pipeline that removes the human from the loop as much as possible. But at the same time, it needs to be elegant and clear without cramming on more unnecessary code. If anything, we should remove redundant code."

This answered A's proposal: under autopilot the agent closes reports a chart decides not to fix, finds already fixed, or finds duplicate, writing the reason in the close comment (a close is reversible on GitHub; nothing is deleted).

## Scope

The life of a GitHub report through akrogon: pull, chart import, charting, handoff, leaf land, close. Nothing else. A human step outside that life may be named in one line as out of scope.

## Read

- /home/ivan/Work/infra/akrogon/issues/chart/leftover-chart-reports/forks/signposts.md (Taken and both corrections) and /home/ivan/Work/infra/akrogon/issues/chart/leftover-chart-reports/forks/report-owner.md (Taken).
- The draft leaf: /tmp/claude-1000/-home-ivan-Work-infra-tamdoma-framework/85728cfd-4ac2-4ba0-a048-f1e5cc7dc0ea/scratchpad/leaves/leftover-chart-reports/report-owner-check/brief.md and design.md.
- Live surfaces: skills/chart-issues/SKILL.md (## Open: import, close, needs sheet; ## Handoff; ## Direct route), assets/shapes.md (completion owner and withheld exception, intake outcomes), assets/autopilot.md, assets/questions.md (only where it says who answers), src/pull.ts, src/phase.ts (closeSources), src/status.ts. Repo root /home/ivan/Work/infra/akrogon.

## Return (at most 50 lines)

1. Every step in the report's life that still waits on a person after the draft leaf lands, with path and section, and for each: remove (who does it instead, and why it is safe and reversible), or keep (why only a person can do it).
2. Code or skill text that becomes redundant and should be deleted in this leaf, with path and section. Prefer deleting over adding.
3. Anything in the draft leaf that adds code or text the outcome does not need.
4. The smallest change to the draft that does 1 to 3.

Reading rule: read process text by named section for the step you are answering: locate the section before reading it, batch independent reads, bound output to those sections, read content you already hold at most once. Content that changed, was lost to compaction or is the subject of the work stays readable in full; the chart-issues skill is the subject. Name sections, never line ranges.

Write /home/ivan/Work/infra/akrogon/issues/chart/leftover-chart-reports/slots/human-loop-B.md, then run:

hc send t1xr "done B: /home/ivan/Work/infra/akrogon/issues/chart/leftover-chart-reports/slots/human-loop-B.md"
