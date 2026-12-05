# Design: signposts-full-shape

## Binding decisions, verbatim

### Seed decision: signposts round shape (#190) (issues/chart/signposts-format/forks/seed-decision-190.md)

## Operator decision (Ivan Juras, 2026-12-05)

Operator's words, verbatim: "Before I answer, this gives me an idea. Even during the signposts, I need you to, in addition to effects, give me all of the pitfalls that will be avoided if we take certain routes. I want this to be a really crucial part of the framework where you actually tell me what my decision will move towards in the future. Because eventually I want to do everything in semi-autopilot mode if possible. Can you seed it into the Akrogon after you consult with the consultants on how to do this in the most elegant way so that the signpost phase, the questions, gives me the whole picture overview and even creates diagrams by default for every signpost question I answer? Something that is very simple and easy for me to understand, where the weight of the decision is known to me."

Decided:
- Every signposts question shows, for each route, the pitfalls that route avoids, in addition to what it steers.
- Every signposts question shows what the decision moves the system towards in the future.
- The signposts round gives a whole-picture overview, simple and easy to understand.
- Every signposts question gets a diagram by default.
- The weight of each decision is shown to the operator.
- Each signposts diagram is a plain fenced code block: three backticks, no language tag, on every harness and model, not written for one tool (operator, same day: "2 no tag, that's what I wanted" and "I want to make sure it's model neutral, not for specifically claude code, so hree backticks it is").
- The signposts round keeps the full question shape at the operator's simple-words level: context, research line, options with the recommendation, the diagram, how to choose, pitfalls avoided, what it steers, the reply key and the challenge check; no separate legend for the diagram (operator, same day: "Remove the how to read the diagram part" and "ok this is the great format for the signposts, just make the diagrams easier to understand").
- The diagram adds what the words cannot: it draws what each option looks like in practice (a flow with where it stops, a layout, a before-and-after list, a timeline, a decision path), each drawing captioned with its option code, with the header line "affects N decisions in M charts"; it never repeats the option bullets, gains, risks or pitfalls, which stay in the text (operator, same day: "The diagram should be easier to understand visually if it adds the value, not just repeating the abcs.").

seed decision from Tamdoma/akrogon#190, taken at import on 2026-12-05, not asked, decided by ivanjuras

### Round shape: how each signposts question is printed (issues/chart/signposts-format/forks/round-shape.md)

Question:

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

Answer and reason:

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

Binding mechanisms named in that Taken (from its Findings):

- Drawing guidance (A,B,C,D): the drawing draws one of the five decided kinds (a flow with where it stops, a layout, a before-and-after list, a timeline, a decision path); plain keyboard characters at about 60 columns; three routes stacked when they do not fit side by side. The approved print shows all five kinds.
- All modes print the full shape, Full autopilot and mid-chart switch-on included (B,C).

### Research, record and autopilot follow-through (issues/chart/signposts-format/forks/records.md)

Question:

This round settles what changes around the round itself: who researches the signposts questions, what `forks/signposts.md` keeps, what a "same" re-offer prints, and how A's later Semi-autopilot picks use the per-route facts.

### 1 · How is the signposts research line produced?

SKILL.md `## Take` says "Research precedes every question except the signposts round, which has no research line". The decision locks a research line. SKILL.md `## Open` already runs "One consultant exchange adds missed angles first".

Research: better-than-training · SKILL.md `## Open` and `## Take`, questions.md `## Research`, read 2026-12-05 · the tier rule exists and the exemption is one clause · this made the change a removal.

- **1a (recommended)** Remove the exemption. The existing tier rule applies. The one existing pre-signposts exchange is the research exchange when peers are named, as questions.md `## Research` already says for every question; with no peers A researches alone. No second exchange or rebuttal.
- **1b** The research line cites intake and repo records only. Cost: a second research rule.

Pitfalls avoided: 1a avoids two research rules and a new step at session open.

### 2 · What does `forks/signposts.md` keep?

The record is copied verbatim into every chart of the session; after a handover fresh A reads only that file (handover.md). questions.md `## Research` wants each fork file's Findings to keep the research return; shapes.md marks `## Findings` optional for this record.

Research: better-than-training · shapes.md `## Chart records`, handover.md, read 2026-12-05 · map briefs point readers at `## Taken` and `## Needs` · this decided where the taken routes' traps must appear.

