# Review B: test-step

Date: 2026-12-05
Phase: check.review, initial review, slot B
Base: `12846688beea8cc1dde62c49db3abe0bfd7a4693`
Reviewed head: `76ccdde763c5b676c6a9449eeae1852981f20543`
Verdict: **fix**

## Findings

### F1 — The recorded-run bug-proof path still requires a permanent test

Location: `skills/check-issue/SKILL.md:55`, the clause “a realistic Fix to mechanical behavior or a choice's record has no test”.

The first clause now allows an accepted recorded run for a done-criterion, but the separate Fix clause still blocks whenever there is no test. The changed fixed-bug rule at line 87 and standing-design's proof-order line allow the red-before/green-after run to be the record, with a lasting check only when that proof form is chosen. These rules disagree for a mechanical bug whose accepted proof is a recorded run rather than a permanent test.

Source and trace: the lifecycle's documented implement/check.fix bug path at `skills/implement-issue/SKILL.md:58` now explicitly permits a reproduction kept as a recorded run. Its report reaches B at check.review. Even if that run proves the fix, the independent “Fix ... has no test” condition at check-issue:55 requires B to block it. This forces a lasting test despite the planner's permitted record-only decision. This is a contract defect in the instructions, not a preference about wording, and needs no paid trial or prose assertion test.

Required input contradicted: design, “Test stacking”, proof order and fixed-bug bullets, including “The planner keeps the decision whether a result gets a permanent test”; design's “Test step fit” correction that B rejects a recorded run only when it does not prove the criterion. It also contradicts plan D4 and the intended consistency adjustment recorded under Implementation notes. Complete the missing-test review rule so a sufficient accepted recorded run also satisfies the bug-Fix branch. Preserve the function checks and the requirement that the run proves the behavior.

## Criterion reading (C1–C5)

These are the model-choice readings requested by plan.md. No test asserts the skill wording.

- **C1:** The inline block in plan-issue:39–45 states the ordered proof forms, one combined criteria-red command, never-red tracking, no planning violation proof, the restricted plan.md contents with `## Gap decisions`, direct reads from `leaf=`, and one shell command for test commit plus phase move. The old wave/map/violation/per-test paragraphs are explicitly scoped to subagents. The no-new-test case uses the bare phase command. The source trace in phase.ts and this leaf's recorded transition at base confirm an empty frozen set is accepted.
- **C2:** implement-issue:54 reads the three leaf artifacts and committed tests, keeps the gap decisions, and decides implementation in code. It requires the real-code deliberate breaks and includes the real-red/kept-green exception. The explicit inline helper rule covers implement and check.fix and prohibits delegated edits and commits. No blocking defect found in this criterion.
- **C3:** check-issue:39 states B-only inline review, judges gap decisions against the brief/design, accepts sufficient recorded runs, flags unrelated E2E steps, and audits each new-file reason. The later missing-test rule still rejects record-only bug proofs as F1 describes, so the recorded-run acceptance is incomplete.
- **C4:** standing-design:9 gives the full order, planner permanence decision and bug default. The other owned sites refer to this order, and standing-design, implement-issue and check-issue recognize operator-approved cut-ledger deletions. The fixed-bug reproduction paragraphs now allow records and kept E2E steps. F1 is the remaining contradiction at review acceptance.
- **C5:** The diff retains the subagents wave grouping, worker protocol, serial-solo behavior, observation map and planning violation proof. The global proof-order changes are required by the design. Inline qualifiers do not change subagents dispatch or repair handling. No blocking defect found in this criterion.

## Gap decisions and live contracts

Read D1–D15 against the brief and design. The mode split, named leaf paths, minimal gap-decision plan, recorded-run proof order, commit/move command, empty frozen-set handling and preservation of workers match the contract. D6 correctly leaves the excluded trailer sentences to added-test-gate. D15's human-doc edits follow docs/reference/where-things-go.md's rule that skill changes update the owning human page. The incomplete missing-test adjustment is F1.

Checked `src/routing.ts:65–73`: inline initial review requires only B. Checked phase.ts's move guards and frozenRecord: entering implement does not require a nonempty diff, issue artifacts cannot go on the branch, and the empty changed-path set produces an empty frozen map. The history records this leaf moving to implement on the base SHA with no diff.

No AREA.md changed. Opened docs/reference-index.md and the affected lifecycle and files pages, plus their linked skill references. The changed human docs describe the new planning and bug-proof forms. No missing changed pointer found. No lessons were removed or claimed applied by this diff.

