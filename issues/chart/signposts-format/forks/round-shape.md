# Round shape: how each signposts question is printed

## Question

This round settles how the door prints one signposts question so it meets the #190 decision. The decision fixes the parts. These questions settle what the decision leaves open: what the weight count counts, where the new per-route facts sit, which fence fork rounds use, how many questions a round holds, and what "whole-picture overview" means.

### 1 · What do the two numbers in "affects N decisions in M charts" count?

The round runs before any map, so no fork files exist yet. Evidence: SKILL.md `## Open` ("before any map"); the approved print (slots/approved-round.md) shows "affects 9 decisions in 5 charts" over a Steers line naming 5 items, so the header and the text it summarizes disagreed.

Research: better-than-training · slots/approved-round.md, read 2026-12-05 · the header numbers had no rule and did not match the Steers line · this made a counting rule a question.

- **1a (recommended)** N is the number of distinct later decisions named on that question's "what it steers" line, each naming its chart; a decision shared by two charts counts once. M is the number of distinct charts those entries name. The operator can count both from the line under the drawing.
- **1b** N is the door's estimate of future forks. Cost: a guess printed as a fact.
- **1c** M is the session's whole chart count. Cost: the header names charts the line does not.

How to choose: 1a unless the operator wants a forecast, which no record can support before the map.

Pitfalls avoided: 1a avoids an invented number, because the count is of text printed beside it; 1a and 1c both avoid a forecast the map later contradicts.

### 2 · Where do each route's future direction, its avoided pitfalls and its undo cost sit?

The decision lists the parts and adds no new one. Evidence: seed-decision-190.md `## Taken`, part list; questions.md template, option bullet "what happens if you pick this ... and its cost if it carries one".

Research: better-than-training · questions.md top section and slots/approved-round.md, read 2026-12-05 · the approved print kept costs in bullets and listed pitfalls in one line per question · this placed each fact in an existing part.

- **2a (recommended)** Future direction goes in each option bullet: what happens, and where that route leads after this session. Undo cost goes in the bullet as its cost only when reversal is costly, naming who must change what. Avoided pitfalls stay one `Pitfalls avoided:` line with one clause per option code; a shared trap is stated once with both codes; a risk the route accepts is its cost, not a prevention.
- **2b** Undo cost goes in How to choose. Cost: How to choose prints only when options trade off, so the cost disappears from some questions.
- **2c** A separate undo line per option. Cost: a part the decision did not list.

How to choose: 2a unless reversibility is the main thing separating the options, which How to choose then says.

Pitfalls avoided: 2a avoids a new part and five-clause filler on free choices; the per-code clauses meet "for each route".

### 3 · Do fork rounds switch to the plain three-backtick fence too?

The decision locks the plain fence for signposts diagrams, for the reason "model neutral, not for specifically claude code". The fork-round template in questions.md uses a `text`-tagged fence 20 lines above the signposts paragraph.

Research: better-than-training · questions.md top section, read 2026-12-05 · one file would hold two fence styles · this made the scope a question.

- **3a (recommended)** One fence rule for every round: plain three backticks, no tag. Drawings in fork rounds stay conditional as today.
- **3b** Signposts only. Cost: A copies the nearer template and prints a tagged fence in a signposts round.

How to choose: 3a, since the operator's reason is not specific to signposts.

Pitfalls avoided: 3a avoids copying the wrong fence by proximity.

### 4 · Does the 4-to-7 question count change?

questions.md asks four to seven questions. Each is now several times longer. The session instruction asks that signposts "cover everything, all of the directions".

Research: better-than-training · questions.md signposts paragraph and the approved print (7 questions), read 2026-12-05 · the operator read and answered a 7-question full-shape round · this kept the count a choice.

- **4a (recommended)** Keep four to seven, unchanged.
- **4b** At most seven, no floor. Cost: a door may skip a material direction in the one round the operator answers under Semi-autopilot.

Pitfalls avoided: 4a avoids weakening coverage the operator asked for; filler is already excluded because each question must change several picks where evidence cannot settle it.

### 5 · What is the "whole-picture overview"?

The decision says the round "gives a whole-picture overview, simple and easy to understand". Two readings: (r1) the opening paragraph plus the full shape on each question; (r2) an added overview block.