- **2a (recommended)** `## Question` keeps the round as printed, drawings included; `## Findings` keeps the research returns; the account under `## Taken` names, per answer, the traps the taken route avoids.
- **2b** Keep only the chosen route's drawing. Cost: a later correction to another route no longer has what the operator was shown.

Pitfalls avoided: 2a avoids handover amnesia, since fresh A reads the avoided traps in `## Taken`.

### 3 · What does a "same" re-offer print?

SKILL.md `## Open`: the latest earlier signposts record is offered as proposed answers.

- **3a (recommended)** Every question prints in the full shape, refreshed for this session's charts; the earlier answers show as the proposed picks. Never a stale drawing, chart count or authorization.
- **3b** A compact list of earlier answers. Cost: the operator answers without the routes' consequences, the failure #190 reports.

### 4 · How do A's later picks use the signposts' per-route facts?

autopilot.md paragraph 1: "A recommendation names the signpost that decided it."

- **4a (recommended)** The recommendation names the signpost option code that decided it (for example "per signpost 2a"). A pick that brings back a trap the taken route was shown to avoid says so in the fork's `## Taken` with its reason, and the pass-end line names it.
- **4b** No change. Cost: the round promises consequences no later record checks against.
- **4c** Also record it under CHART.md `- pick against recommendation:`. Cost: that line means a pick against the round's own recommendation, the opposite case (B C1, C, D).

Pitfalls avoided: 4a avoids a signposts promise that nothing records; it records only, so a fork's evidence can still outrank a trap foreseen before the map.

### 5 · Where does the needs sheet sit in a round this long?

SKILL.md `## Open`: the needs sheet travels with the round.

- **5a (recommended)** The opening paragraph says how many needs rows the sheet holds; the sheet prints after the last question, before the reply key.
- **5b** No rule. Cost: rows sit unseen below a long round.

### Carries

- Lock: forks/seed-decision-190.md `## Taken`.
- Related: forks/round-shape.md.

Answer and reason:

A's picks under Semi-autopilot, 2026-12-05:

- 1a. Reason: a removal, no new step; signpost 1a. Rejected: 1b.
- 2a, including C's `## Findings` addition to the template. Reason: B X2, a later correction needs what was shown; handover leaves fresh A only this file. Rejected: 2b. Standing dissent: C (copy size).
- 3a. Reason: #190's failure is answering without consequences. Rejected: 3b.
- 4a. Reason: one clause, records without forbidding. Rejected: 4b, 4c. Standing dissent: D (no change beyond the option code); C would put the reopened trap under a CHART.md label, which 4a leaves out as an added record line.
- 5a. Reason: one sentence keeps pending rows visible. Rejected: 5b.

Correction after the final-shape check, A's, 2026-12-05 (slots/final-check-B.md, -C.md, -D.md):

- 1a amended (C 4): SKILL.md `## Open` says the one pre-signposts exchange returns missed angles and research sources; the signposts exchange has no rebuttal pass; with no peers A researches alone.
- 2a amended (B P4, D F1): `## Question` keeps the print from the opening paragraph through the last question, the reply key and the challenge check; the needs sheet's rows live only in `## Needs`. The account under `## Taken` names the traps a taken route avoids only when the answer chose a printed route.
- 4a amended (C 5, D F1): the recommendation names the signpost option code when a printed option decided it; otherwise it names the signpost number and the operator's words, or the standing value that filled an unanswered signpost.
- 4a amended again (D, slots/leaf-review-D.md F2): when no signpost addresses the fork, the recommendation cites the evidence or standing value that decided it, with no signpost number.

### Proof: how the leaf shows the new round works (issues/chart/signposts-format/forks/proof.md)

Question:

This round settles what the leaf must show before it lands. The product is instruction text; what a door later prints is a model's work.

### 1 · Does the leaf run a real model to print one signposts round?

standing-design.md: a model's choice "is read, not tested, and never buys a paid call", and "the leaf states what stays unproven". The session signposts chose quality first (1a).

Research: better-than-training · standing-design.md standing lines, LESSONS.md lines of 2026-11-07, 2026-11-08, 2026-11-20, read 2026-12-05 · a print would need a named launch command proven at charting, an evidence path outside run-check's TMPDIR and a harness with no trust or keyring trap · this priced 1b.

