# Split: leaves, owners and holds

## Question

The fixes sit in two kinds of files: the run-check code and reference docs, which another charted leaf (run-fence) will own until it lands, and the seat rules file, which nobody owns. This round settles how the work is cut so the text can ship now.

### 1 · Do the seat rules ship now as their own issue, or wait with the code?

Signpost 6a: no two open leaves edit one file. run-fence (seat-suite-fence) will own src/run-check.ts, src/scope.ts, docs/reference/*.md and src/AREA.md; it waits on land-leg-deadline and suite-waits (failed on #196). skills/lifecycle-rules.md has no owner.

Research: better-than-training · issues/chart/seat-suite-fence/forks/split.md, issues/open/*/design.md and plan.md file lists, read 2026-12-06 · the text home is free · it met consolidation `### P2` item 4's condition for a text leaf now.

- **1a (recommended)** two standalone issues: `run-check-bus-rule` (sources #174), one leaf editing skills/lifecycle-rules.md only, handed off now; `run-check-truth` (sources #176, #171), one code leaf charted to ready and written after run-fence lands, taking src/run-check.ts ahead of land-light-runs. The bus reference text is a locked criterion of the code leaf with no source.
- **1b** one held issue for all three. Cost: the bus warning waits behind three other leaves while paid sessions can still be lost.

How to choose: 1a unless the text cannot stand without the code; it can.

Pitfalls avoided: #174 closing while the reference docs still lack the bus text (removed by making that text a locked criterion of the code leaf); a stale interim stdin sentence in the skill (removed by adding none; LESSONS.md:55 covers the gap until the code lands).

Reply `1a`, or a free-text answer.

Challenge check
C asked that #174 stay open until the reference docs return or that the restoration be locked; the shape locks it. C's consolidation dissent (no parallelism) is met because the text home is free.

### Carries

- Locks: signposts 6a; consolidation `### P2` item 4, `### Standing dissent` (C).

## Findings

- Merged `## F4`; final shape items 11-14; rebuttal C R5.

## Taken

A's pick under semi-autopilot, 2026-12-06: 1a. Not operator words.

Decided by: signpost 6a and the evidence (free text home).

Binding shape: slots/final-shape.md items 11, 12, 13 and 14 verbatim.

Rejected: 1b (holds a cheap warning behind unrelated leaves).

Standing dissent: none.
