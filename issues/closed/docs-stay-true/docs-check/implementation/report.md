# Implementation report: docs-check

Base: `d71f9412dc0aead015e0017bf549d0e60873f949` (`origin/main` at start and at end of pass; refresh fetched and found no move, no rebase was needed, prior base = new base, prior head = `d71f9412`, new head below).
Commits: `80a644de` "Move docs keeping to a builder step and reviewer search" (drafted diff), then `401f7040` "Add the docs step to picture and page sequences it was missing from" (criterion 6 corrections). Verified head: `401f704005fb5451cef32e068667e61986df1c97`. No test file changed; no `Test-Change:` trailer applies.

## Changed files and reasons

- `skills/plan-issue/SKILL.md`: deleted "Find candidate docs in that index, its linked AREA files and README."; holding list now requires "the plan's read-first paths one line each" instead of affected docs (D1, criterion 3).
- `skills/implement-issue/SKILL.md`: Shared context now carries design text 5 verbatim in place of the "updates every doc the plan names" sentence plus its 40-line clause, keeping the preceding read-first sentence; "update affected docs/index lines and" removed in `check.fix` (D2, criteria 1, 3).
- `skills/check-issue/SKILL.md`: "affected docs and" removed before the replaced paragraphs; the AREA.md path-listing paragraph and the "Start from the changed behavior" paragraph replaced by design text 6 verbatim (D3, criterion 2). `repair.md` applies this text by its first line and needed no edit.
- `skills/init-akrogon/SKILL.md`: "at most 40 lines" and the overview ban replaced by the map rule, repository-relative paths to real files kept (D4, criterion 4).
- `skills/AREA.md`: plan-issue line only, "affected docs" to "read-first paths". Nothing else in this file was edited (short-maps owns the rest).
- `docs/guide/02-set-up-a-repo.md`: grounding-map alt text, Area files item, Building item and Reviewing item now state the map rule, the builder docs step before the last verify, and reviewer term search (D5, criterion 5).
- `docs/guide/09-lifecycle.md`: plan.md item now names read-first paths; Building section states the docs step before `akrogon verify`; Initial review no longer lists affected docs and states reviewer term search (D5, criterion 5).
- `docs/reference/skills.md`: plan-issue result line only, read-first paths in place of affected docs (D5, D8, criterion 5).
- `docs/pictures/grounding-map.svg`: description, AREA.md label, paths box and Reviewing box now state the new rules; shared mark group byte-identical (criterion 5).
- `docs/reference/files.md`: plan.md entry gained the read-first paths (criterion 6 finding F1).
- `docs/pictures/slot-a-and-b.svg`: description, step 3 label and subtext carry the docs step before verify; alt text at `docs/guide/09-lifecycle.md` Slot A picture updated to match (criterion 6 finding F2).

Unchanged on purpose: `learnings/LESSONS.md` line 17 (D8); door pages guides 04 to 06, `docs/README.md`, limits and words hold no old-rule statement (D8); `src/AREA.md`, `tests/AREA.md`, `docs/reference-index.md` and `skills/AREA.md` beyond its plan-issue line belong to `short-maps` (design exclusions).

## Commands run

- `akrogon config`, `akrogon status docs-check`: effective checks (format, test, typecheck), `AKROGON_BASE d71f9412dc0aead015e0017bf549d0e60873f949`, no `Missing:` lines (D9).
- Search for old-rule statements (`40 lines|affected docs|every path named|updates every doc|Find candidate docs|at most 40|update affected docs` over `skills/`, `docs/`): hits matched exactly the design table plus `skills/check-issue/SKILL.md:43`, `skills/implement-issue/SKILL.md:86` and the `docs/reference/config.md` 40-byte `run_root` limit (unrelated). All in-scope hits are gone after the edits (same search exits 1 over the owned files); the mark group shows no diff line.
- `akrogon run-check --name docs-targeted -- bun test ./tests/docs-pictures.test.ts ./tests/docs-links.test.ts ./tests/docs-em-dash.test.ts` on drafted-plus-corrections head `401f7040`: 32 pass, 0 fail. First form without `./` was refused by run-check with no run started; rerun as written. Log: `implementation/check-docs-targeted-1797528460928-3249368.log` (`check docs-targeted: 0`).
- `akrogon verify` on committed head `401f704005fb5451cef32e068667e61986df1c97`: green. Setup, format and typecheck exit 0; test waited for the `akrogon/short-maps` land run, then exit 0. Test wall time about 274 seconds including that wait. Logs: `implementation/check-setup-1797528465322-3263836.log`, `implementation/check-format-1797528469818-3263836.log`, `implementation/check-typecheck-1797528473927-3263836.log`, `implementation/check-test-1797528748159-3263836.log` (each `verify <name>: 0`), final line `verify leaf 401f704005fb5451cef32e068667e61986df1c97: green`.

