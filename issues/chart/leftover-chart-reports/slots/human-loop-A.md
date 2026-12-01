# Human-loop pass, slot A

## 1. Steps still waiting on a person after the draft lands

- H1 needs sheet rows for "closes that need an operator decision" (SKILL.md ## Open, needs-sheet paragraph; framework #896 N1 is one). Remove: a close is reversible and carries its reason; the door decides it (A under autopilot). Delete the row kind and its parenthesis.
- H2 judgment closes under autopilot recorded only (draft brief What; assets/autopilot.md recorded-only line). Remove: A closes with the reason in the comment, every mode; under No autopilot they show in the handoff review the operator already answers.
- H3 the open-time close offer (SKILL.md ## Open, close paragraph). Remove: no offer exists after the change.
- H4 destination-checkpoint seed matches "act only on operator confirmation" (SKILL.md ## Handoff). Keep as is under No autopilot (the operator is at the review anyway); under autopilot "other seed matches recorded only" needs nothing new, because an unmatched report now has no owner and returns at the next open by itself.
- Out of scope: #650's wait on the operator's /learn-issues run (learn-issues owns lessons).

## 2. Redundant text and code to delete

- SKILL.md ## Open: "or any chart intake" in the import skip; the whole close-offer sentence; the withheld-exception sentence, which repeats assets/shapes.md's completion-owner paragraph (keep one copy, in shapes).
- SKILL.md ## Open needs sheet: the close-decision row kind.
- shapes.md ## Chart records: "including handed-off charts" and "A handed-off chart remains part of duplicate detection"; the intake-outcome paragraph's "or another chart intake" narrowed to an open chart.
- autopilot.md: "open-time close offers for skipped identities" in the recorded-only line.
- src/pull.ts closeCommand: the "delivered by " prefix (5a).

## 3. Draft parts the outcome does not need

- The "fixed, still open" and "reopened" states, the state_reason read in pull and the seed header line. Land already closes every leaf's sources (src/phase.ts closeSources, which throws on failure), so a report open with only closed-leaf carriers is almost always one its reporter reopened; auto-closing it fights the reporter, and guarding that needs the extra mirror field. Drop both states: a report with no open or parked leaf and no open chart has no owner, the line names its last chart or closed leaf, and the next door's agent judges it (close with reason, or chart it). Removes a schema field, a seed format change, two states and an open-time close step.

## 4. Smallest change to the draft

Owner states become three: leaf (open or parked, any registered repo), chart (no end marker, any registered repo, with age), none (naming the last chart or closed leaf). `--chart <slug>` stays (6a timing). `closeSource` still removes the seed after a close (truthful `--chart` record in the same pass). Skill: the door closes judgment reports with the reason in every mode, A under autopilot; no needs-sheet close rows; no open-time auto-close; one copy of the withheld rule. Proof 3 (pull state_reason) and the reopened proof record go.
