# Implementation report: provenance-line-rule

Base: e5b1c2033d75956a8783b3d577b27f72d0b3d793 (origin/main at refresh; refresh moved nothing, prior and new base identical)
Head: 3e553a1acccc9e780c94f8811450583cfa2d0e44

## Changed files

- `skills/chart-issues/assets/shapes.md` — the intake provenance paragraph now states the line rule for every `- GitHub:` line from the first import on: one whole identity right after `- GitHub: `, nothing joined to it (no second identity, no `#n` shorthand, no comma list, no "moved to" or "filed by" note, described in words only); a later source's line carries only a dated parenthetical after a space; one line per distinct report with its `## Source` block at first import; a later copy of the same report adds a dated `## Source` block and no second line. Legacy dated heading sentence unchanged.
- `skills/chart-issues/SKILL.md` `## Open` — the provenance sentence now points at the shapes.md line rule instead of restating a later-source-only form, keeping "never a dated Provenance heading". No second wording disagrees.

No file under `src/`, `tests/` or `docs/` changed. No give-away or "moved to" form is prescribed. The "Each identity compared during intake" paragraph stays unchanged per plan gap decisions.

## Docs check (self, before last verify)

Searched tracked text for `- GitHub:` example lines and for other provenance-line statements. Example lines in the changed text are `- GitHub: owner/repo#12` (bare, unchanged template) and `- GitHub: owner/repo#13 (<date>)` (identity, space, parenthetical) — both forms `provenanceSources`/`githubLine` count today. No other tracked statement contradicts the new rule; the neutral "GitHub provenance line" wording in the following paragraph was left as planned. No AREA.md exists for chart-issues.

## Proof results

- Criterion 1 (rule text, read by reviewing seat): shapes.md paragraph and SKILL.md `## Open` sentence as above, commit 3e553a1a. Link clause covered by the `test` check's docs-links test.
- Criterion 2 (example forms and diff scope, read by reviewing seat): kept test `--reports prints each open report with the owner the leaf and chart files give it` in `tests/status.test.ts` already counts bare and parenthetical forms; reader unchanged. Diff file list (`git --no-pager diff --name-only e5b1c203...HEAD`) is only the two files above.
- Targeted docs-links: `akrogon run-check --name docs-links -- ... bun test ./tests/docs-links.test.ts` on uncommitted edits — check docs-links: 0, log `implementation/check-docs-links-1797692995127-3467546.log` (20 pass, 0 fail). An earlier run without `./` was refused by run-check's whole-suite guard and superseded by this one.
- `akrogon verify` on committed head 3e553a1a — green. Results: setup 0 (`implementation/check-setup-1797693000678-3467970.log`), format 0 (`implementation/check-format-1797693004007-3467970.log`), typecheck 0 (`implementation/check-typecheck-1797693007052-3467970.log`), test 0 (`implementation/check-test-1797693164876-3467970.log`). Wall time 2m44s for the verify command sized minutes.

## Known limitations

None. No paid or live run; no recorded run planned or needed per plan (reader unchanged, kept test stands).