## Done-criteria proof

Per `plan.md`, criteria 1 to 5 are read by slot B against the design texts; the mechanical `akrogon verify` above is the gate, not their proof. Text 5 and text 6 were replay-tested at charting and are not replayed here.

1. Implement-issue docs step: proof is B's reading of the `skills/implement-issue/SKILL.md` diff at `401f7040` against design points 5 and 7. Search above confirms no second older wording ("updates every doc the plan names", "at most 40 lines", "update affected docs") remains in the file.
2. Check-issue review text: proof is B's reading of the `skills/check-issue/SKILL.md` diff at `401f7040` against design point 6. The AREA.md path-listing and "Start from the changed behavior" paragraphs are gone; nothing points to a plan list of affected docs.
3. Plan-issue read-first list: proof is B's reading of `skills/plan-issue/SKILL.md` together with the retained first sentence of implement-issue Shared context. The candidate-docs sentence is deleted and the holding list requires read-first paths; the two texts agree.
4. Init-akrogon map rule: proof is B's reading of `skills/init-akrogon/SKILL.md` Tests and grounding at `401f7040`. No line limit remains; repository-relative paths are kept.
5. Describing pages and pictures: proof is B's reading of every changed page and picture plus the old-terms search above. The `docs-pictures` test in verify confirms the mark group stays identical.
6. Leaf ran the new step on its own diff: see next section. It ran after commit `80a644de` and before the last `akrogon verify` on `401f7040`.

## Criterion 6: the new docs step on this diff

A read-only helper ran (hc subagent `docs-check-docs` on A's own model, muse-ember-1.1, first message delivered), given only the worktree, the base-to-head diff `d71f9412..80a644de` and the task. It searched tracked text and pictures people or seats follow (README, `docs/`, `skills/`; never fixtures, recordings or history) and edited nothing.

It found no remaining explicit old statements for affected docs, the AREA 40-line limit, AREA path-existence review or "no documented behavior changed" outside the excluded files, and five findings in this leaf's scope, all corrected in `401f7040`:

- F1: `docs/reference/files.md` plan.md entry lacked the read-first paths entry. Added.
- F2: `docs/pictures/slot-a-and-b.svg` steps went from builds straight to runs verify with no docs step. Step 3 now reads "Has docs checked, runs verify" with the docs step first, and the description and guide alt text gained "has the docs checked as a step of its own".
- F3: `docs/pictures/grounding-map.svg` Building box said only "works from that / read-first list". Now "works from that list; / docs checked before verify".
- F4: `docs/guide/09-lifecycle.md` check.fix sequence lacked the docs check A does itself in `check.fix`. Added "checks the docs itself as a step of its own".
- F5: the Building sentence added at `docs/guide/02-set-up-a-repo.md` overstated correction for pages the design leaves to another leaf. The sentence now carries the exception naming the report; A also added the same short exception to the Building section at `docs/guide/09-lifecycle.md` ("corrects what it finds, except on a page the design leaves to another named leaf or step which it names in the report") as the same finding applied there.

Findings on pages the design leaves to `short-maps`, named here and not edited: `src/AREA.md` and `tests/AREA.md` inventory and behavior narration in Key files and Non-obvious patterns (map shape); `skills/AREA.md` chart-issues entry and Non-obvious patterns behavior lines; `skills/AREA.md` plan.md parenthetical lacking read-first paths; `skills/AREA.md` "criterion proof plus akrogon verify before review" lacking the docs step; `docs/reference-index.md` behavior sentences are map-shape material for short-maps to judge (its "twelve agent workflows" line checks out). No other page was left uncorrected.

## Known limitations

- Criteria 1 to 5 rest on B's reading at `check.review`; whether future seats follow the texts is unproven here beyond the charting replay of texts 5 and 6 on past changes.
- Criterion 6 completeness rests on the one helper run above plus B's own searched-terms line under criterion 2.
- Excluded pages (`short-maps` maps and index, door pages beyond the `docs/reference/skills.md` plan-issue line) may hold old statements until their own leaf or step lands.
