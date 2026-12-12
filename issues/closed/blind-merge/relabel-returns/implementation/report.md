# Implementation report: relabel-returns

Mode: inline (`implement: inline` in `akrogon config`), gap-decision plan (D1-D19). No workers, no sub-briefs.

Base: `c0af274530c4e51a73b3bd380bfa8444deada371` (origin/main at every refresh; both refreshes fetched and found the branch up to date, so no refresh moved the branch). Committed head: `102999a905fe745657e36084f5e642067c8349b2` on plan commit `3084cd60` (the D3 allowlist test step, committed at plan.synthesis).

## Changed files and reasons

- `skills/chart-issues/scripts/relabel.ts` (new): criteria 1-3. Writes `keys/<batch>.b64` (base64 YAML keyed by label: seat, address, session, file, written) before any rename, renames each input to `<batch>-<label>.md` in the slots folder with one shared mtime, prints label paths sorted by label. Refusals (argcount, >260, missing, non-file, duplicate, existing key, label-named input D6, input outside slots folder D7) are all checked before the first write and name only the failing input; a rename failure after the key prints the key path and failing input with the key kept. Labels are fresh `crypto.randomInt(260)` draws per file, unused labels and existing target files redrawn (D1). Zero groups writes an empty-object key and prints nothing (D14).
- `src/record-allowlist.ts` and `.gitignore`: criterion 4. Both lines `!/issues/chart/*/slots/keys/*.b64` and `!/issues/chart/*/slots/merged/*.md` added to the one block after the forks line, so `allowlistBlock()` and the committed block stay identical.
- `skills/chart-issues/assets/questions.md`: criteria 5-6. Research merge "by label"; new Relabelling paragraph at the collect step (two-or-more rule, timing, argument sources D5/D16, batch names, script by skill-folder path, shared batch D10, failure split D8, door never decodes a key, no-self-naming line, birth-time limit D15); return naming rewritten to `<batch>-<X>.md` / `<batch>-brief-<X>.md` (D9); leaf-review brief gains the no-self-naming line (D11); merged-file paragraph rewritten (label tags provenance only, A's leaning as one position, not-carried list with named grounds, point definition, no tag-checking promise D17, committed keys/merged, skipped-batch header, leaf-review outcome lines, rebuttal challenge-every-position ask, rebuttal dated section in the notes merged file).
- `skills/chart-issues/assets/shapes.md`: criterion 6. Chart-records tree gains `slots/keys/` and `slots/merged/`; grading passage added (decode `base64 -d`, join by session path only per D4, configured model not observed, supplied consultant's model not recorded, committed only where the allowlist block holds the lines); fork `## Findings` attribution now by chart/batch/label pointing at the merged file; `## Held disagreements` who-raised by chart/batch/label and the autopilot state added (criterion 7).
- `skills/chart-issues/assets/autopilot.md`: criterion 7. Verified-ground rule and the "true tie with no objective test" route (D12, D13), standing dissent in `## Taken` and held disagreements.
- `skills/chart-issues/SKILL.md`: criterion 6. Drain merges by label; Take merges into `slots/merged/<batch>.md` with label tags, leaning and not-carried grounds; Handoff leaf-review findings get one outcome line each in the merged file instead of staying in the return file.
- `docs/guide/04-a-charting-session.md`, `docs/pictures/consultants.svg`, `docs/reference/files.md`: criterion 8. Step 2, alt text and svg desc by label; svg Merge chips `(A,B)`/`(A,B,C)` changed to `(x3)`/`(x3,k7)` and Merge text to labels that raised it (D18), note-writing boxes keep seat letters; files.md chart row and the paragraph under the table name committed keys and merged files (D18).
- `skills/AREA.md`: D19 scripts list gains `relabel.ts`.

No test files changed in this pass: the criterion 4 step was committed at plan.synthesis (`3084cd60`, `Test-Change:` trailer with keep reason). No lesson retired or written.

## Proof results

- Criteria 1-3 (recorded run, plan D2): `akrogon run-check --name criteria-head -- sh -c 'bun test ./tests/record-allowlist.test.ts; bun /home/ivan/Work/infra/akrogon/issues/open/blind-merge/relabel-returns/recorded-relabel-run.ts'` on head `102999a9`: `check criteria-head: 0` (`implementation/check-criteria-head-1797079938213-3387955.log`). All 25 recorded checks pass, including sorted unique labels, shared mtime, key fields with `unknown` session, reorder set, zero groups, every refusal with before/after snapshot unchanged, and the after-key rename failure keeping the key. Same run green earlier pre-commit as `criteria-green` and with docs tests as `targeted-docs` (both exit 0).
- Criterion 4: the D3 step in `tests/record-allowlist.test.ts` passes in the same `criteria-head` run (5 pass) and under verify's test check.
- Criteria 5-8: no test by plan; the reviewing seat reads the text against the Taken decisions and D5, D8-D18. Unverified here beyond `docs-pictures` and `docs-em-dash` suites passing in verify.
- `akrogon verify` on head `102999a9`: green for format, typecheck and test (receipt logs `implementation/check-format-1797079798477-3011026.log`, `check-typecheck-1797079801366-3011026.log`, `check-test-1797079932190-3011026.log`). Wall time about 2.3 minutes total; the criteria and targeted runs took seconds each.

## Known limitations

- Birth/arrival time still differs after rename and can show order in file metadata (D15, stated in questions.md beside style recognition).
- Keys and merged files track only where a registered repo's allowlist block is rewritten (`akrogon init` or `akrogon prune --apply`); until then they stay ignored (stated in shapes.md). Other registered repos' `.gitignore` files are out of scope.
- Draw independence (D1) rests on the reviewing seat reading the draw plus the recorded run's reordered-input case, no injected source.