## Verification

Reused completed evidence on the reviewed head. No source, test, helper, fixture, runner configuration or lockfile changed after these runs. No new proof run or covered operation was launched in review.

- **V1:** Leaf verify receipt `015452ed-7c36-47b7-92b9-55151c987d2c` in issues/verify-runs.jsonl names the exact reviewed SHA and base, setup exit 0, and format/typecheck/test exit 0. Read kept logs with `akrogon log`: `implementation/check-format-1796485213246-133968.log` (Prettier green), `implementation/check-typecheck-1796485216161-133968.log` (tsc green), and `implementation/check-test-1796485472028-133968.log` (1580 pass, 0 fail). The configured test command includes the existing docs-links check. No planned check was skipped or filtered.
- **V2:** Read `implementation/check-docs-links-1796485200775-4149614.log`: 61 pass, 0 fail, including the real README/docs/skill link and anchor check. This proves C6 on the final text. The added adjacent suites do not replace the required configured test result, which is independently green in V1.
- **V3:** Read the earlier targeted red log `implementation/check-docs-links-1796485165976-4090950.log`: two run-units tests timed out at Bun's default 5000 ms. The report's later invocation uses the configured 120000 ms timeout and preserves all five files and cases. The planned docs-links command already passed even in that earlier run. This optional broader invocation was not a replacement for a failing criterion proof. The final configured run passes all tests, and no leaf change plausibly causes the earlier timeout. No current red check remains.

`git diff --check` is clean. No test file, fixture, snapshot or recorded test output changed. No added test needs a deliberate break in this leaf. C1–C5 are judged by the reading above, and C6 uses the unchanged existing link check and its planning-time deliberate break recorded in plan.md.

## Test-Change trailers

Range: `12846688beea8cc1dde62c49db3abe0bfd7a4693..76ccdde763c5b676c6a9449eeae1852981f20543`.

- `b0b4ca5eb488f9e2c59a5bf28b69e72570f75e16`: none.
- `76ccdde763c5b676c6a9449eeae1852981f20543`: none.

Read src/test-files.ts and the changed paths: none is classified as a test path. No trailer is required. Existing trailer instructions were left to the excluded added-test-gate leaf.

## Nits and operator actions

None. No paid sessions or outside mutations are part of this leaf's evidence.


## check.repair — 2026-12-05

Routing performed before any branch edit. HEAD remains `76ccdde763c5b676c6a9449eeae1852981f20543`, with a clean worktree. Read the current brief, design, plan including Implementation notes, implementation report and every current review file. This inline leaf has only review-B.md and one Fix, F1.

The design's Standing design section and plan.md's C1–C5 verification explicitly classify these model-facing instructions as a model choice judged by B's reading. F1 identifies the required proof-order input contradicted by that choice. It therefore takes check-issue's recorded-model-choice exception: A has the writer redo the choice with F1's named harm as evidence, and B reviews the repair. It is not a test-expectation correction, proof-command correction or missing case/capture/recording that B may supply.

No Fix was repaired by B. No branch edits, commits, new tests, paid calls or outside actions were made. There are no operator actions. No checks were rerun: the skill requires none for a check.fix handoff, and the head and existing verification evidence are unchanged.

### Handed to A

- **F1:** Redo the model-facing missing-test review rule so a sufficient accepted recorded run also satisfies its mechanical-bug/choice-record Fix branch. Exception: recorded model choice. Named harm: check-issue:55 currently forces a lasting test despite the planner's permitted record-only proof, contradicting the design's proof order and permanence decision. Keep function checks and proof sufficiency. No prose assertion test or reproduction test of the choice is required. B will review the repair diff and update its C3/C4 reading.


## check.review re-check — 2026-12-05

Prior reviewed base: `12846688beea8cc1dde62c49db3abe0bfd7a4693`
Prior reviewed head: `76ccdde763c5b676c6a9449eeae1852981f20543`
Handed-off/reviewed base: `12846688beea8cc1dde62c49db3abe0bfd7a4693`
Handed-off/reviewed head: `3b0a3bb605d8ca322a2ec5e4ba3f238994d820f2`
Verdict: **ready**

### F1 resolved

