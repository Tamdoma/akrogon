# Design: fix-readback

## Binding decisions, verbatim

From issues/chart/autopilot-lean/forks/quality.md:

## Taken

Operator, 2026-12-14, verbatim: "Also, put some focus on the quality loss and where it has occured, we need to patch it. I like the cheaper process, but the quality shouldn't suffer."

Taken (door, within that instruction): one leaf with three text patches (research line back in the decision record; Open-first and every intake charted with an end marker; dropped lines named in the not-carried list); the bench counter fix in direct/bench/breakdown.py; after it merges, rerun p2 and p3 as pairs on the patched release to check the losses are gone. Seats as autopilot-lean.

Correction 2026-12-14 (door, within the operator's "we need to patch it"): after p9's trace (slots/merged/quality-2.md), one more leaf, fix-readback: A reads back each edited passage from disk before marking a leaf-review finding fixed. The p9 loss it answers occurred in lean; base ran the same unchecked edit.

Lock, issues/chart/autopilot-lean/forks/signposts.md 3a: "Blind steps, relabelling and no prose caps stay locked." The fix round still sends nothing back to the consultants.

Standing design: /home/ivan/.akrogon/current/skills/chart-issues/assets/standing-design.md applies to this leaf.

Proof order: the reviewing seat's reading; the repo's test check, which covers assets/handoff.md through tests/docs-links.test.ts (links and section references), tests/docs-em-dash.test.ts (retired phrases; em dashes in guide pages) and tests/chart-shapes.test.ts. No live run: one sentence of door text; the bench measures doors.

## Leaf architecture

Owned: skills/chart-issues/assets/handoff.md, the leaf-review fix sentence only; docs/guide/08-hand-off.md, the sentence describing the fix step.

Reused, preconditions checked (issues/chart/autopilot-lean/forks/quality.md `## Charting proofs`, fix-readback entry): the current fix sentence and outcome line in assets/handoff.md, the guide's mirror, and the three tests above passing at d7f4151c.

Exclusions: the quality-patches changes (merged); the bench and its scripts (door-owned); every other finding in issues/chart/autopilot-lean/slots/merged/quality-2.md (no patch, or p8 already covered by quality-patches); the route steps around the fix step (direct and lifecycle) are unchanged.
