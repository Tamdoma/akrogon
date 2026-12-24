# Merged: map

Batch map, notes f0, u1, z9 (relabelled 2026-12-19, A's note among them), on akrogon origin/main 4369e147. The body names no seat letter, model or harness of its writer. Other repos appear as counts only.

## Traced causes
- #222: `forkTaken` (src/waiting.ts) enters a Taken section only at the exact title `Taken`; decorated titles never count (f0, u1, z9). Callers: `chartRow` → `status --charts` and `--json` only; nothing decides from TAKEN (f0, z9). Writer cause: shapes.md and SKILL.md `## Take` say corrections are dated but not where the date goes, and give a multi-round fork no place for each reply (f0, u1). Corpus: 4 fork files with only decorated answers in 3 other repos; 7 more beside a plain answer; one wrapped prose line starting `## Taken` (f0, z9). akrogon 0.
- #223: `fieldLines` returns the first exact field only, so a later `## Provenance <date>` / `## Provenance (imported <date>)` is skipped twice (f0, u1, z9). Callers: `provenanceSources` → `reportHolders` → `--reports`, read by the door's import skip and `## Left open` (f0, u1, z9). Corpus: 2 handed-off intakes in one other repo, 24 identities; none currently mirrored open, so no printed row changes today (z9). Writer cause: one Provenance block in the intake shape and no home for a later source's line (f0, u1, z9). The habit that already reads right: a dated parenthetical after the identity under the first heading, over 100 lines (f0).
- #224: the writing door filled empty template sections with `- pending` at round time (Findings and Taken), under No autopilot; no stated reason in its transcript; last full read of shapes.md days and many compactions earlier (f0, u1, z9). Invited by: the fork shape shows only the answered file; two sentences imply different open forms; `pending` and `- none` are marker words elsewhere in the records (f0, u1). Corpus: open forks with no Taken 15, empty Taken 2, `- pending` only 2 (f0).

## Options per question, with A's leaning
Q1 decorated Taken:
- Exact only, legacy decorated forks stay open (safe error per signpost 1) (u1). Cost: contradicts A's own signpost pick 4a, which rejected leaving existing miscounts.
- Plain, or `Taken` then a comma, space or `(` and a calendar-valid date in the title (f0 O1). `(Q1, Q2)` stays open; prose line creates nothing. Reuses the date check `lastEndMarker` has. Cost: a dated partial heading would read taken, so the writer rule must keep partial replies out of headings.
- A closed list of witnessed families, including `(Q1, Q2)` (z9 O1). Cost: each new form is a code change; counts a scoped partial answer.
- A's leaning: f0 O1.
Q2 placeholder:
- Whole trimmed line after an optional bullet is one placeholder word; `pending` plus `none`/`nothing` (f0 O1); exact `- pending` only (z9 O1); reader unchanged (u1 3b, rejected by signpost 4a).
- A's leaning: whole line, optional `-`/`*` bullet, the single word `pending`, case-insensitive. `none`/`nothing` not carried: no witnessed case, and a one-word real answer would read open with no evidence it is needed.
Q3 Provenance:
- Every exact `## Provenance` field plus dated titles, merged, duplicates dropped per intake, in a provenance-only reader; `section()` untouched (f0 O1). Corroborate later lists with matching `## Source` blocks (z9 O1). Exact only (u1). Change `section()` for all fields (f0 O2, rejected: reaches Fog, waiting line, prune protection and door-open due commands).
- A's leaning: f0 O1 with the same date test as Q1; union per intake, not globally (z9).
Q4 writer:
- Shape block shows the open fork with no `## Taken`; one plain `## Taken` when every material question is taken; dates, rounds, corrections as dated lines or `### ` subheadings inside; partial replies dated under `## Findings`; dated headings named as read for old records only (f0, u1, z9). Intake: one `## Provenance`; later sources as lines under it with a dated parenthetical; dated `## Source` blocks still appended (f0, z9).
- A's leaning: carried as stated.
Split:
- One leaf (f0): reader and writer text describe each other, one commands.md row, one shared date check. Two leaves (z9): two independent outcomes.
- A's leaning: one leaf (fewer moving parts and one review cycle for a small change).

## Pitfalls with removals
- Dated partial heading read as taken: writer rule sends partial replies to Findings (f0, z9).
- Placeholder list growth: open form shown in the shape block, which a door copies after compaction (f0).
- Landed fixtures must stay green: `## Provenance (example)` and `## Waiting steps - examples` create nothing, seed heading rules, fenced fake Taken, CRLF (f0, z9).
- tests/docs-links.test.ts reads heading lines in skill text, fenced templates included; check before writing heading examples into shapes.md (f0).
- Seed-decision forks: "An operator objection is a dated correction appended under `## Taken`" stays true (f0, z9).
- Recognition stays local to Taken and Provenance over the shared scanner; `headingTitle`, `section()`, `fieldLines` unchanged for other fields (f0, z9).

## Not carried
- u1 exact-only for Q1 and Q3: ground: A's signpost pick 4a rejected leaving existing miscounts.
- z9 closed families including `(Q1, Q2)`: ground: a question-scoped heading is a partial answer, and signpost 1 counts unclear forms open.
- z9 Source-block corroboration for later lists: ground: an extra moving part; the decoy case it guards (a copied report holding a dated Provenance heading) has no witness, and the date requirement already excludes `(example)`.
- f0 `none`/`nothing` placeholder words: ground: no witnessed case.
- f0 O2 / section-wide merge: ground: reaches door-open's shell commands and prune.
- z9 two leaves: ground: cost; one review cycle, shared docs row and date check.

## Different mechanism found
- `provenanceSources` drops identities followed by a comma (`<identity>, moved to ...`, lists of several identities): 20 identities in 5 ended intakes of one other repo; 13 more `## Source` blocks with no provenance line (f0). A line rule, not a heading rule: to be filed. The writer sentence "one identity per line, only a parenthetical after it" belongs to Q4's paragraph (f0).

## Positions that differ
- Q1: exact only (u1) vs dated title (f0) vs closed families (z9).
- Q2: word list size.
- Q3: corroboration (z9) vs date titles alone (f0).
- Split: one leaf (f0) vs two (z9).

## Rebuttal: map-rebuttal (2026-12-19, returns c2, j1)
- c2 D1, Q3 (do not merge repeated exact `## Provenance` fields; 0 of 535 intakes hold a second exact one; a copied report's unfenced exact heading would create owners): carried. Outcome: first exact field as today plus whole dated titles only.
- c2 D2, Q3 (state the residual exposure; add a fixture pinning it): carried as a fixture.
- j1 Q1 (match whole dated titles, not a date anywhere; `## Taken, partial <date>` must stay open; `(Q1, Q2)` is a deliberate residual miss, not proof of a partial answer): carried. Outcome: the witnessed whole-title families only.
- j1 Q1 corpus correction (the prose fragment is among the seven, not an eighth): carried.
- j1 Q3 (later lists count only when corroborated by a matching `## Source: <identity>` heading in the same intake; whole dated forms only; a Source heading alone never adds an identity): carried. A's earlier not-carried ground ("an extra moving part, no witness") is withdrawn: the check is one lookup per identity and removes the false-owner exposure; all 24 witnessed identities pass it.
- Both: no disagreement with Q2, Q4, split (one leaf), pitfalls and filing the line-rule mechanism separately.
