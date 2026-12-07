# Does Tamdoma/akrogon#169 go in the leaf's sources?

## Question

Q1. The leaf fixes only the stale tests/AREA.md clause. #169's other half, a check over non-link path mentions, is declined under signpost 3a (issues/chart/lean-proofs/forks/consolidation.md `### P1`, row #169). Does #169 go in the leaf's `sources`, so landing closes it, or stay in chart provenance only?

- 1a: include in `sources`, plus one door comment on #169 at the handoff review naming the declined scan half, 3a and the consolidation path.
- 1b: include in `sources` with no comment.
- 1c: withhold; #169 stays open with its uncovered part shown.

### Carries

- Signposts (operator 2026-12-06): 1a close only with a reason other than age; 3a code only with real harm and an existing code point. forks/signposts.md `## Taken`.
- Consolidation P1 row #169 (A's pick, semi-autopilot): "partly: the stale line is charted in area-stale-ref and the scan half is declined".

## Findings

Blind answers came from the map exchange (slots/map-A.md to map-D.md), merged in slots/map-merged.md, rebuttals in slots/rebuttal-B.md, -C.md, -D.md.

- Include (A,B,C). The scan half is declined, not deferred, so the leaf is #169's only completion owner (C). closeSources closes it on merge (src/phase.ts:440, src/pull.ts:219-225), and `## Left open` ends `- none` (C). Withholding leaves the seed unowned in `akrogon status --reports` (src/status.ts:538-552) with no wakeup to close it (C).
- Withhold (D). A partial fix should not close the whole report; shapes.md "A partial match stays open and is shown with its uncovered part" names no exception for declined work. Including it makes GitHub say "delivered" for a report whose scanner was declined (D rebuttal).
- The close comment is only `delivered by <slug>` (src/pull.ts:224). learnings/history/2026-09-10-core-skills.md:9 links #169 as LESSONS.md:11's report, and learn-issues skips a lesson whose history already links a report (learn-issues SKILL.md:32). A bare close makes #169 read as a delivered check and gives a later /learn-issues false evidence that the mechanism is stopped (B rebuttal D1). A comment naming the decline answers both B's point and D's "record that mixed disposition explicitly" (A).

## Taken

A's pick under semi-autopilot, 2026-12-06: 1a. Tamdoma/akrogon#169 goes in the leaf's `sources`. At the handoff review the door posts one comment on #169: the stale tests/AREA.md clause is fixed by the leaf (named by slug), and the check over non-link path mentions is declined under the session's signpost 3a (no existing code point, one known case), recorded in issues/chart/lean-proofs/forks/consolidation.md P1. If the clause is already gone at the review, the door closes #169 with `akrogon close Tamdoma/akrogon#169 --by <that same text naming the fixing commit>` instead of writing a leaf.

Reason: signpost 1a (close with a reason other than age) and 3a (the scan half is declined, so nothing in #169 stays wanted). The comment keeps the GitHub record true about the declined half. Decided by evidence (src/pull.ts:224, learn-issues SKILL.md:32) and signposts 1a and 3a.

Rejected: 1b, because the bare "delivered by" comment misstates the declined half and misleads /learn-issues (B). 1c, because it leaves an unowned seed open with no close path, against 1a (C). The shapes partial-match line covers an uncovered part still in scope, and this part is declined.

Standing dissent: D prefers withholding; D's stated condition ("record that mixed disposition explicitly") is met by the comment.