Research: better-than-training · slots/approved-round.md, read 2026-12-05 · the approved print had an opening paragraph and no overview block, and the operator called it "the great format" · this supports r1.

- **5a (recommended)** r1: the opening paragraph states what the round sets, how many charts it covers and what stays in force, then the questions.
- **5b** r2: add one overview block. Cost: a part the approved print did not have.

Pitfalls avoided: 5a avoids a block that repeats the questions.

### Carries

- Lock: forks/seed-decision-190.md `## Taken` (whole).
- Session signposts: forks/signposts.md `## Taken` (1a quality first, ties to the simpler path).
- Evidence: slots/approved-round.md (the print the operator approved).

## Findings

Blind map returns used as fork notes (door's reading, slots/map-merged.md header); rebuttals slots/map-rebuttal-B.md, -C.md, -D.md.

- Q1: 1a (A,B,D), with D's refinement that a decision in two charts counts once; C proposed 1c; B rebuts 1c (X1).
- Q2: future direction in the bullet (A,B,C,D). Undo: conditional, in the bullet's cost (B,D; B M2 and D rebuttal: not every bullet); C rebuts for How to choose; A first proposed a separate line. Pitfalls: one line, per-code clauses (B,C,D).
- Q3: 3a (A,B,C); D rebuts for 3b ("each signposts diagram" scopes the decision).
- Q4: B proposed no floor; D rebuts: keep 4 to 7 unless a case shows filler.
- Q5: B named both readings and read r1.
- Drawing guidance (A,B,C,D): the drawing draws one of the five decided kinds (a flow with where it stops, a layout, a before-and-after list, a timeline, a decision path); plain keyboard characters at about 60 columns; three routes stacked when they do not fit side by side. The approved print shows all five kinds.
- All modes print the full shape, Full autopilot and mid-chart switch-on included (B,C).

## Taken

A's picks under Semi-autopilot, 2026-12-05:

- 1a. Reason: the header can then be checked against the line under it; signpost 1a (quality first). Rejected: 1b (a guess shown as fact), 1c (header names charts the line does not, B X1). Dissent: C held 1c in its map, not in its rebuttal.
- 2a. Reason: no new part, matches the approved print; undo text only where it changes the choice (D, B M2). Rejected: 2b (How to choose is conditional), 2c (new part). Standing dissent: C prefers undo in How to choose.
- 3a. Reason: one rule in one file, the operator's reason is not signposts-specific; simpler path under signpost 1a. Rejected: 3b. Standing dissent: D (the decision names only signposts diagrams).
- 4a. Reason: no change is the smaller diff and the operator asked for coverage. Rejected: 4b. Standing dissent: B (a floor can force filler).
- 5a, A's reading r1 of "whole-picture overview"; the other reading r2 (an added overview block) is named here and in the pass-end line. Reason: the approved print. Rejected: 5b.

Binding mechanisms carried into the leaf: the drawing guidance and all-modes line under Findings; the counting rule of 1a; the placement rule of 2a.

Correction after the final-shape check, A's, 2026-12-05 (slots/final-check-B.md, -C.md, -D.md):

- 1a amended (B P1, C 3): when the answer steers every later pick, the header reads "affects every decision in M charts", M being the session's charts it applies to; a chart-order or drop question names the charts on its steers line; a count of 1 reads "1 decision", "1 chart".
- Drawing guidance amended (B P2): A's reading of "each drawing captioned with its option code" is that a question may draw one picture per option or one shared picture whose differing parts each carry their option code, a part shared by all options drawn once, as the approved print did in its questions 2, 4 and 5. The other reading, one separate picture per option always, is named here and in the pass-end line.
- 2a amended (B P7): for the signposts round, `Pitfalls avoided` holds one short clause per option code and may print one bullet per clause; the fork round's "one or two sentences" limit does not apply to it.
- Binding scope (B P3): the signposts round's avoided-trap clauses steer A's later picks under autopilot.md; they are not binding decisions copied into leaf designs, unlike a fork round's avoidance mechanisms.
- All-modes line made concrete (C 6): autopilot.md's list of rounds A writes in full includes the signposts round under Full autopilot.