- **1a (recommended)** No paid run. The implementer writes the guide's worked example round under the new rules (one question in full inside a four-backtick outer fence); the reviewing seat reads the rewritten rules and that example against each locked bullet of #190 and the approved print, records its reading in its review, and the leaf states that a live door print on each harness stays unproven until the operator's next door session after the release link.
- **1b** One recorded first print by a fresh agent on a second harness from the worktree files over a small fixture intake, read by the reviewer. Cost: one paid session plus a charting proof of the launch command before handoff.

How to choose: 1a unless a first print the operator sees must be observed before release.

Pitfalls avoided: 1a avoids a paid call bought for a model's choice and the run-check traps; a text matcher on model output is avoided in both.

### Carries

- Lock: forks/seed-decision-190.md `## Taken`.
- standing-design.md (installed /home/ivan/.claude/skills/chart-issues/assets/standing-design.md).

Answer and reason:

A's pick under Semi-autopilot, 2026-12-05: 1a. Reason: standing-design's written rule (a choice never buys a paid call by itself), price and speed; the reviewer still reads one first print, the worked example, against the locked bullets and the approved print. Rejected: 1b. Standing dissent: B and D (a print on a second harness is the smallest observation of "every harness and model"). Stays unproven: a live door print on each harness.

Correction after the final-shape check, A's, 2026-12-05 (slots/final-check-B.md, -C.md, -D.md):

- The worked example (B P5, C 1): question 1 prints in full; one plain line says questions 2 to 4 follow in the same shape and are left out of the page; the reply stays `1a 2a 3a 4a`.
- The standard (B P6, C 2): #190's decision and the fork picks govern; the approved print is the standard for register, part order and drawing style only. Where they differ (pitfalls per option code, steers entries naming decisions, header numbers matching the steers line, research tiers from questions.md `## Research`, the needs count in the opening paragraph) the picks win.
- Wording (D F2): the review is a reading of the rules and an authored example, not observed model output; every harness's live print stays unobserved until a door prints one, and a session shows only the harness and model it ran on.

### Session signposts (issues/chart/solo-leaf-implement/forks/signposts.md)

Excluded from this leaf: the session signposts steer the solo-leaf-implement work (worker use, memory reset, pilot) and have no home here, apart from 1a (quality first, ties to the simpler path), which the fork picks above already applied.

### Off route (CHART.md)

Excluded from this leaf: which of A's earlier picks are answered again after a mid-session signposts correction (a gap named by B, recorded only).

## Standing design

Installed path: /home/ivan/.claude/skills/chart-issues/assets/standing-design.md

Interpretation for this leaf: the product is instruction text and docs, so no code, test file or machinery is added. What a door prints under the new rule is a model's work: it is read, not tested, and buys no paid call (proof fork, 1a). The reviewing seat reads the rewritten rule against each `Decided:` bullet of #190, and reads the guide's worked example question, an example the implementer writes, against the rule; it records both readings in its review. The approved print (/home/ivan/Work/infra/akrogon/issues/chart/signposts-format/slots/approved-round.md, on the registered checkout; the chart folder is not in the leaf worktree) is the standard for register, part order and drawing style only; where it differs from the fork picks (pitfalls per option code, steers entries naming decisions, header numbers matching the steers line, research tiers from questions.md `## Research`, the needs count in the opening paragraph) the picks win. This is a reading of rules and an authored example, not observed model output. No count, keyword or text match on round output stands in for that reading. The existing `checks` (`format`, `test`, `typecheck`) prove what has one right answer: links and nested fences (`tests/docs-links.test.ts`), picture marks, alt text and forbidden markup (`tests/docs-pictures.test.ts`), em dashes and retired phrases in docs (`tests/docs-em-dash.test.ts`), and the seed-decision heading contract (`tests/chart-shapes.test.ts`). Stays unproven: a live door's signposts print on any harness; a later door session shows only the harness and model it ran on. The implementation report says so.

## Leaf architecture

Owned surfaces: the files and sections the brief's What names. Nothing under `src/`, `tests/` or `issues/` changes.

Literal interfaces kept:

