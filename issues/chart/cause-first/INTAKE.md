# Intake: cause-first

## Scope

chart-issues charting makes fixing the shared cause a standing step: where the defect a report names also sits in other code on the same mechanism, the chart fixes the cause once rather than one symptom.

## Provenance

- Operator: 2026-12-12 message 3 (signposts answer 4)
- Operator: 2026-12-12, door message after the relabel-returns grading (leaf-review checks)

## Source: operator 2026-12-12 message 3

1a | 2a | 3b - we need to get rid of the mode, but only that change and nothing else | 4a - but this should already be a part of akrogon. If it's not we need to make it a staple during the charting process | 5a | n1 - yes, you get the permission

Signpost 4a as printed: "Fix the shared cause when it is the same code path, for example one `/proc` reader used by both log and dispatch. File a new report for a different mechanism, for example untracked deferred triggers. Charts stay small."

## Source: operator 2026-12-12, door message after the relabel-returns grading

Yes, reduce to just 1 leaf-review check. I agree with you.

Door's recommendation it answers, as printed: "My recommendation is one leaf-review check per chart instead of up to three. Fix what's agreed, hold the rest, and let the code review catch what's left. That would cut about two thirds of leaf-review cost. The bigger quality gain would come from shorter handoff files, not more reviews. This is one leaf, so it's a small sample, and the rule change would be its own chart, not part of cause-first. I can file it as a report if you want."

## Agent findings

2026-12-12: no such rule found in skills/chart-issues/SKILL.md, assets/questions.md or assets/standing-design.md (grep for problem class, root cause, shared cause, same mechanism, sibling). The operator's own global instructions hold the idea ("what removes the whole problem class"), the door's text does not.

2026-12-12: the leaf-review limit lives in skills/chart-issues/SKILL.md `## Handoff` ("A chart gets at most three checks. After the third, ..."); docs/guide/08-hand-off.md describes the consultant check. Evidence behind the recommendation: blind-merge leaf reviews 1-3 returned about 20, 22 and 30 findings (slots/leaf-review-<n>-outcomes.md), and B's code review of relabel-returns found the three contract gaps that mattered (issues/closed/blind-merge/relabel-returns/review-B.md F4, F6, F7). The door brings this into cause-first as its own leaf, since the operator's words settle it and it edits the same skill; applied to this session's leaf review from now.

