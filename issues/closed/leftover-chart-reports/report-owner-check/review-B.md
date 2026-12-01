# Review B · 2026-12-01

Base `54387e430cb8d2ad8d660e460509451348a9eec1`. Reviewed head `ef9ea0f639b07c19356f0285c33987fd634bac63`. Verdict `fix`.

## Fixes

- **F1 · `close` changes the supplied comment.** `src/akrogon.ts:244` trims `--by` before passing it to `closeCommand`. A door or operator can supply a quoted reason with leading spaces or a final newline through the documented CLI. The stubbed CLI run supplied `"  Already fixed in abc123.\n"` and GitHub received `"Already fixed in abc123."`. The existing test supplies a single line without surrounding whitespace. Criterion 2 requires the whole text. Preserve the argument when passing it through, keep the whitespace-only rejection, and prove the exact comment and stdout with a padded or multiline reason. Evidence in `implementation/check-review-close-by-whitespace-1796126712490-2137126.log`.
- **F2 · A concurrent pull can restore a closed report.** Opening a door or checking destinations runs `akrogon pull` (`docs/guide/04-a-charting-session.md:23`, `skills/chart-issues/SKILL.md:85`). This can overlap a leaf's source closure or a standalone `akrogon close`. `src/pull.ts:55–79` fetches the open listing and writes it independently of the close and seed removal at `src/pull.ts:188–189`. In the fixture, a pull took its open snapshot, then a close returned 0 and removed the seed. The pull returned 0 afterward and recreated the seed. The stub's issue was `CLOSED`, and `status --reports` printed it as `none`, making it eligible for import again. This breaks the seed-removal and open-report results in criteria 1 and 2. Coordinate refresh and closure for the same registered checkout and prove the overlapping CLI calls keep the closed report out of the mirror. Evidence in `implementation/check-review-pull-close-overlap-1796126749297-2140613.log`.
- **F3 · The direct leaf is missing its proof plan and kept red evidence.** The Direct route at `skills/chart-issues/SKILL.md:117` requires `<leaf>/plan.md`. The implementation report explicitly omits it and summarizes both deliberate breaks without kept output. Review can confirm the green runs and the tests that ran, but cannot check planned proof coverage or read back the red runs required for criteria 1 and 2. Record the plan and the current proof commands and retain the failing output from each deliberate break alongside its restored green run.

## Verification

- `git diff --check` passed and the worktree was clean. Read the verify logs from the handed-off head. Format and typecheck passed. The full test run recorded 1,572 passes and zero failures, and the changed-file reruns recorded 225 passes and zero failures. The full run includes the unchanged direct-land assertion for `delivered by fix-alpha`.
- The read-only CLI invocation in the registered framework checkout exited 0 and showed live leaf owners, open chart owners with ages, and ownerless reports naming their ended charts and closed leaves. Kept output is in `implementation/check-review-reports-live-1796126664246-2135148.log`.
- Read the command reference, charting guide, and the three changed chart-issues files. The chart text covers the import rule, judgment closes, both end routes, and the retained legacy-path rules. There are no changed `AREA.md` files.

## Test-Change trailers

- `tests/close.test.ts` cites criterion 2. Its changed comment and stdout expectations match the contract for the supplied reason. F1 and F2 identify gaps in the proof.
- `tests/status.test.ts` adds the ownership case for criterion 1 and changes no prior expectation.
- `tests/command-reference.test.ts` adds `--reports` to the literal invocation contract, as specified by the brief's What section.

## Re-check 1 · 2026-12-01

Base `54387e430cb8d2ad8d660e460509451348a9eec1`. Prior reviewed head `ef9ea0f639b07c19356f0285c33987fd634bac63`. Reviewed head `04ea7eda86151339397addffab536d10aa89e63f`. Verdict `ready`. The range diff showed only regression tests `7c818440` and repair `04ea7eda` added. The worktree was clean and `git diff --check` passed.

- **F1 resolved.** The CLI keeps the original `--by` string and still rejects whitespace-only input. The padded multiline case failed before the change and passed on the reviewed head. An independent raw-output invocation also confirmed the stub received the exact argument and stdout preserved the final newline before the CLI's line ending. See `implementation/check-review-close-raw-stdout-1796127106593-2569851.log`.
- **F2 resolved.** Pull holds the checkout's seed lock from the GitHub listing through the mirror update. Standalone close and land use the same lock through `closeSource`, covering GitHub closure and local seed removal. The overlapping CLI case failed on the old code with a restored seed and passed after the repair. The direct-land test still verifies `delivered by fix-alpha`.
- **F3 resolved.** Read `plan.md` and the kept run logs named in the implementation report. The red runs fail at the expected results for F1, F2, owner precedence, and seed removal. The restored run passed all 43 tests. Independent runs of the planned owner and close commands passed one and six tests respectively. See `implementation/check-review-repaired-owners-1796127095227-2566926.log` and `implementation/check-review-repaired-close-1796127097025-2566857.log`.

The reviewed head's verify logs show passing format and typecheck, 1,574 passing tests in the full run, and 235 passing tests in the changed-file reruns. The command reference still describes the repaired behavior. No changed area pointers. No new blocking findings.

The only new `Test-Change:` trailer is in `7c818440` for `tests/close.test.ts`. It cites brief criterion 2 and F1–F2 for both added cases. Prior trailers are unchanged. No existing expectations changed in this repair.
