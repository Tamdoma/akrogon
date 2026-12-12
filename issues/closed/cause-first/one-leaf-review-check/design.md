# Design: one-leaf-review-check

## Binding decisions, verbatim

### One leaf-review check (forks/one-check.md, `## Taken`)

Operator 2026-12-12, verbatim: "Yes, reduce to just 1 leaf-review check. I agree with you."

The recommendation it answers, as printed, whole: "My recommendation is one leaf-review check per chart instead of up to three. Fix what's agreed, hold the rest, and let the code review catch what's left. That would cut about two thirds of leaf-review cost. The bigger quality gain would come from shorter handoff files, not more reviews. This is one leaf, so it's a small sample, and the rule change would be its own chart, not part of cause-first. I can file it as a report if you want."

Placement is the door's choice, not the operator's words: the recommendation said its own chart, and the door brought it into cause-first as its own leaf instead because the operator's answer settles it and it edits the same skill (INTAKE.md `## Agent findings`); named at the handoff review.

Door's reading (correct it if wrong): one peer check per chart. After it, A fixes each finding it agrees the task shows right and reruns its own audit, collision, preflight and presence checks on the changed files; no peer re-check follows. A finding A does not fix goes under the touched leaf's `## Held disagreements` as today. A finding an existing refusal covers still refuses the handoff. Applied to this session's leaf reviews from 2026-12-12.

Correction 2026-12-12, door's reading after leaf review 1 (slots/merged/leaf-review-1.md): "one check per chart" holds also after a refused handoff is approved again; A reruns its own audit, collision, preflight and presence checks on changed files and no consultant checks again. "A finding A does not fix" means one A overrules with its reason, or one against a seed decision or operator answer under `## Take`'s finding rule; an agreed finding is fixed, so the state "found at the last check and agreed by A and not fixed" and shapes.md's "the builder settles a finding found at the last check" clause go. Sentences that say "each check" (SKILL.md `## Open` restart, questions.md's leaf-review brief naming, guide 04's "before each check of the task files") stay true with one check and stay.

### Session lock

Operator 2026-12-12, whole session, verbatim: "We need to come to the best conclusion by thinking like systems thinkers. Simplicity, clarity, and elegance above all, function over form. Less code is better than more code. Removing code is better than cramming if there's a defect that's causing the problem in the first place."

### Exclusion

The cause-step decision (forks/cause-step.md) does not belong here; shared-cause-step owns `## Drain`, questions.md, autopilot.md and docs/guide/04's `### 3. Territory map`.

/home/ivan/.claude/skills/chart-issues/assets/standing-design.md (installed release link; source skills/chart-issues/assets/standing-design.md)

Interpretation for this leaf: every change is skill, guide or picture-description prose, so each done-criterion is proven by the reviewing seat's reading of the changed text against the binding decision above, recorded in review-B.md. No test, case or script check is added, and no build, boot, browser, live or paid run applies. Removing text is preferred over adding it (session lock): the rewritten `## Handoff` paragraph should be shorter than today's.

## Leaf architecture

Owned surfaces: skills/chart-issues/SKILL.md `## Handoff`, the paragraph beginning "When peers are named, leaf writing is a mandatory check" (only the sentences about re-checks, touched tasks and the three-check limit change; the scratchpad write, fresh context, finding judgment, outcome lines, refusals and the copy step stay); skills/chart-issues/assets/shapes.md `## Leaf files` (one state in the `## Held disagreements` placeholder and one clause in the paragraph beginning "Each design is self-contained"); docs/guide/08-hand-off.md (the paragraph beginning "If consultants are active" and the hand-off review picture's alt text); docs/pictures/hand-off-review.svg (its `<desc>` text only); docs/guide/04-a-charting-session.md (the sentence beginning "Consultants also check the exact task files before hand-off").

Stay as they are, true with one check: SKILL.md `## Open` "They also restart before each leaf-review check in `## Handoff`, so each check reads in a fresh context."; questions.md's leaf-review brief paragraph ("per peer and per check", `<n>` counting the chart's checks, so the one batch is `leaf-review-1`); guide 04's "before each check of the task files".

Consumers of the changed state: the door's leaf-review step; designs that read `## Held disagreements` (the removed state was written only after a third check; existing designs that hold it stay valid history). The charting grep found the places above; the builder rechecks on its base and reports any other sentence that asks for a second check rather than editing it outside ownership.

Exclusions: questions.md is not edited. The direct route's leaf-review step uses the same paragraph and needs no separate text. Paths under issues/ are not touched.

Parallel work: shared-cause-step edits SKILL.md `## Drain`, questions.md, autopilot.md and docs/guide/04's `### 3. Territory map`; one-implement-mode edits standing-design.md and other guide pages. Different paragraphs; no blocked-by.
