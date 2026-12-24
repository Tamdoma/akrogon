# Design: taken-provenance-heading-forms

## Binding decisions, verbatim

### Signposts (issues/chart/taken-provenance-headings/forks/signposts.md), A under full autopilot

Options as recorded:

### 1 · Which error wins on an unclear heading: an answered fork shown open, or an open fork shown answered?
Research: better-than-training · src/status.ts `chartRow`, shapes.md fork shape ("partial answers stay under `## Findings`"), a fork file in another registered repo (`## Taken (Q1, Q2)`) and issues/chart/chart-markers-revisit/forks/signposts.md `## Taken` (operator 1a, keep when unsure), read 2026-12-19 · a decorated heading can scope a partial answer, and the operator chose "keep when unsure" this morning for the same records · made the error direction a signpost.
- 1a. Count unclear forms open; only known real forms count taken. Reason: never hides a question waiting on the operator; matches operator 1a. Cost: a few answered forks may still show open.
- 1b. Count any Taken-like heading with content as taken. Reason: recovers more answers. Cost: reopens the #218/#224 error, hiding a waiting question.

### 2 · Are records in any repo rewritten to fix the counts?
Research: operator · chart-markers-revisit signposts 2a ("leaving other repos' records untouched"), read 2026-12-19 · the operator ruled out rewriting records the same day · carried.
- 2a. No; read records as they are. Reason: operator 2a. Cost: the 2 placeholder files and 2 ended intakes stay as they are.
- 2b. Edit akrogon's own records only. Cost: none in akrogon are affected (scan: 0), so it changes nothing.

### 3 · When does this chart's leaf build relative to one-chart-reader?
Research: better-than-training · issues/open/chart-record-readers/one-chart-reader/state.yaml (implement), design.md Q1, Q3 and criterion 5 (`## Provenance (example)` is a decoy), read 2026-12-19 · the in-flight leaf replaces the taken predicate and `section()` this chart changes · made order a signpost.
- 3a. After it lands (`blocked-by`), building on its shared reader. Reason: actual dependency: the fix extends that leaf's predicate and section reader. Cost: waits for that leaf.
- 3b. Now, in parallel. Cost: two leaves editing the same functions to different rules; second to land rewrites.
- 3c. Fold into that leaf. Cost: changes a contract already in implement.

### 4 · Fix where: the reader, the writer rules, or both?
Research: better-than-training · shapes.md ("Append each explicit operator correction with its date" with no heading form; one Provenance block in the intake shape), u3's transcript evidence of explicit `- pending` writes, read 2026-12-19 · the writer text is silent on decorations and placeholders · made fix side a signpost.
- 4a. Both: the reader accepts the forms the writer rule names, and shapes.md names where dates, rounds and later sources go and forbids placeholders. Reason: removes the cause and the miscount. Cost: two surfaces.
- 4b. Reader only. Cost: writers keep inventing forms.
- 4c. Writer only. Cost: the existing miscounts stay.

### 5 · Chart order this session
Research: none needed; both charts are handed and independent.
- 5a. taken-provenance-headings first, then mental-model-page. Reason: needs no operator input beyond the page signposts; its leaf waits on one-chart-reader anyway, so handing it early costs nothing. Cost: none.
- 5b. mental-model-page first. Cost: none material.

Picks:


