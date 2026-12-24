# Heading forms: which Taken and Provenance headings count, what counts as an answer, and how doors write them

## Question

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

## Findings

Map batch notes f0, u1, z9 and rebuttal c2, j1 in slots/merged/map.md (this fork's questions were mapped blind by every seat, so the map serves as its notes batch). No standing dissent: every defended point in the rebuttal was carried.

## Charting proofs

- 2026-12-19 · `akrogon run-check --holder <chart>/direct --name status-charts -- sh -c 'cd /tmp && akrogon status --charts'` and the same with `--reports` · identity: local user, read-only · version: akrogon release 4369e147 (landed reader) · result: `check status-charts: 0`, `check status-reports: 0`, every registered repo listed (cwd outside any checkout) · cleanup: none needed · limits: the before side only; `--reports` prints only mirrored open reports, so the 24 later-Provenance identities change no printed row today.
- 2026-12-19 · read-only scans of every fork file (1,681) and INTAKE.md (535) of the registered repos, map batch f0 and z9, rebuttal c2 · result: forms and counts quoted under `## Question` · limits: file classifications, not command output.

## Taken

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

Correction after leaf review, A, 2026-12-19 (slots/merged/leaf-review-1.md), binding over the lines above

- Placeholder match is exact: a trimmed line equal to `pending`, `- pending` or `* pending`, any case, any spaces between bullet and word; any other text on the line reads as an answer. Title forms match exactly as listed in Q1 O2 (`round N` or `round N and M`, any digits), calendar-valid `YYYY-MM-DD`; a full-form seed heading stays inside a dated Taken section.
- Dated Provenance fields count anywhere in the file, with or without a plain field; an impossible date counts nothing; a field ends at the next unfenced level-1 or level-2 heading and is read like `section()` reads a field.
- "No second date regex" means one shared validity function taking year, month and day; each caller keeps its own `YYYY-MM-DD` capture, and `endDate` stays as it is.

