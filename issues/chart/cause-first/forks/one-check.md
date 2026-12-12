# One leaf-review check

## Question

Q1 · How many consultant leaf-review checks does a chart get before handoff, and what happens to findings after the last one? Today skills/chart-issues/SKILL.md `## Handoff` allows "at most three checks"; after any fix A reruns its checks and the peers check every touched task again.

### Carries

- Evidence the door showed the operator, 2026-12-12: blind-merge leaf reviews 1-3 returned about 20, 22 and 30 findings (issues/chart/blind-merge/slots/leaf-review-<n>-outcomes.md); the relabel-returns design reached 5,180 words with 17 held entries; B's code review found the three contract gaps that mattered (issues/closed/blind-merge/relabel-returns/review-B.md F4, F6, F7); inline-everywhere also hit the three-check limit with 9 findings held.

## Findings

- The count of findings did not fall across checks 1-3, so later checks did not converge; each fix lengthened the files the next check read.
- Check 1 found real contract defects (refusals before any write, the missing blocked-by between the two leaves, docs scope: leaf-review-1-outcomes.md).
- The lifecycle code review (slot B) runs the code and caught what leaf review missed.

## Taken

Operator 2026-12-12, verbatim: "Yes, reduce to just 1 leaf-review check. I agree with you."

The recommendation it answers, as printed, whole: "My recommendation is one leaf-review check per chart instead of up to three. Fix what's agreed, hold the rest, and let the code review catch what's left. That would cut about two thirds of leaf-review cost. The bigger quality gain would come from shorter handoff files, not more reviews. This is one leaf, so it's a small sample, and the rule change would be its own chart, not part of cause-first. I can file it as a report if you want."

Placement is the door's choice, not the operator's words: the recommendation said its own chart, and the door brought it into cause-first as its own leaf instead because the operator's answer settles it and it edits the same skill (INTAKE.md `## Agent findings`); named at the handoff review.

Door's reading (correct it if wrong): one peer check per chart. After it, A fixes each finding it agrees the task shows right and reruns its own audit, collision, preflight and presence checks on the changed files; no peer re-check follows. A finding A does not fix goes under the touched leaf's `## Held disagreements` as today. A finding an existing refusal covers still refuses the handoff. Applied to this session's leaf reviews from 2026-12-12.

Correction 2026-12-12, door's reading after leaf review 1 (slots/merged/leaf-review-1.md): "one check per chart" holds also after a refused handoff is approved again; A reruns its own audit, collision, preflight and presence checks on changed files and no consultant checks again. "A finding A does not fix" means one A overrules with its reason, or one against a seed decision or operator answer under `## Take`'s finding rule; an agreed finding is fixed, so the state "found at the last check and agreed by A and not fixed" and shapes.md's "the builder settles a finding found at the last check" clause go. Sentences that say "each check" (SKILL.md `## Open` restart, questions.md's leaf-review brief naming, guide 04's "before each check of the task files") stay true with one check and stay.