A's picks, full autopilot, 2026-12-19:
- 1a. Rejected 1b (hides waiting questions; against operator 1a of this morning).
- 2a. Rejected 2b (changes nothing; 0 akrogon records affected).
- 3a. Rejected 3b (two rules in one function) and 3c (edits a contract in implement).
- 4a. Rejected 4b (cause stays) and 4c (miscounts stay).
- 5a. Rejected 5b (no difference in cost; this order keeps the operator's chart last so their answer is in by then).

Account: 1a avoids hiding a question waiting on the operator; 2a avoids rewriting records the operator ruled untouched; 3a avoids two rules racing in the same functions; 4a avoids writers inventing the next form.

### Heading forms (forks/heading-forms.md), A under full autopilot

Options as recorded:

Decision record, A under full autopilot.

### Q1 · Which decorated `## Taken` headings open a Taken section?
Research: better-than-training · src/waiting.ts `forkTaken`/`headingTitle` at origin/main 4369e147 and a read-only scan of 1,681 fork files, read 2026-12-19 · only exact `Taken` counts; 4 files hold answers only under decorated titles, witnessed forms `Taken (<date>)`, `Taken, round N[ and M], <date> (operator, verbatim)`, `Taken (Q1, Q2)` · made the choice between exact, dated and listed forms.
- O1. Exact only. Reason: one form. Cost: 3 dated legacy answers stay unread (against signpost 4).
- O2. Plain, or one of the witnessed whole dated title forms: `Taken (<date>)` and `Taken, [round N[ and M], ]<date>[ (operator, verbatim)]`, date calendar-valid. Reason: reads every dated reply on disk and no decoy. Cost: a small grammar.
- O3. A date anywhere after `Taken`. Cost: `## Taken, partial <date>` would read taken (against signpost 1).
- O4. Also `Taken (Q1, Q2)`. Cost: a question-scoped heading is unclear; counts possibly partial answers.

### Q2 · What under `## Taken` is a placeholder, not an answer?
Research: better-than-training · the writing door's transcript and the scan (2 files with only `- pending`, no other placeholder wording), read 2026-12-19 · the door wrote `- pending` before any reply · scoped the word list.
- O1. A line whose whole trimmed text, after an optional `-` or `*` bullet, is the word `pending` (any case), outside fences, does not count; scanning continues for a later real answer. Cost: a literal one-word answer "pending" would read open (the accepted error, signpost 1).
- O2. Add `none`, `nothing`. Cost: no witness; real one-word answers read open.
- O3. No reader change. Cost: 2 forks keep hiding a waiting question (against signposts 1 and 4).

### Q3 · Which Provenance sections give a chart its sources?
Research: better-than-training · src/status.ts `provenanceSources`, src/waiting.ts `fieldLines` and a scan of 535 intakes, read 2026-12-19 · 507 hold one exact `## Provenance` before any `## Source`; 2 hold a later `Provenance <date>` / `Provenance (imported <date>)` after copied reports, 24 identities, each with a matching `## Source:` heading · made corroboration cheap and complete.
- O1. First exact field as today, plus every whole-title `Provenance <date>` or `Provenance (imported <date>)` field, an identity from those later fields counting only when the same intake has a `## Source: <identity>` heading; deduplicated per intake; in a Provenance-only reader, `section()` untouched. Cost: a later bare list with no copied report is missed.
- O2. Every exact or dated field without corroboration. Cost: a copied report's unfenced example creates an owner and blocks an import.
- O3. Change `section()` to merge fields. Cost: reaches Fog, the waiting line, prune protection and door-open's shell-run due checks.

### Q4 · How do doors write these records from now on?
Research: better-than-training · shapes.md fork shape and intake shape, SKILL.md `## Open` and `## Take`, read 2026-12-19 · neither shows the open fork form nor where dates, rounds, partial replies or later sources go · made the writer rule.
- O1. shapes.md fork shape block shows the open fork with no `## Taken` heading and no placeholder in any section; `## Taken` is written once, plain, when every material question is taken; dates, rounds and corrections are dated lines or `### ` subheadings inside it; a partial reply goes dated and verbatim under `## Findings`; the dated heading forms are named as read for older records only. Intake: one `## Provenance`; a later source gets one line under it, one identity per line with only a dated parenthetical after it, beside its appended dated `## Source` block. SKILL.md `## Open` and `## Take` point at these. Cost: text only, reaching doors at the next release.
- O2. Bless dated headings as a form to write. Cost: two forms forever.
- O3. Keep an empty `## Taken` heading on open forks. Cost: the blank field the door filled twice.

### Carries
- Signposts (forks/signposts.md `## Taken`): 1a unclear forms count open; 2a no record rewritten; 3a build on the landed reader; 4a fix reader and writer.
- Landed contract issues/closed/chart-record-readers/one-chart-reader/design.md: decoys `## Provenance (example)` and `## Waiting steps - examples` create nothing; seed heading stays inside Taken; fenced lines are content; `section()` first exact field.

Picks:


A's picks, full autopilot, 2026-12-19:
- Q1: O2. Signpost 1a and 4a: reads every dated reply on disk without opening unclear forms. Rejected O1 (leaves existing miscounts, against 4a), O3 (a dated partial heading reads taken), O4 (question-scoped headings are unclear; `(Q1, Q2)` stays a deliberate residual miss).
- Q2: O1. Signpost 1a. Rejected O2 (no witness) and O3 (hides waiting questions).
- Q3: O1. Evidence: all 24 witnessed identities pass, and the corroboration removes the copied-report false owner. Rejected O2 (false owners) and O3 (reaches shell-run due checks and prune).
- Q4: O1. Standing value removing over adding: one written form per field. Rejected O2 (two forms) and O3 (invites the placeholder).

Binding avoidance for the leaf:
- One shared calendar-date check (the one `lastEndMarker` uses), no second date regex; `sourcePattern` reused for identities.
- Recognition stays local to Taken and Provenance over the shared scanner; `headingTitle`, `section()`, `fieldLines`, Fog, the waiting line, prune protection and door-open due checks keep their landed behaviour.
- Fixtures: each witnessed dated Taken form counts; `## Taken (Q1, Q2)`, `## Taken, partial <date>`, `## Taken <invalid date>` and a prose line starting `## Taken` followed by a backtick count nothing; `- pending` (any case, `*` bullet) alone reads open, followed by a real answer reads taken, fenced `- pending` counts as content; a later dated Provenance with matching `## Source:` headings adds its identities; the same without a matching Source adds nothing; a copied report under `## Source:` holding an unfenced dated `## Provenance` with a `- GitHub:` line for an identity that has no Source heading of its own adds nothing; the landed fixtures (decoys, seed heading with and without body, fenced fake Taken, CRLF, empty-first-answered-second Taken) stay green unchanged; duplicates per intake count once while distinct charts each stay listed.
- tests/docs-links.test.ts stays green with the shape-block change.
- Seed-decision forks keep "An operator objection is a dated correction appended under `## Taken`".

### Correction after leaf review, A, 2026-12-19 (slots/merged/leaf-review-1.md), binding over the lines above

- Placeholder match is exact: a trimmed line equal to `pending`, `- pending` or `* pending`, any case, any spaces between bullet and word; any other text on the line reads as an answer. Title forms match exactly as listed in Q1 O2 (`round N` or `round N and M`, any digits), calendar-valid `YYYY-MM-DD`; a full-form seed heading stays inside a dated Taken section.
- Dated Provenance fields count anywhere in the file, with or without a plain field; an impossible date counts nothing; a field ends at the next unfenced level-1 or level-2 heading and is read like `section()` reads a field.
- "No second date regex" means one shared validity function taking year, month and day; each caller keeps its own `YYYY-MM-DD` capture, and `endDate` stays as it is.

### Split (forks/split.md), A under full autopilot

Options as recorded:

Decision record, A under full autopilot.
- O1. One leaf `taken-provenance-heading-forms` in akrogon covering #222, #223, #224: reader (Q1-Q3) and writer text (Q4), commands.md status row. Reason: the reader rules and writer text describe each other, one docs row and one date check; one review cycle. Cost: one leaf carries three reports.
- O2. Two parallel leaves: answers (#222, #224) and provenance (#223). Cost: two plan and review cycles for a small change; shapes.md and commands.md edited twice.

Picks:


A's pick: O1, issue `heading-forms`, leaf `taken-provenance-heading-forms`, sources #222, #223, #224, no blocked-by (the reader it builds on has landed, origin/main 4369e147). Rejected O2 (cost, standing value speed and price).

### Exclusions

- Signpost 5 (chart order) concerns the door session only.
- Provenance line forms with a comma or several identities are Tamdoma/akrogon#225, not this leaf; the reader keeps capturing one identity per line as today.

/home/ivan/.akrogon/current/skills/chart-issues/assets/standing-design.md

Interpretation for this leaf: the reader rules have one right answer, so criteria 1 to 3 are proven by kept small tests at the command boundary (`akrogon status --charts`, `--json`, `--reports` on temporary repos built with the existing test helpers in tests/status.test.ts). Criterion 4 is proven by the existing status, prune and door-open cases staying green unchanged; no new prune or door-open case is added. Criterion 5 is a recorded read-only run over the real registered repos (LESSONS 2026-09-13: scratch AKROGON_HOME only where the run writes; status writes nothing). Criterion 6 is skill and doc text, read by the reviewing seat; no test asserts its wording (LESSONS 2026-10-01). No paid or live run. LESSONS 2026-11-25 (split on every JS line terminator, test `\r`) holds through the shared scanner.

## Leaf architecture

- Owned surfaces: src/waiting.ts (`forkTaken`; the calendar-date validity check now inside `lastEndMarker`, extracted as one function taking year, month and day; one new export beside `section()` that reads the first exact field plus the dated Provenance fields and the unfenced `## Source: ` headings; exporting the private helpers `headingLevel`/`headingTitle` unchanged is inside ownership), src/status.ts (`provenanceSources`), tests/status.test.ts, skills/chart-issues/assets/shapes.md, skills/chart-issues/SKILL.md (`## Open`, `## Take`), docs/reference/commands.md (status row).
- Interfaces: `forkTaken(markdown): boolean` keeps its signature; it opens a Taken section at an unfenced level-2 heading whose trimmed title is `Taken` or matches one of the two dated whole-title forms with a calendar-valid date, and skips a line whose trimmed text, after an optional `-` or `*` bullet, is `pending` in any case, unless fenced. `provenanceSources(intake)` returns the deduplicated identities of the first exact `## Provenance` field plus those of later whole-title `Provenance <date>` / `Provenance (imported <date>)` fields that have a `## Source: <identity>` heading in the same intake; `sourcePattern` validates every identity.
- Consumers relying on changed state: `chartRow` (TAKEN in `--charts` and `--json`); `reportHolders` and `ownerText` (`--reports` owner and no-owner lines, read by the door's import skip in chart-issues SKILL.md `## Open` and handoff.md `## Left open`).
- Exclusions: `headingTitle`, `section()`, `fieldLines`, Fog, `hasWaitingSteps`/`waitingCharts`, `hasPruneProtection`, `lastEndMarker` results, door-open.ts and every record on disk stay as they are. docs/pictures stay unchanged.
- Open for the plan: the name of the new Provenance export, and whether criterion 5's file-level runs use a small script under the seat's $TMPDIR or `bun -e` calls into src/waiting.ts.
