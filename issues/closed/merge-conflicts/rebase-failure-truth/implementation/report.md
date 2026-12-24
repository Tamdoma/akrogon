# Implementation report: rebase-failure-truth

Base: `4ee72b8ada7468c83b141fcc4ab66591c9bea55c` (`origin/main`, unchanged all pass)
Head: `7894d76eed6746258edb310d83d0025480e3558c`

Refreshes: fetched before the first step, before the green recorded run, and before the final verify. No refresh moved the branch (prior base = new base `4ee72b8a` each time; head was `bcd92ac7`, then `3288e584`, then `7894d76e` by commits only). No rebase was needed and nothing was stashed.

## Commits

- `80cb0c49` product: `buildStack` returns both git streams as `refusal`, runs the rebase quiet with conflict advice off, and drops `--abort`; `restack`/`Restacked` carry `conflict`+`refusal` or `dirty` from the failed step; the land exit uses that reason and drops `dirtyOrConflict`; the merge turn exits `conflict` with `refusal` or `dirty` with no second status read, `mergeTurnExit` takes no `base`, and the topless-applied exit block goes so such a record reaches a fresh build.
- `7c3a7397` test (`tests/batch.test.ts`): exact `{ok:false}` becomes `ok:false` plus a non-empty `refusal`. Trailer cites brief criterion 1 / design 1a.
- `3df90bfb` test (`tests/merge-red-exit.test.ts`): legacy topless-conflict case deleted (criterion 4 / design 3a); wake test trigger moved to the failed rebase itself (criterion 1 / design 1a); second-refusal exact exit match loosened to allow `refusal`. Trailer cites both.
- `5ce3b095` test (`tests/lessons.test.ts`): solo cleanup-command case deleted with the command (criterion 5 / design 5a); survivors (`buildStack` re-removal, `retiredLessonsPresent` cases) still pass. Trailer cites the design.
- `3288e584` docs: repair rules (commit first, fetched-tip rebase with `--no-rerere-autoupdate`, remembered answers unstaged and read before staging, `refusal` as git's stop output, outside-cause `failed` stop, deleted lesson lines stay deleted), implement refresh flag, merge-issue exits table without a Fields column, guide conflict row and repair outcome 1, state reference `refusal` on `conflict`, `src/AREA.md` land entry links the state reference.
- `003fe228` test correction (`tests/next.test.ts`): the blocked-merge case counted the removed second status read by exact argv line; it now counts any `status --porcelain` line, which is the apply's `git -C` read. Trailer cites brief criterion 3 / design 2a and the red verify log below.
- `7894d76e` docs: the merge-issue skill names the state reference by path instead of a markdown link, because a skill link may not leave its folder (the docs-links guard).

## Proof results

- Criterion 1 recorded (turn signer + land restack, whole prompt): `akrogon run-check --name criteria-green -- bash criteria-red.sh` on `3288e584`, exit 0, log `implementation/check-criteria-green-1797500872457-3697022.log`: `criteria-red recorded=0 kept-steps=0`, 7 recorded pass, 2 kept pass (the two planned `merge_exit.refusal` assertions from `bcd92ac7`). Source unchanged since that head.
- Criterion 2 recorded (hook-first-only): same run, pass; aa exits `conflict` with `hook says no` in `refusal` and bb's land unit launches in the same pass.
- Criterion 3 recorded (turn conflict+dirty, land conflict+late-dirty, land dirty-only): same run, all pass; uncommitted file kept in each case. Already-correct halves proven by one deliberate break of the shared reason selection (swap `conflict`/`dirty` in `restack` and both `mergeTurnExit` calls), run through `akrogon run-check --name break-c3` on the uncommitted implementation, exit 1, log `implementation/check-break-c3-1797500853269-3694291.log`: recorded turn case `Received: "dirty"`, recorded land dirty-only expected `"dirty"` got conflict, kept `a dirty holder worktree...` red. Break reverted from copies before committing; no break commit exists.
- Criterion 4 recorded (topless): same green run, pass; phase stays `merge`, fresh attempt applied with a top, land launches, no `merge_exit`, no conflict row for the old attempt.
- Criterion 5: read in the diff of `skills/check-issue/repair.md` and the refresh paragraph of `skills/implement-issue/SKILL.md` (`3288e584`). No test, per design.
- Criterion 6: read in the diff of `skills/merge-issue/SKILL.md`, `docs/guide/10-merging.md`, `docs/reference/state-and-phases.md`, `src/AREA.md` (`3288e584`, `7894d76e`). No test, per design.
- Criterion 1 direct-leaf half: no prompt-construction or direct-routing code changed; the direct suites ran inside the verify `test` check below, green.

Targeted kept tests on `3288e584`: `akrogon run-check --name targeted1`, exit 0, log `implementation/check-targeted1-1797500878118-3703164.log`: wake test, second-refusal conflict test, dirty holder test, batch holder-conflict test, and all 3 surviving lessons tests pass.

## Verify

- First `akrogon verify` on `3288e584` (~165 s): format 0, typecheck 0, test 1 (`implementation/check-test-1797501048485-3707095.log`). Two failures, both caused by this diff: the merge-issue markdown link left its skill folder, and the blocked-merge status count above. Both fixed (`7894d76e`, `003fe228`) and re-proven targeted: `akrogon run-check --name targeted2`, exit 0, log `implementation/check-targeted2-1797501066372-4086025.log`, both pass.
- Final `akrogon verify` on `7894d76e` (~289 s): green. `verify format: 0 .../check-format-1797501076502-4087042.log`, `verify typecheck: 0 .../check-typecheck-1797501079538-4087042.log`, `verify test: 0 .../check-test-1797501365439-4087042.log`.

Earlier cheap runs: typecheck after the test edits exit 0 (`check-tc2-1797500837671-3693520.log`); prettier on `src/phase.ts` fixed once (`check-fmt3-1797500842788-3693910.log`).

## Known limitations

- Without `--abort`, a stopped rebase in the disposable batch worktree is cleared by the forced worktree removal in `finally`; git can leave one unresolved entry in its shared conflict memory holding no answer (accepted in the design, no clean-up added).
- The blocked-merge kept test counts any `status --porcelain` argv line instead of the exact former second-read line; the behavior it guards (dirty exit, edit kept, blocked B untouched) is unchanged and still asserted.
- No criterion is unverified. Criteria 5 and 6 stand on diff reading, as the design locks.
