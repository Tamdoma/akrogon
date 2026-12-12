# Implementation report: merge-alarm-removal

Slot A, phase implement. Base before refresh: 7959d93afcc4827774a0f64c76de12c897bef8d0 (origin/main at pass start, equal to AKROGON_BASE). Refresh during the pass moved the branch to new base 9c7bf4772aaf6c9d2922c797b575bcd103d6442f (origin/main, chart-only commits); prior head 92b30fcc, new head 52df8c5f58337665a519c9ee9055dc84a4886a7b. No conflicts.

## Changed files and reasons

- `src/verify.ts` (12c896bd): removed the `slow` schema key, `slowChecked`, `slowEligible`, `median`, `minutes`, `SlowDecision`, `episodeWindow`, `acceptedBody`, `decideSlow`, both merge-slow notice writes, the accepted-close retry, `slowPrint` and its line, the slow half of `foldShown`, and the late-completion row reorder. The notice folder still resolves for comparison runs and merge-scope runs, so merge heads still fold consumed main-red rows to `shown`. Old `slow` values parse through the loose reader and survive rewrites as inert keys.
- `src/status.ts` (12c896bd): removed `scan.slow` and its `readVerifyRuns` read (and the then-unused import), `JsonRepo.slow` with its `null` default, and the plain `Slow merge:` line. `schema` stays 1.
- `docs/reference/checks.md`, `docs/reference/commands.md`, `docs/reference/files.md`, `src/AREA.md`, `tests/AREA.md` (12c896bd): deleted the comparison paragraph, the status sentence, the receipt and loose-reader clauses naming the stamp, both stopped-leg slow clauses, and the `tests/slow-merge.test.ts` sentence. `src/AREA.md` keeps the loose-reader fact without the removed names.
- `tests/slow-merge.test.ts` (52df8c5f): deleted whole. Per plan D2 no case moved; every staying behaviour it embedded is already caught by kept tests (`tests/verify.test.ts`, `tests/timing-report.test.ts`, `tests/run-units.test.ts`).
- `tests/run-units.test.ts` (52df8c5f): removed the dead `receipt.slow` assertion and its comment from the deadline test.
- `tests/status-json.test.ts` (52df8c5f, beyond the plan commit): removed the unrelated slow seed from the red-count test (`red counts real blocks once and never counts amber or time`); the criterion 1 envelope seeds and absence assertions stay. Test-Change trailer in 52df8c5f names it.
- `tests/fixtures/status-envelope.json` (52df8c5f): removed the 12 `slow` keys; the chart rows `merge-slow-alarm` and `akrogon-slow-phases` stay.

## Proof per criterion

Criterion 1 (kept test, form 3 step in `tests/status-json.test.ts` `envelope carries every board alert fact`): plain status prints no `Slow merge:` line and `--json` has `schema: 1` with no `slow` key on any repo object, including the unreadable repo. Green on the final head in `check-criteria-final-1797105044469-1673830.log` (`check criteria-final: 0`) and in the full `akrogon verify` test check on 52df8c5f.

Criterion 2 (kept test, form 3 new case `a flagged merge verify stamps, prints and notifies nothing` in `tests/verify.test.ts`): exit 0, no printed slow line, no notice file, no `slow` key on the new row, new-row keys equal to today's receipt keys minus `slow`, every older row deep-equal (including its `slow` values). Green on the final head in `check-criteria-final-1797105044469-1673830.log`; red at plan in `check-criteria-red-1797104325759-1022568.log`.

Criterion 3 (form 2 kept main-red cases in `tests/verify.test.ts`, plus form 3 fold case `a merge verify with no comparison folds a consumed main-red pending row to shown`): delivery, retry and dedup stay green in the full-suite verify; the fold case is green on the final head (`check-criteria-final-1797105044469-1673830.log`). The fold case was never-red at plan (plan D5), so one deliberate break proved it at implement: resolving the notice folder for comparison runs only (`scope === 'merge'` dropped from the resolution in `src/verify.ts`) turned it red with the seeded row's `notice` staying `pending` instead of `shown` (`check-criteria3-break-1797104479866-1036691.log`, exit 1); the break was reverted before committing and the case is green again above.

Criterion 4 (form 1 recorded grep): `check-grep-criterion4-final-1797105041619-1673639.log` (`check grep-criterion4-final: 0`) on the final head. Every hit is allowed: the `merge-slow-alarm` chart row in `tests/fixtures/status-envelope.json`, the criterion 1-3 legacy seeds and absence assertions in `tests/status-json.test.ts` and `tests/verify.test.ts`, and the unknown-key seed in `tests/verify.test.ts`. `tests/slow-merge.test.ts` is gone.

## Commands run

- `akrogon run-check --name 'criteria-green' -- bun test --timeout=120000 ./tests/status-json.test.ts ./tests/verify.test.ts --test-name-pattern 'envelope carries every board alert fact|flagged merge verify|no comparison folds'` on the pre-rebase head (same src/tests tree): exit 0, 3 pass. Log: `check-criteria-green-1797104477000-1035891.log`.
- `akrogon run-check --name 'criteria3-break' -- bun test --timeout=120000 ./tests/verify.test.ts --test-name-pattern 'no comparison folds'` with the deliberate break above: exit 1, 1 fail (`notice` stayed `pending`). Log: `check-criteria3-break-1797104479866-1036691.log`. Break reverted before committing.
- `akrogon run-check --name 'typecheck-quick' -- bun run typecheck`: exit 0. Log: `check-typecheck-quick-1797104492690-1038364.log`.
- `akrogon run-check --name 'status-json-full' -- bun test --timeout=120000 ./tests/status-json.test.ts`: exit 0, 17 pass. Log: `check-status-json-full-1797104494591-1038673.log`.
- `akrogon run-check --name 'run-units-deadline' -- bun test --timeout=120000 ./tests/run-units.test.ts --test-name-pattern 'running past its deadline is stopped'`: exit 0, 1 pass, wall time 6.34s. Log: `check-run-units-deadline-1797104509522-1040661.log`.
- `akrogon run-check --name 'grep-criterion4' -- sh -c "<criterion 4 grep>"`: exit 0, only allowed hits. Log: `check-grep-criterion4-1797104487694-1038146.log`. Rerun on the final head as `grep-criterion4-final`.
- `akrogon run-check --name 'format-fix' -- bunx prettier --write <changed files>`: exit 0; the docs reformat it made was reverted and the content edits reapplied by hand, keeping only the intended docs diffs. Log: `check-format-fix-1797104464435-1034882.log`.
- `akrogon verify` on committed head 52df8c5f58337665a519c9ee9055dc84a4886a7b: green (`verify leaf 52df8c5f...: green`). Receipt logs: `check-format-1797104533543-1043056.log` (exit 0), `check-typecheck-1797104536684-1043056.log` (exit 0), `check-test-1797105037904-1043056.log` (exit 0, wall time about 504s). No `merge_checks` run at leaf scope.
- `akrogon run-check --name 'criteria-final'` and `--name 'grep-criterion4-final'` on 52df8c5f: both exit 0 (above).

## Known limitations

None. The same-millisecond reorder residue named in design.md stands as accepted there; no verdict reader was found to depend on merge-head row order beyond it.

Trailer-only commit 9634a76b (empty, same tree as 52df8c5f) carries the Test-Change citations for tests/AREA.md and tests/fixtures/status-envelope.json that the phase move required; `akrogon phase merge-alarm-removal check.review --slot A` then moved the leaf to check.review.