Reviewed only the repair diff and the refreshed-branch comparison. Commit `3b0a3bb605d8ca322a2ec5e4ba3f238994d820f2` changes the bug-Fix branch of check-issue:55 from “has no test” to “has no test and no accepted recorded run ... that proves it”, expressly naming the red-before/green-after record under the fixed-bug proof form. A sufficient recorded run now satisfies that branch. A run that does not prove the fix remains insufficient. The function checks, mocked-unit prohibition, source rules and excluded trailer instructions are unchanged. This removes F1's named harm without weakening proof sufficiency.

Updated model-choice reading: C3's recorded-run acceptance is now consistent with the missing-test review rule, and C4's fixed-bug proof order is no longer overridden by that rule. The earlier C1, C2 and C5 readings stand because those sections did not change. No new defect was introduced by the repair. No Nits or operator actions remain, and the earlier Handed to A list is cleared.

### Verification

- **V4:** The repair report records the refresh as unchanged and supplies the prior and handed-off base/head. B independently ran `akrogon run-check --name review-range-diff -- git range-diff 12846688beea8cc1dde62c49db3abe0bfd7a4693..76ccdde763c5b676c6a9449eeae1852981f20543 12846688beea8cc1dde62c49db3abe0bfd7a4693..3b0a3bb605d8ca322a2ec5e4ba3f238994d820f2`. Result: `check review-range-diff: 0 /home/ivan/Work/infra/akrogon/issues/open/solo-leaf-implement/test-step/implementation/check-review-range-diff-1796485997575-2236213.log`. Read back with akrogon log: both initial commits are unchanged, and the sole added commit is 3b0a3bb6. The command briefly waited for added-test-gate land before starting, then completed normally.
- **V5:** Read `implementation/check-docs-links-fix-1796485745372-1454761.log` with akrogon log: 28 pass, 0 fail, including the real file/link/anchor check. This current run follows the repair and proves C6 on the final skill text. The model-choice repair needs no prose assertion or deliberate-break test.
- **V6:** Read the exact-head leaf receipt `215c5749-33b3-422e-9868-ea3ed46beae1` in issues/verify-runs.jsonl: SHA 3b0a3bb6, base 12846688, setup exit 0 and format/typecheck/test exit 0. Read kept logs with akrogon log: `implementation/check-format-1796485749769-1458605.log` (green), `implementation/check-typecheck-1796485753811-1458605.log` (green), and the summary of `implementation/check-test-1796485967139-1458605.log` (1580 pass, 0 fail). No planned test, helper, fixture or runner configuration changed, and no configured check was skipped or filtered. Reused these current green results without another suite run.

The worktree is clean and `git diff --check 76ccdde763c5b676c6a9449eeae1852981f20543..HEAD` is clean. No AREA.md or human documentation changed in the repair. Reopened docs/guide/09-lifecycle.md's review/repair description: the repaired rule agrees with its recorded bug-proof form, so no additional documented behavior changed.

Test-Change audit extension: commit `3b0a3bb605d8ca322a2ec5e4ba3f238994d820f2` has no Test-Change trailer. Its sole changed path, skills/check-issue/SKILL.md, is not a test path under src/test-files.ts. None is required. No test, fixture, snapshot or recorded test output was added, changed or deleted.

No paid session or covered live operation was launched in this re-check. No reusable Nit remains to record as a lesson.


Phase result: `akrogon phase test-step merge --slot B --verdict ready` printed `moved merge` followed by `moved check.repair`. Read state.yaml: the command-owned merge exited for `conflict`, with merge_exit.base `54cd970370f3fd92667893c58560e15ed7a8a5a9`. The review is ready, but the leaf has not merged. The next pass is check.repair B to resolve the recorded merge conflict.


## check.repair merge conflict — 2026-12-05

Received merge-exit `conflict`, base `54cd970370f3fd92667893c58560e15ed7a8a5a9`. The prompt/state supply no run, refusal, base_verdict or top fields. Prior reviewed base `12846688beea8cc1dde62c49db3abe0bfd7a4693`, prior reviewed head `3b0a3bb605d8ca322a2ec5e4ba3f238994d820f2`. Worktree was clean. F1 was already resolved and no Handed to A or operator action remained.

Fetched origin successfully. Rebased onto the recorded base. `check merge-rebase: 1 /home/ivan/Work/infra/akrogon/issues/open/solo-leaf-implement/test-step/implementation/check-merge-rebase-1796486106131-2246938.log` records conflicts in check-issue and plan-issue while applying b0b4ca5e; read back with akrogon log. This is the expected Git conflict, not a failing product check.