- The diagram's first line is `affects N decisions in M charts` with the numbers filled in (#190 decision, quoted); "affects every decision in M charts" for an answer that steers every later pick, and "1 decision", "1 chart" for a count of 1 (round-shape correction, A's).
- The fence is three backticks with no language tag, opened and closed on its own line.
- Option codes stay `1a`, `1b` (questions.md: no other code scheme in a round); the INTAKE background's `S1` codes and `[1a] RECOMMENDED` captions are not adopted beyond "captioned with its option code".
- `forks/signposts.md` keeps a level-2 `## Taken` with a non-blank body: `src/status.ts` `chartRow` counts a fork taken on that, and `akrogon status --charts` must keep counting the signposts record.
- The seed-decision heading form in SKILL.md is unchanged (`tests/chart-shapes.test.ts` reads every "operator decision (" mention in SKILL.md).

Changed rules and their consumers:

- questions.md signposts paragraph: read by A at every signposts round (SKILL.md `## Open` points there). The paragraph becomes "the full shape, plus" the signposts-only parts; it keeps the unanswered, correction and conflict rules and the needs-sheet sentence as they are.
- questions.md round template and the paragraph starting "Every round uses this shape": read by A for every round. The drawing block in the template and the paragraph's "one fenced text block" become the plain three-backtick fence; the template's two-boxes drawing placeholder names the decided drawing kinds instead; "and none otherwise" stays for fork rounds and the paragraph points to the signposts paragraph, where a drawing is always present. The template's outer four-backtick `markdown` fence stays, since the drawing fence nests inside it.
- SKILL.md `## Take` first sentence: consumed by A before every round; the exemption clause is removed, nothing added.
- SKILL.md `## Open` signposts paragraph: "light shape" becomes the round's shape; the one pre-signposts exchange returns missed angles and research sources and has no rebuttal pass (questions.md `## Blind peer exchange` rebuttal stays for fork rounds); the earlier-record re-offer prints the full shape refreshed for this session's charts.
- shapes.md signposts record: consumed by every later chart of the session through the verbatim copy and by fresh A after a handover (handover.md).
- autopilot.md paragraph 1 and pass-end paragraph: consumed by A under Semi-autopilot and Full autopilot. Paragraph 1's list of rounds A writes in full gains the signposts round under Full autopilot; paragraph 2's echo of A's signposts picks in the first reply stays. The CHART.md `- pick against recommendation:` line is not used for a reopened signposts trap.
- questions.md sentence "The fork records the chosen option's avoidance mechanisms as binding decisions, carried into each affected leaf": stays for fork rounds; the signposts paragraph states that its avoided-trap clauses steer A's picks and are not copied into leaf designs.
- docs/guide/05-signposts.md and docs/pictures/signposts-round.svg: read by operators. Text copied from skill files loses its em dashes (`tests/docs-em-dash.test.ts`). The SVG's mark group contents are not edited; labels change, and the round card and the `viewBox` may grow, moving only the mark group's `translate` if the canvas grows (`tests/docs-pictures.test.ts` compares the mark group apart from its translate). No test catches a label outside its box: the implementer renders the picture with `rsvg-convert docs/pictures/signposts-round.svg -o <run scratch>/signposts-round.png` (installed at /usr/sbin/rsvg-convert) and looks at it; a seat that cannot view images checks each label's x position plus its character count times its font size times 0.6 against its box edge, and records which it did. The worked example's outer fence is four backticks so the inner three-backtick diagram does not close it.
- docs/guide/04 `### 2`: change only words the new round makes false. docs/guide/06: `## Semi-autopilot` gains one clause that each pick names the signpost that decided it (option code, or the operator's words, or the evidence when no signpost applies) and drops any word the new length makes false; `## Boundaries, records, and turning autopilot off` gains one clause that the pass-end line names a pick that brought back a trap the taken signpost route avoided (docs/reference/where-things-go.md `## When code changes`).
- docs/guide/05 worked example: the line standing for questions 2 to 4 names what they ask (the paid-services limit, the client timezone, the chart order); the challenge check, the account sentence and the reply cite only what the page shows or names, and `signposts-example.svg` keeps its labels.

Exclusions: no overview block beyond the opening paragraph (round-shape 5a, A's reading r1; the other reading, an added overview block, is not built). No rule forcing one separate picture per option (round-shape drawing correction, A's reading; the other reading is not built). No undo line as its own part. No change to the 4-to-7 count. No checker, test file or script. No change to which picks are re-answered after a signposts correction (Off route).

Reach: the change reaches doors only at the next release link; a door already open keeps the old round.
