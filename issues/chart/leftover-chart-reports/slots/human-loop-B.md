# Human-loop pass, slot B: report lifecycle

## 1. Steps that still wait on a person after the draft lands

- H1. Remove. Closing a report a chart decides not to fix, finds already fixed or finds duplicate is "recorded only under autopilot" (draft brief `## What`; `assets/autopilot.md`, the recorded-only line). Under autopilot A already answers the handoff review itself (`assets/autopilot.md`, opening paragraph), so A closes there with the reason as the comment. Safe: a close is reversible, and a reopened report has no owner under the derived rule, so the next door open shows it again. The reporter's reopen is the correction.
- H2. Remove. The needs-sheet row kind "closes that need an operator decision" (`SKILL.md` `## Open`, needs-sheet paragraph). After H1 no close waits on the operator, so the row kind has no case left.
- H3. Keep, no new step. Under No autopilot the closes are lines in the handoff review the operator already answers. That is one approval that exists today, not a new question.
- H4. Keep. Which unowned reports get charted. Import runs only when the door opens without a note or the note asks (`SKILL.md` `## Open`, import paragraph), and under autopilot "Drain takes only the handed list ... imports nothing new" (`assets/autopilot.md`). Charting spends paid seat time, so the amount is the operator's call. The printout makes the wait visible at every open.
- H5. Keep. A step that waits on an operator-only need (#650 on N4, #896 on N1; `assets/shapes.md`, completion-owner paragraph, withheld exception). Only the need is human. The close after it is the door's.
- H6. Keep, named only. A chart left open with no door working on it owns its reports, and under autopilot the oldest-open-chart step does not run (`assets/autopilot.md`). The printout shows the chart and its age. Resuming it is the operator's handing.
- H7. No human today. A failed close at land is retried by the command: `completeOwner` in `src/phase.ts` calls `closeSources` before the owner moves to `issues/closed/`, and `tests/phase.test.ts` ("closure failure retries outstanding sources on next") and `tests/next.test.ts` ("startup retries closure before cleanup and retains failed owners") cover the retry.

## 2. Redundant code or text to delete in this leaf

- D1. The "fixed, still open" close at door open, and with it the reopened record in `akrogon pull` (draft criteria 3 and part of 1). H7 shows why: an owner reaches `issues/closed/` only after its sources closed. So a report that only closed leaves carry and that is open on GitHub was reopened, or it predates that code. None of the 19 is in this state (INTAKE.md `## Agent findings`: "no leaf in any registered repo carries them"). The command needs no "fixed, still open" state, no "reopened" state, no `state_reason` in the pull schema and no seed header line. Such a report prints as no owner, naming the closed leaf, and is imported like any other. This also removes the one close the door would run with no chart behind it.
- D2. `SKILL.md` `## Open`, close paragraph: the offer sentence, "A confirmed full match with no other owner whose work is undelivered is exempt and stays open as `sources`" (a leaf-owned report is never a close candidate once owners are derived), and the withheld exception, which `assets/shapes.md` (completion-owner paragraph) already states. Keep one copy, in shapes.
- D3. The same paragraph's "During the pass, run that command for any identity the chart records as delivered or duplicate". The handoff review becomes the one place these closes happen.
- D4. The dead text all three maps listed: "or any chart intake", "including handed-off charts", "A handed-off chart remains part of duplicate detection", "or another chart intake" narrowed to open charts, and autopilot's "open-time close offers for skipped identities".
- D5. Not for this leaf, named so it is not copied: the land retry in H7 stays. D1 removes the second closer the draft would have added beside it.

## 3. In the draft but not needed for the outcome

- X1. Criterion 3 and the seed header (see D1). It also drops the open question "confirm no other reader parses seed headers strictly" from the design.
- X2. The `--chart <slug>` filter, its "treated as ended" mode, the extra "closed" state and the unknown-slug error (criterion 2). If the door appends `Handed off` first and then runs plain `akrogon status --reports`, every report this chart leaves behind prints as "no owner, last chart <this chart>". Those lines are the record. One view, no second mode. Cost: the marker is written before the record. If the door stops between the two, the next open prints the same lines, so nothing is lost. This changes taken 2a and 6a in `forks/report-owner.md`, so it needs the operator's yes.
- X3. "at open the door closes every 'fixed, still open' report in every mode and lists each close" in `## What` (see D1).
- X4. Keep: `--by` text as the whole comment, and seed removal inside `closeSource`. After H1 closes happen at the handoff review, and without the removal the printout right after would still list the closed reports.

## 4. Smallest change to the draft

- C1. `## What`: owner states become four: leaf (open or parked, any repo), open chart with age, no owner naming the last ended chart or the closed leaf, never charted. Delete the "fixed, still open" and "reopened" sentences, the pull sentence and the open-time close sentence.
- C2. `## What`: replace "(recorded only under autopilot)" with "under autopilot A closes them in its own handoff review and lists each close with its reason in CHART.md `## Autopilot`".
- C3. Criteria: drop 3. In 1, replace the two closed-leaf cases with one ("only closed leaves: no owner, naming the leaf"). Drop 2 if X2 is taken, and add to 1 that an ended chart's leftover reports print with that chart's name.
- C4. Criterion 5 gains the deletions D2 to D4 and the needs-sheet row kind from H2.
- C5. Design: `src/pull.ts` owned work shrinks to `closeCommand` text and seed removal in `closeSource`. The exclusion "no GitHub writes in tests" stays.
- C6. A human step outside this life, out of scope: the operator answering needs rows and running operator-only skills such as `/learn-issues`.