The conflict is the planned overlap with added-test-gate. Resolution keeps both true sides: test-step's recorded-run proof and cut-ledger text, plus main's added-file Test-Change reason and plan trailer instruction. The automatic merges in implement-issue and brief-template also keep main's trailer changes. No test expectation, fixture or recording changes.


Rebase completed at `0bd22afd94b297ce52c67cde1087d6019fa825c1` on `54cd970370f3fd92667893c58560e15ed7a8a5a9`. The later application of F1's repair also conflicted in check-issue; its resolution keeps F1's accepted recorded-run clause together with main's new-file reason sentence. Evidence read with akrogon log: `check merge-rebase-continue: 1 /home/ivan/Work/infra/akrogon/issues/open/solo-leaf-implement/test-step/implementation/check-merge-rebase-continue-1796486132288-2248014.log`, then `check merge-rebase-finish: 0 /home/ivan/Work/infra/akrogon/issues/open/solo-leaf-implement/test-step/implementation/check-merge-rebase-finish-1796486145746-2248770.log`.

Rebased commits: b0b4ca5e → `8287e079`, 76ccdde7 → `2cf15cbe`, 3b0a3bb6 → `0bd22afd`. No extra repair commit was needed. No test paths changed, so these commits need no Test-Change trailer.

- **V7:** B computed `git range-diff 12846688beea8cc1dde62c49db3abe0bfd7a4693..3b0a3bb605d8ca322a2ec5e4ba3f238994d820f2 54cd970370f3fd92667893c58560e15ed7a8a5a9..0bd22afd94b297ce52c67cde1087d6019fa825c1` through run-check. Result: `check merge-resolution-range: 0 /home/ivan/Work/infra/akrogon/issues/open/solo-leaf-implement/test-step/implementation/check-merge-resolution-range-1796486156064-2249392.log`. Read the full log: the docs/standing-design commit is unchanged; the other two differ only where their check-issue and plan-issue paragraphs now incorporate main's added-test-gate sentences. Both true sides are preserved, with no new instruction choice or product change.
- **V8:** Ran the required retired-lesson removal helper resolved beside the installed akrogon entry point, `/home/ivan/.akrogon/releases/54cd970370f3fd92667893c58560e15ed7a8a5a9/src/lessons.ts`, comparing origin/main with HEAD and ORIG_HEAD. Result: `check merge-retired-lessons: 0 /home/ivan/Work/infra/akrogon/issues/open/solo-leaf-implement/test-step/implementation/check-merge-retired-lessons-1796486170514-2249789.log`. Read back: `none`. No retirement removal or commit was necessary.

C1–C5 reading on the resolved head: C1's inline test step, restricted plan contents, direct leaf reads and one commit/move command remain intact. Its trailer reference now reaches main's current added-file rule. C2's implementation, deliberate-break exception and read-only helper rules are unchanged. C3 still reviews gap decisions against the brief/design and accepts sufficient recordings, including F1's repaired bug branch, while keeping main's added-file reason audit. C4's proof order, fixed-bug record and cut-ledger allowance remain intact. C5's worker waves and serial-solo behavior are unchanged. This is a preservation of the reviewed choices, not a rewrite. C6 will be rerun in the required full leaf verify because skill inputs changed.

The final branch diff against the new base still contains only the same eight owned skill/human-doc paths. No test, fixture, snapshot, recording, assertion or runner setting changed on this branch. No Nits, operator actions or Handed to A items remain.


- **V9:** Ran `akrogon verify` on committed head `0bd22afd94b297ce52c67cde1087d6019fa825c1` with base `54cd970370f3fd92667893c58560e15ed7a8a5a9`. Leaf receipt `fab2dcad-7e5a-466a-9495-68f6ff6defe0` records setup 0 and format/typecheck/test 0. Read kept output with akrogon log: `implementation/check-format-1796486177679-2250024.log` (green), `implementation/check-typecheck-1796486180539-2250024.log` (green), `implementation/check-test-1796486283345-2250024.log` (1581 pass, 0 fail). The configured test command includes the current real docs-links proof, so C6 is green on the resolved skill inputs. Wall time 15:56:14–15:58:03 UTC, about 109 seconds. No merge_checks command or paid/live proof ran.

Final check.repair outcome: the recorded conflict is resolved, F1 remains resolved, C1–C6 are proven by the reading and current checks above, and the worktree and diff check are clean. Returning to merge with no Handed to A items, operator actions or reusable Nits.
