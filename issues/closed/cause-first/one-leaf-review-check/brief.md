# Brief: one-leaf-review-check

## What

Consultant leaf review in chart-issues runs one check per chart instead of up to three, also after a refused handoff is approved again. After the one check, A fixes each finding it agrees the task shows right and reruns its own audit, collision, preflight and presence checks on the changed files; no consultant checks the files again. A finding A does not fix (one A overrules, with A's reason, or one against a seed decision or operator answer under `## Take`'s finding rule) goes under the leaf's `## Held disagreements`, and a finding an existing refusal covers still refuses the handoff. The edits:

- skills/chart-issues/SKILL.md `## Handoff`, the paragraph beginning "When peers are named, leaf writing is a mandatory check": the re-check after a fix, the touched-task rule, "at most three checks", "After the third ..." (with its "the builder settles it within the leaf's decisions in its plan" clause) and "no fourth check" are replaced by the one-check rule.
- skills/chart-issues/assets/shapes.md `## Leaf files`: the `## Held disagreements` placeholder loses the state "found at the last check on <date> and agreed by A and not fixed"; the paragraph beginning "Each design is self-contained" loses "the builder settles a finding found at the last check within the leaf's decisions."
- docs/guide/08-hand-off.md: the paragraph beginning "If consultants are active" and the hand-off review picture's alt text; docs/pictures/hand-off-review.svg `<desc>`; docs/guide/04-a-charting-session.md, the sentence "Consultants also check the exact task files before hand-off, ... and check again every task a fix touches.": each describes one consultant check.

## Why

Operator 2026-12-12: "Yes, reduce to just 1 leaf-review check. I agree with you." In blind-merge the three checks returned about 20, 22 and 30 findings (issues/chart/blind-merge/slots/leaf-review-<n>-outcomes.md), so later checks did not converge, and the relabel-returns design grew to 5,180 words with 17 held entries. The code review after building (issues/closed/blind-merge/relabel-returns/review-B.md F4, F6, F7) caught the contract gaps the leaf reviews missed.

## Done-criteria

1. skills/chart-issues/SKILL.md `## Handoff` states one consultant check per chart, also after a refused handoff is approved again: after it A fixes each finding it agrees the task shows right, reruns its own audit, collision, preflight and presence checks on the changed files and sends nothing back to the consultants; a finding A does not fix goes under `## Held disagreements` (overruled with A's reason, or under `## Take`'s finding rule); a finding an existing refusal covers refuses the handoff; every finding still gets its outcome line in `slots/merged/leaf-review-<n>.md`. No text in skills/chart-issues/ asks for a second consultant check, a touched-task re-check, a count of up to three checks, or a builder settling last-check findings. Proof: the reviewing seat's reading against design.md's binding decision.
2. skills/chart-issues/assets/shapes.md's `## Held disagreements` placeholder no longer lists "found at the last check on <date> and agreed by A and not fixed", its other states are unchanged, and its "Each design is self-contained" paragraph no longer tells the builder to settle a finding found at the last check. Proof: the reviewing seat's reading.
3. docs/guide/08-hand-off.md (paragraph and picture alt text), docs/pictures/hand-off-review.svg `<desc>` and docs/guide/04-a-charting-session.md describe one consultant check of the task files, with fixes made by the charting agent and no second check; the svg's drawn content is otherwise unchanged. Proof: the reviewing seat's reading.
