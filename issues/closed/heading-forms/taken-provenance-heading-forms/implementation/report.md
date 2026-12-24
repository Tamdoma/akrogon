# Implementation report: taken-provenance-heading-forms

Base: 4369e14710096e256c11154d389d7a8bd462ce3b (origin/main at both refreshes; no rebase moved the branch)
Head: 721c34e783ddb7794bf582f514c4fcb6eb9cf035
Branch commits: eef8635e (planning tests, with Test-Change trailer), cadbc2b9, 721c34e7

## Changed files and reasons

- `src/waiting.ts`: `takenTitle()` accepts plain `## Taken`, `## Taken (<date>)` and `## Taken, [round N[ and M], ]<date>[ (operator, verbatim)]` with a calendar-valid date; `forkTaken` skips a lone unfenced `pending`/`- pending`/`* pending` placeholder (any case, spaces after the bullet required) and keeps scanning; one shared `calendarDate(year, month, day)` now backs `lastEndMarker`, Taken titles and Provenance titles; new `provenanceLines()` beside `section()` returns the first exact Provenance field plus dated-field GitHub lines whose identity has an unfenced `## Source: <identity>` heading in the same intake. `section()`, `fieldLines`, Fog, waiting and prune readers unchanged.
- `src/status.ts`: `provenanceSources` reads `provenanceLines()` and deduplicates identities per intake, keeping GitHub extraction and `sourcePattern` there.
- `skills/chart-issues/assets/shapes.md`: fork shape states the open fork has no `## Taken` heading, the one plain `## Taken` is written once only when every material question is taken, dates/rounds/corrections are dated lines or `### ` subheadings, partial replies go dated under `## Findings`, placeholders are forbidden in fork sections (needs-row statuses, shape-asked `- none`, `not stated`, and the shape-asked `pending map by fresh A (<seed path, legacy path or operator note reference>)` line excepted), dated Taken/Provenance headings are legacy-read only, signposts block is the answered form, and intake has one `## Provenance` with later sources as one-identity dated-parenthetical lines. Seed-decision text keeps the dated-correction-under-`## Taken` line.
- `skills/chart-issues/SKILL.md`: `## Open` import paragraph states the one-Provenance/later-source line rule; `## Take` points at the plain-Taken rule and dated corrections inside it.
- `docs/reference/commands.md`: status row states the dated Taken forms and decoys, the pending placeholder rule, and the dated Provenance corroboration and dedupe rules.
- `docs/guide/04-a-charting-session.md`, `docs/pictures/chart-records.svg`: fork-file line qualified to "settled answer when taken" / "answer when taken" (docs-check fix F4 below).

No record on disk was rewritten. No test file was changed by this seat; the planning test commit eef8635e already carries its `Test-Change:` trailer.

## Proof results

Criteria 1-3 (kept tests added by planning, red on base per plan.md red run):
- Command: `akrogon run-check --name taken-prov-targeted2 -- bun test --timeout=120000 ./tests/status.test.ts --test-name-pattern=taken-provenance-heading-forms`
- Ran on: cadbc2b9 plus the pending-regex tightening later committed in 721c34e7 (same code as head for this path).
- Result: `2 pass, 0 fail`, log `implementation/check-taken-prov-targeted2-1797680778628-3817033.log`. Same tests also pass inside `akrogon verify` on head 721c34e7.

Criterion 4 (existing cases unchanged):
- `tests/prune.test.ts` and `tests/door-open.test.ts` untouched by the branch; existing status cases unchanged (planning commit only appends the two new tests). Full suite green under `akrogon verify` on 721c34e7 (below), so those cases stay green unchanged.

