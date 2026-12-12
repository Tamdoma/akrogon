# Design: final-contract-looks

## Binding decisions, verbatim

### Operator decision (Ivan Juras, 2026-12-12), seed decision from Tamdoma/akrogon#202

The operator, after the tests below: "Yes, this should be the solution. Make it the operators' choice."

Decided:

- D1. Consultants check the final leaf files, the ones that will be handed off, not only the drafts. After a fix to those files, every task the fix touches is checked again before handoff. (This is the fix for #200.)
- D2. Every consultant slot gets the same review instruction: today's implementer reading (`shapes.md:431`: each criterion can be fulfilled within its task and dependencies, cross-leaf promises have an owner, binding decisions have a home, and what would make the builder guess, build something wrong, be unable to prove a criterion, or mix up a person, message or money). No cap on the number of findings and no word limit, each slot in a fresh context. The number of slots stays the operator's (one or more, same model with fresh context allowed). More fresh slots is the lever that measurably finds more.
- D3. The door checks each returned finding against the whole task, not only its quoted line, before changing a contract, and keeps a finding that only one slot reported.

Not in scope: a new or longer review prompt, giving each slot a different question or role, debate between slots, and voting findings out.

Done when: the chart-issues leaf-writing step names the final-file check with the recheck after fixes, the review instruction and its no-cap rule, and the door's per-finding check, and a chart run with any number of consultants follows it.

seed decision from Tamdoma/akrogon#202, taken at import on 2026-12-12, not asked, decided by ivanjuras

### Signposts

Operator, 2026-12-11: "1a - but there has to be a limit | 2 - slot a charter decides, but it needs to be a fair and balanced decision, taken with care as a systems thinker, predicting the best path down the line from all angles | 3a | 4 - if 198 is nothing, delete it"

- 1a: consultants look again after a fix, up to a limit. Foreclosed: one last look and then handoff.
- 2: the charting agent decides each disagreement, and an overruled finding is written into the task so the builder sees it. Foreclosed: the handoff stops until every consultant agrees.
- 3a: consultants review only the real files. Foreclosed: early notes and then the real files.
- 4 does not belong to this leaf: Tamdoma/akrogon#198 is a dated reading the charting agent does on 2026-12-21.

### Limit and recheck

A's pick under full autopilot, 2026-12-12, not operator words, joining signposts 1a ("there has to be a limit") and 2 ("slot a charter decides") with D1 (every task a fix touches is checked again before handoff): at most three checks per chart. Before the third, A fixes every finding the task shows right. After the third, A makes no more fixes: each finding A agrees with goes into the design of every leaf it touches, under `## Held disagreements

### Fresh context

A's pick under full autopilot, 2026-12-12, not operator words: door-created consultants restart with an empty context before each leaf-review check, using the restart steps under `## Open`, because D2 asks for a fresh context. Supplied consultants keep the standing rule that they are never moved, killed or restarted, so they read as given, and each leaf-review brief says whether its peer is fresh: a supplied peer counts as fresh only when the operator said so. Foreclosed: restarting or clearing a supplied terminal.

### Sources

Tamdoma/akrogon#200 is this leaf's source. Tamdoma/akrogon#202 is withheld: its Done when ends "and a chart run with any number of consultants follows it", which only a run after the release can show, so the door closes it after that reading (`assets/shapes.md`, the withheld-report exception).

The standing design lines are at /home/ivan/.claude/skills/chart-issues/assets/standing-design.md. For this leaf: the product is instructions a thinking agent follows, so the proof is the reviewing seat's reading, recorded in its review. No test, no wording assertion and no paid run.

## Held disagreements

- Not a decision, the decision stands. Against the fresh-context pick: D2 says each slot reads in a fresh context, and a supplied consultant keeps its earlier work. Consequence: a check by supplied consultants is weaker than the one #202 measured. Raised by C and E at leaf review 1. Overruled by A at leaf review 1 on 2026-12-12: restarting a terminal the operator supplied breaks a standing operator rule, and the operator can supply fresh terminals or ask the door to create them. Each brief says whether its peer is fresh.


- Not a decision, the decision stands. Found at the last check (leaf review 3, slots B, C, D, E) on 2026-12-12, agreed by A and not fixed in these files. The builder settles each in the built text within this leaf's decisions, and the reviewing seat checks it:
  1. `### Limit and recheck` is cut off after "under `## Held disagreements". Its lost ending: "as found at the last check, and the files are copied as checked. Nothing unchecked is handed off and no chart waits. Reason: the one measured case ended at its third look (INTAKE.md F6), and the operator said of the extra cost "This is worth it" (2026-12-11). Proposed by E at leaf review 2. Foreclosed: no limit, which can loop without end (C, E); a wait for the operator at the limit, which signposts 2 forecloses (E); the earlier pick of two looks with an unchecked fix copied, which D1 forbids." (B, C, D, E)
  2. The new `## Handoff` paragraph says what an entry found at the last check means: the builder settles it within the leaf's decisions in its plan, and the reviewing seat checks it. (E)
  3. A finding at the last check that an existing refusal covers (a missing grant or approval, a failed collision or preflight check, a decision that cannot be written or proven) still refuses the handoff, and the chart waits for the operator, under autopilot with one `akrogon notice --attention`. No fourth check follows from it. (C, E)
  4. The direct-route clause says: step 1 writes the files in `issues/open/`, the peers check them there before `akrogon direct` runs, nothing is copied, and the leaf-review brief says what the command will put in `state.yaml`. The copy sentence is for the lifecycle route. (D, E)
  5. The sentence "`akrogon status` cannot see drafts without `state.yaml`" stays unchanged, because direct-route files in `issues/open/` are such drafts. (E)
  6. The `questions.md` paragraph carries the freshness rule: a supplied peer counts as fresh only when the operator said so. (E)
  7. "Found after the last check" reads "found at the last check" in every text. (E)
  8. Criterion 3 covers both new states: overruled by A, and found at the last check. (B, E)
  9. The picture's `<desc>` and alt text name the order: consultants check the task files, every task a fix touches is checked again, and the checked files are copied with `state.yaml` last. (C)
  10. "the `## Asking` rule" in Not in this leaf means the paragraph that opens "Asking:" under `## Blind peer exchange`. (E)
- Not a decision, the decision stands. Against the fresh-context pick, again: a check by supplied peers only does not meet D2 even when recorded. Raised by C at leaf review 3. Overruled by A on 2026-12-12: the brief records freshness for every peer, which is what this leaf can do without restarting an operator's terminal; whether a run met D2 is read from those records.

## Leaf architecture

Owned: `skills/chart-issues/SKILL.md`, `skills/chart-issues/assets/shapes.md`, `skills/chart-issues/assets/questions.md`, `docs/guide/04-a-charting-session.md`, `docs/guide/08-hand-off.md`, `docs/pictures/hand-off-review.svg`.

The texts below are the contract. Wording may change only where the reviewing seat finds the meaning kept.

`skills/chart-issues/SKILL.md` `## Handoff`: the paragraph that opens "When peers are named, leaf writing is a mandatory exchange" is replaced whole by:

> When peers are named, leaf writing is a mandatory check of the exact files, after approval and before any handoff write. A writes every file it will hand off to the scratchpad, the owner index and each `state.yaml` the door writes included, and runs the audit, the collision and preflight checks and the presence check below on them; on the direct route the checked files are the ones step 1 writes and the brief says what `akrogon direct` will put in `state.yaml`. Each peer still active then reads every file of each task under check, with the leaf-review brief in questions.md: a door-created peer in a fresh context, a supplied peer as given. A checks each returned finding against the whole task, not only the line it quotes, before changing a contract, and judges a finding only one peer reported like any other. A settles each disagreement fairly and with care, as a systems thinker weighing every side and where each choice leads down the line, within the chart's taken decisions: a finding against a seed decision or an operator answer follows the finding rule in `## Take`. A fixes every finding the task shows right, in the same files. After any fix, whatever forced it, A runs those checks again and the peers check every touched task again the same way. A task is touched when its files or its owner index changed or when it names a changed task or that task's output, and a task in doubt counts as touched. A fix that changes the tree, scope, grants or seats shown at the handoff review goes back to that review first. A chart gets at most three checks. After the third, A makes no more fixes: each finding A agrees with goes into the design of every leaf it touches, under `## Held disagreements`, as found after the last check. A finding A overrules because it disagrees with a choice A made goes there too, with A's reason. Writing these entries is not a fix. Every other finding, one the task shows wrong, stays in its return file under `<chart>/slots/`. A check that no peer is left to read waits for the operator, under autopilot with one `akrogon notice --attention`. The checked files are copied unchanged into `issues/open/`, state last and prerequisites before dependents.

`skills/chart-issues/SKILL.md` `## Handoff`, the sentence "`akrogon status` cannot see drafts without `state.yaml`, so this is the pre-handoff presence check": "drafts without `state.yaml`" becomes "scratchpad drafts".

`skills/chart-issues/SKILL.md` `## Open`, the sentence that opens "When the operator asks for consultants without naming terminals": "the door creates them" becomes "the door creates as many as the operator names, the same harness and model more than once included". After the sentence that opens "Door-created consultants restart with an empty context when the door enters a chart", a new sentence: "They also restart before each leaf-review check in `## Handoff`, so each check reads in a fresh context."

`skills/chart-issues/assets/shapes.md` `## Preflight and validation`: the sentence that opens "Read the briefs as an implementer" keeps its words and gains, before its full stop, ", and name what would make the builder guess, build something wrong, be unable to prove a criterion, or mix up a person, message or money". A new sentence follows it: "That sentence is the implementer reading, and it is the one review instruction every peer gets at leaf review ([SKILL.md](../SKILL.md#handoff)), quoted whole and alone." The rest of the paragraph stays A's audit and is never sent to peers. The sentence that opens "Write the leaf files and immediate-child indexes directly at the registered root" becomes "Copy the checked leaf files and immediate-child indexes to the registered root, or write them there when no peer is named."

`skills/chart-issues/assets/shapes.md`, the design template's `## Held disagreements` line: the state list becomes "kept by the operator on <date>, unanswered, overruled by A at leaf review on <date> with A's reason, or found after the last check on <date>, agreed by A and not fixed". The sentence after the template that opens "`## Held disagreements` holds each finding against a decision" gains ", and the leaf-review findings SKILL.md `## Handoff` sends there".

`skills/chart-issues/assets/questions.md` `## Blind peer exchange`, after the paragraph that opens "Every peer task", a new paragraph:

> A leaf-review brief is written per peer and per check as `leaf-review-<n>-brief-<X>.md`, returning `leaf-review-<n>-<X>.md`, `<n>` counting the chart's checks. It holds the implementer reading from shapes.md `## Preflight and validation`, quoted whole, as its only review instruction; the absolute path of every file of each task under check; as context only, the absolute paths of the tasks those tasks name, of the reports in their sources and of the surfaces they change; whether the peer is fresh; and the reading rule. It asks for every finding on the tasks under check, each with its file and section, what is wrong, the evidence and what the builder would do wrong. It sets no cap on findings, no word limit and no role.

`docs/guide/04-a-charting-session.md`: in the paragraph that opens "You can either point the charting agent", "whenever you enter a new chart" becomes "whenever you enter a new chart and before each check of the task files". The sentence "Consultants also review the draft task contracts as builders right before final hand-off." becomes "Consultants also check the exact task files before hand-off, each with the same review instruction, and check again every task a fix touches."

`docs/guide/08-hand-off.md`: the paragraph that opens "If consultants are active, once you approve the review" says, in the guide's words, criterion 1's order: the charting agent writes the real files, each consultant checks them with the same instruction and no limit on findings, consultants the charting agent started begin each check with a clean conversation, the charting agent checks each finding against the whole task and fixes the files, every task a fix touches is checked again, after the third check the charting agent fixes nothing more and writes what is left into the design, overruled findings go there too, and the checked files are copied with `state.yaml` last. In the picture's alt text, "consultants review the drafts, the final contracts are written" becomes "consultants check the task files, the checked files are copied".

`docs/pictures/hand-off-review.svg`: the `<desc>` matches that alt text, and the label "if active, review drafts" becomes "if active, check the files".

The guide uses its own words ("charting agent", "consultant", "task") and no em dashes.

Not in this leaf: a new or longer review prompt, a different question or role per consultant, debate between consultants, voting findings out (all #202 Not in scope); the fork exchange rules in `assets/questions.md`; `assets/autopilot.md`; the direct route steps; charts with no consultants, which keep today's handoff. The `## Asking` rule needs no change: a restart passes the task through `akrogon seat --task`.

The change reaches charting agents at the next release link.