Criterion 5 (recorded run, final log after the pending tightening):
- Command: `akrogon run-check --name criterion5 -- sh -c 'cd "${TMPDIR:?}" && akrogon status --charts >before-charts.txt && bun <worktree>/src/akrogon.ts status --charts >after-charts.txt && akrogon status --reports >before-reports.txt && bun <worktree>/src/akrogon.ts status --reports >after-reports.txt && bun $TMPDIR/c5/compare.mjs before-charts.txt after-charts.txt before-reports.txt after-reports.txt'` (script and AKROGON_BASE `src/waiting.ts` extracted under the seat $TMPDIR before the run, per gap decisions G2/G3; ages ignored, other repos counts only).
- Ran on: working tree code identical to head 721c34e7 for `src/waiting.ts`. Result exit 0, log `implementation/check-criterion5-1797680782278-3817260.log`, under one minute by file timestamps. Two earlier criterion5 logs (1797680636027, 1797680648917) were superseded by a chart-row parser fix (two-word stages) and the pending tightening; totals were unchanged.
- CLI: charts changed rows are varhop +2 taken in 1 row (dated forms) and framework -1 taken net in 1 row (dated gain and placeholder losses in that chart's files), no unexplained rows in any repo; reports has no changed owner line in any repo (0 unexplained), so there is no real owner-line change to explain.
- File-level old/new readers over every fork and INTAKE.md on disk, per repo (movedToTaken / movedToOpen / stayedOpenQ / identitiesAdded in intakesWithAdded intakes / removed / unexplained): akrogon 0/0/0/0 in 0/0/0; framework 1/2/0/24 in 2/0/0; pi-extensions 0/0/0/0 in 0/0/0; mdcny-ghl-data-pulls all 0 (0 forks, 0 intakes); boulevard-automation 0/0/1/0 in 0/0/0; clinique-la-roya all 0; lens all 0; Himne all 0; lingua-relay all 0; blepsis all 0; varhop 2/0/0/0 in 0/0/0; herdr-setup all 0; patientnow-automation all 0. Totals: movedToTaken=3, movedToOpen=2, stayedOpenQ=1, identitiesAdded=24, intakesWithAdded=2, identitiesRemoved=0, unexplained=0. These match the charting scan figures recounted at run time, and every transition verified as dated-form gain, placeholder loss, question-list stay-open, or dated-Provenance addition.

Criterion 6 (reviewing seat reading):
- Writer text in shapes.md, SKILL.md `## Open`/`## Take` and the commands.md status row as listed above; old forms quoted with `<date>` placeholders or after "legacy". `tests/docs-links.test.ts` stays green in the verify test leg. No test asserts the wording.

Verify (committed head):
- Command: `akrogon verify` in the leaf worktree on 721c34e7.
- Result: `verify leaf 721c34e783ddb7794bf582f514c4cfb6eb9cf035: green`; setup/format/typecheck all 0, test leg green (log-name epoch suffixes span about 164 s for the test leg). Logs: `check-setup-1797680788719-3818050.log`, `check-format-1797680792036-3818050.log`, `check-typecheck-1797680795148-3818050.log`, `check-test-1797680959660-3818050.log` in this folder.

## Docs check

Done by one read-only helper (`docscheck1`, terminal t6xm) given only the worktree, the base-to-head diff and this task, before the last verify. Findings and corrections, all landed in 721c34e7:

- F1: shapes.md listed only four dated Taken exemplars; replaced with the full bracket grammar template covering the optional round and `(operator, verbatim)` parts.
- F2: placeholder ban scoped to fork-file sections and the shape-asked `pending map by fresh A (<seed path, legacy path or operator note reference>)` line excepted, so the mandated handover CHART.md line (shapes.md, handover.md) is not forbidden.
- F3: signposts shape marked as the answered form; while a material signpost answer is open there is no `## Taken` heading and `## Needs` follows `## Findings`.
- F4: guide 04 fork-file line and chart-records.svg qualified as above.
- F5: pending match tightened in code from `-pending`-accepting to requiring whitespace after the bullet, matching the commands.md exact-forms sentence; criterion 5 rerun on the tightened code with unchanged totals.

Surfaces checked by the helper and found holding: README, guides 03/04/05/06/08/09, reference files/words/skills entries, pictures (chart-records, before-hand-off, needs-sheet, signposts pages), chart-issues SKILL/shapes/round/autopilot/handover/questions, chart-check, revisit/mine skills, `src/AREA.md`, `src/waiting.ts`, `src/status.ts`. No correction was needed in `src/AREA.md` (it names files, not functions) or in the before-hand-off picture (settled forks at hand-off still hold a plain `## Taken`).

## Known limitations and unverified criteria

- Criterion 5's real `--reports` CLI comparison had no changed owner lines, so the dated-Provenance owner change on real records is proven by the file-level reader comparison (24 identities in 2 intakes, framework) plus the synthetic CLI test in criterion 3, not by a real changed owner line.
- `-pending` with no space after the bullet counts as an answer under the exact-forms rule (only `pending`, `- pending`, `* pending` with spaces are placeholders).
- Criterion 6 is wording for the reviewing seat to judge by reading; it is not asserted by any test beyond docs-links.
- No paid or live run was used.
