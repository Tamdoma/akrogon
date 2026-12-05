# Review B: record-allowlist

Date: 2026-12-05. Phase: check.review. Verdict: fix.

Base: `7f63eb96ae7435afdd0793b840a4c8961722f1d7`.
Reviewed head: `8c84505946be28ec481401fc2188bf8e68dc9f52`.
Worktree: `/home/ivan/.akrogon/worktrees/akrogon/record-allowlist`.

## Fixes

### F1: a nested repository beside the leaf records is staged

`src/record-allowlist.ts:24` re-includes every directory at `issues/<section>/<owner>/<leaf>/<directory>/`. Git treats a visible directory containing its own repository as a gitlink, even when its contents would otherwise be ignored. With the committed ignore block, a committed nested repository at `issues/open/grp/leaf/nested`, containing `brief.md`, makes plain `git add issues` print an embedded-repository warning and stage mode `160000` at that path.

This is the nested-repository scenario required by brief done-criterion 1 and design correction #2's promise that a nested repository is never staged. A scenario explicitly named by the criterion blocks without needing an additional production source. Its consequence is an unwanted gitlink in the parent index and a clone that cannot retrieve that nested repository's contents. The same blanket directory re-includes appear in the root `.gitignore`.

Evidence: `check review-b-nested-sibling-argv: 1 implementation/check-review-b-nested-sibling-argv-1796489561817-4003846.log`, read back with `akrogon log`. The probe creates two real Git repositories in a temporary directory, copies the checkout's `.gitignore`, commits the nested `brief.md`, runs `git add issues`, and asserts the criterion's no-warning result. The temporary directory is removed on failure as well as success. Its output includes:

```text
warning: adding embedded git repository: issues/open/grp/leaf/nested
160000 ... 0 issues/open/grp/leaf/nested
```

The plan explicitly acknowledges this failure at chain-visible depths, but a plan cannot narrow the locked design. `tests/record-allowlist.test.ts:57` places the nested repository only inside `implementation/`, so the recorded green does not prove the broader required result. Repair must resolve the contract violation and supply accepting proof. Do not silently substitute the plan's depth restriction for the design's guarantee.

### F2: the new test file lacks its required justification and break evidence

The branch adds `tests/record-allowlist.test.ts`, but the plan never explains why a step in the existing command tests cannot provide its proof. Its `Test commit` section instead says the new file needs no trailer. The only trailers naming this file cite a sort correction and formatting, neither the gap requiring a new file. That does not satisfy check-issue's new-file audit or standing-design's proof order.

The recorded planning runs also do not show the relevant kept tests staying green under the break the new file catches. `check c1-allowlist-red: 1 implementation/check-c1-allowlist-red-1796482619493-541658.log` runs only the new file. On the same missing-module implementation, `check c2-inittests-red: 1 implementation/check-c2-inittests-red-1796482625124-542446.log` has seven failures in the changed init tests. The implementation report records no later deliberate break establishing the new file's distinct gap with the relevant kept tests green.

The source is this branch's added proof file and its actual kept runs, rather than a hypothetical test. The consequence today is missing required evidence for choosing and retaining a separate proof file. Record the new-file gap and why the earlier proof forms do not hold, supply the required same-head break evidence with the relevant kept tests, and cite the addition's gap in a `Test-Change` trailer. This is a proof/provenance repair, not permission for unrelated tests or product changes.

## Verification

- The recorded targeted proofs are current: `check allowlist-rebased: 0 implementation/check-allowlist-rebased-1796489145630-3395408.log` has 5 passes, and `check inittests-rebased: 0 implementation/check-inittests-rebased-1796489146375-3396939.log` has 33 passes. Both were read with `akrogon log`.
- Verify receipt `9a713fae-5915-4f21-8978-cef12a734138` completed setup, format, typecheck and test with exit 0. Its test log records 1,614 passes across 112 files, followed by 190 passes across the three changed test files. The format, typecheck and test logs were read with `akrogon log`. No planned command or case was filtered out.
- The receipt and targeted proofs name `72f8d666`; that commit and the reviewed head have the identical tree `94c967ee0a620d42b245ef923865eaa2ced6f3cd`. The later commit adds only a commit-message trailer. A redundant full verify was unnecessary.
- The first `review-b-nested-sibling` invocation used stdin with `python3 -`; run-check did not forward that script, so its empty exit-0 log is not proof. The explicit `python3 -c` invocation above is the actual reproduction. Both completed normally and left no capture pair.
- No covered live operation, credential, environment input or paid session was used. Observed paid launches: zero. No operator action is needed to conduct this review.
- Git worktree clean. No code or test edits and no commits were made during review.

## Test-Change trailers

All trailers in `7f63eb96..8c845059`, assessed against `src/test-files.ts`:

| Commit | Path | Cited source and assessment |
| --- | --- | --- |
| `c20425b9` | `tests/init.test.ts` | Brief criteria 1–2. Replacing the retired ignore expectations with the exported block is supported. |
| `c20425b9` | `tests/close-pack.test.ts` | Brief criteria 1 and 4. Retired log-line assertions no longer describe init; changing the stranded record to allowlisted `design.md` preserves the sync assertion under the new contract. |
| `934e8f87` | `tests/record-allowlist.test.ts` | Real `git ls-files` byte ordering. Correcting `USAGE.md` ordering preserves the exact-set assertion. Does not justify adding the file. |
| `934e8f87` | `tests/init.test.ts` | Brief criterion 2. Checking the configured `work/trees` path instead of the substring `trees` avoids rejecting the required `/issues/worktrees/` rule. |
| `04858b43` | `tests/record-allowlist.test.ts` | Recorded format failure. Whitespace-only change, accepted. Does not justify adding the file. |
| `8c845059` | `tests/AREA.md` | Plan affected-docs list. Documentation-only wording change, accepted. |

No deleted test file or ledger exemption appears in the diff. The new-file addition's missing rationale is F2.

## Docs, indexes and plan decisions

Opened the changed-behavior pages `docs/reference/files.md` and `docs/guide/02-set-up-a-repo.md`, the top index and both affected area files. The new tracking descriptions match the intended allowlist. Already tracked records remain tracked until prune-records, as the design explicitly excludes untracking here. Per-chart source folders are outside the design's literal central `issues/chart/sources/**` exception, so implementing that explicit scope is accepted rather than widened.

The plan's D1–D7 were judged against the brief and design despite its older `Decisions` structure. The nested-repository narrowing is rejected as F1. The proof-file choice lacks its required rationale and evidence as F2. No model-choice gate or model-written-text check was introduced.

Each changed AREA file's named paths was listed from the repository root. Kept trace: `check review-b-area-paths: 0 implementation/check-review-b-area-paths-1796489655205-4011258.log`, read back with `akrogon log`. Added references resolve. `skills/<name>` is an explicit template, not a literal missing target. `tests/hc-*.test.ts` resolves as a glob. `tests/budget.test.ts` is absent, but its unchanged pointer was already in the base and concerns the retired budget surface, with no affected criterion or current dead-pointer consequence established in this leaf. It is not a Fix here.

No lesson removal appears in the diff. No Nits or Operator actions.

## 2026-12-05 check.repair

Input head and output head: `8c84505946be28ec481401fc2188bf8e68dc9f52`. Base remains `7f63eb96ae7435afdd0793b840a4c8961722f1d7`. Both initial Fixes remain open. Routing was decided before any edit to code, tests or plan.

### Handed to A

- **F1:** product-and-proof pair. The unchanged criterion-1 test covers only `implementation/nested` and already passes on the broken head. No unchanged accepting proof covers the shallow sibling repository reproduced in the review. B wrote that review probe, so it cannot serve as the independent proof accepting B's own code repair. A must handle the defect with its accepting proof, preserving the locked design or taking its locked-decision stop if that result cannot be delivered. B makes no design edit.
- **F2:** planner's proof-form choice. The decision to add and retain a separate test file lacks its required earlier-form comparison and evidence. This is not merely a missing case or recording for a settled criterion proof, nor a wrong expectation with a cited replacement. The original writer must record or redo the choice with that missing input, then supply the break evidence and addition trailer if it retains the file. B does not decide the planner's permanence choice, remove its tests, or invent its rationale. The rationale, resulting file disposition and accepting evidence stay together with A.

This routing applies check-issue's `check.repair` rules: "when a Fix needs both a code change and the proof that accepts it, and no unchanged proof covers the repaired behavior, the pair goes under `Handed to A`" and "A recorded model choice goes under `Handed to A`, and A has the writer redo it with the named harm as new evidence". Skill source: `/home/ivan/.codex/skills/check-issue/SKILL.md`.

Repaired by B: none. Commits: none. The worktree remains clean, and no code, test, helper, configuration, lockfile or proof input changed. Existing review evidence therefore stands without reruns. No `akrogon verify` was run because the destination is `check.fix`, not merge. No missing machinery, Operator action, live operation or paid launch is involved. No documentation behavior changed during this pass. Requested destination: `check.fix` for A to repair F1 and F2.

## 2026-12-05 contract amendment (chart door t126)
- **F1:** resolved by amending the contract, not by code. Design correction #3 scopes "a nested Git repo is never staged" to positions the chain hides (inside `implementation/` and deeper noise), and done-criterion 1 now places the nested repo inside the leaf's `implementation/` folder. The shallow sibling repo in `check review-b-nested-sibling-argv` is outside the amended contract. The existing criterion-1 test (`tests/record-allowlist.test.ts:57`) is the accepting proof. B re-checks F1 against the amended design and brief.

## 2026-12-05 check.review after check.fix

Verdict: **fix**. F2 is resolved. F1 remains open within the amended scope.

Prior reviewed base/head: `7f63eb96ae7435afdd0793b840a4c8961722f1d7` / `8c84505946be28ec481401fc2188bf8e68dc9f52`.
Current base/head: `916b66ec0d635fdce5799d14d6691ad14297e83a` / `2abec4e58babdae2947d42dcf2c35f05e96f8904`.

### F1 confirmation: amended protected position still stages a nested repository

The contract amendment removes the original shallow sibling example from scope. It does not resolve F1 for every position still promised by correction #3 and amended criterion 1. A nested repository at `issues/open/grp/leaf/implementation/implementation`, containing a committed `brief.md`, is inside the leaf's `implementation/` folder. With the committed ignore block, plain `git add issues` stages that repository as mode `160000` and emits the embedded-repository warning, while the parent leaf's `brief.md` is also staged.

The root cause is `src/record-allowlist.ts:38`, `!/issues/**/implementation/`, mirrored at `.gitignore:45`. That later rule re-includes a directory named `implementation` even when it is below the leaf's implementation folder and the depth chain had hidden it. The named-directory negation defeats the protection the amended contract relies on. The consequence is the same unwanted gitlink and missing nested contents on a clone identified in F1.

Evidence: `check review-b-amended-implementation-name: 1 implementation/check-review-b-amended-implementation-name-1796491854655-283001.log`, read back with `akrogon log`. The real-Git probe copies the committed block into a fresh temporary repo, creates and commits the nested repo's `brief.md`, runs `git add issues`, and asserts no gitlink and no warning. Both repos are removed on exit, including failure. This is confirmation of the existing nested-repository finding against the amended protected boundary, not a new unrelated defect. Amended criterion 1 explicitly names a folder containing its own `.git` inside `implementation/`, without excluding a folder named `implementation`; design correction #3 also promises that protected position. No additional production source is required for this named criterion scenario.

The report's amended-scope probe confirms ordinary nested names at epic and direct positions, but does not exercise this re-included name. Its statement that deeper noise is unreachable by chain construction overlooks the later name-based directory negation. The product and existing criterion test did not change, so the prior repair narrowed the contract without addressing this remaining instance of the same mechanism. F1 needs a resolution covering the amended protected boundary and accepting evidence. The two locations above are the shared definition and its agreement-tested committed copy.

### F2 resolved

The writer redid the proof-form choice in the plan's dated implementation note, weighing the previously missing earlier-form comparison. The brief expressly requires own tests. The retained file's exact staged-set and deeper chain-shape checks fill a gap absent from the existing init and owner-completion tests. This recorded choice now weighs the required inputs, and its kept evidence supports the claimed gap.

`check allowlist-break-evidence: 1 implementation/check-allowlist-break-evidence-1796490814269-4063824.log` removes the direct-owner directory chain link: the new file has two failures while every kept init and owner-completion test passes. The reverted-state run, `check allowlist-after-revert: 0 implementation/check-allowlist-after-revert-1796490837687-4066930.log`, has all 35 tests passing. Both logs were read with `akrogon log`; no tests or cases were filtered out. Commit `f6d5d121` supplies the addition's missing gap citation. F2 requires no further repair.

### Repair and rebase review

B computed and read `git range-diff 7f63eb96..8c845059 916b66ec..2abec4e5` itself. Kept evidence: `check review-b-repair-range: 0 implementation/check-review-b-repair-range-1796491780411-276743.log`, read back with `akrogon log`. The changed commits preserve the same allowlist implementation and tests. The test edits carry over from upstream's close-pack to owner-completion rename. The conflict resolutions retain upstream's owner-completion descriptions and the leaf's tracking notes in `docs/reference/files.md`, and retain the new test pointer while removing the obsolete init-log wording in `tests/AREA.md`. The three added commits are trailer-only. Main's separate close-drops-evidence changes were not reviewed as this leaf's repair.

The report names proof head `f6d5d121`; it and current head `2abec4e5` have identical tree `8629f70637243b4fe0244bc66c91ee5ce4265dac`. Verify receipt `038af91b-4d0e-4fcc-bdfd-78c35c662e8a` completed setup and format, typecheck and test with exit 0. Read the recorded format/typecheck logs and test summaries through `akrogon log`: 1,607 suite tests pass, followed by 175 passes across the three changed test files. The test file rename changes the planned support command's path to `tests/owner-completion.test.ts`; its carried assertions and all criterion tests ran after the rebase. No leaf change skips or disables a planned test.

Also read `check amended-scope-probe: 0 implementation/check-amended-scope-probe-1796491686770-270786.log` and `check f1-impossibility-probes: 0 implementation/check-f1-impossibility-probes-1796490864845-4070572.log`. Their reported ordinary-name outcomes stand. Neither establishes the universal amended claim contradicted by F1's new probe. The red is caused by this leaf's ignore definition, so no unrelated-red retry or known-red procedure applies.

### Test-Change trailers on the current range

All trailers in `916b66ec..2abec4e5`, judged under the unchanged `src/test-files.ts` rules:

| Commit | Path | Assessment |
| --- | --- | --- |
| `b33ca3b4` | `tests/init.test.ts` | Brief criteria 1–2, same accepted exported-block expectation update as the original review. |
| `b33ca3b4` | `tests/close-pack.test.ts` | Brief criteria 1 and 4, accepted original source; upstream renamed the file. |
| `98f965ec` | `tests/record-allowlist.test.ts` | Real git byte ordering, unchanged accepted correction. |
| `98f965ec` | `tests/init.test.ts` | Brief criterion 2's configured worktree path, unchanged accepted correction. |
| `d7435012` | `tests/record-allowlist.test.ts` | Recorded formatting failure, unchanged whitespace-only correction. |
| `0477fa79` | `tests/AREA.md` | Plan affected-docs list, accepted wording update with the rebase resolution checked above. |
| `f6d5d121` | `tests/record-allowlist.test.ts` | Exact-set and chain-shape proof gap, supported by the redone choice and same-run break evidence. Resolves F2. |
| `51fb859c` | `tests/owner-completion.test.ts` | Brief criteria 1 and 4, same changes carried through the upstream rename. Accepted. |
| `2abec4e5` | `tests/close-pack.test.ts` | Explicit upstream rename absorption, corroborated by range-diff. Accepted. |

No new test file or ledger exemption was added by repair.

### Docs, paths and disposition

Opened the current tracking descriptions in `docs/reference/files.md` and `docs/guide/02-set-up-a-repo.md`. No documented product behavior changed in the code repair because no product code changed; the amended leaf contract is addressed above. Conflict-resolved descriptions preserve both sides without a new incorrect claim.

Listed each affected AREA file's named paths from the repo root, one command per file, and read the kept logs: `check review-b-recheck-src-paths: 0 implementation/check-review-b-recheck-src-paths-1796491814304-281568.log` and `check review-b-recheck-tests-paths: 0 implementation/check-review-b-recheck-tests-paths-1796491814463-281648.log`. All repair-added references resolve. The pre-existing absent `tests/budget.test.ts` pointer has the same non-blocking disposition as the initial review. `skills/<name>` is a template and the hc test glob resolves.

No Nits, lesson removal or Operator action. No live operation, paid launch, code/test edit or commit by B. Worktree clean. Existing green checks were reused rather than rerun; the specific amended-scope concern received the real-Git probe above. Requested destination: `check.repair`, with F1 open and F2 closed.

## 2026-12-05 check.repair after amended-scope re-check

Input and output head: `2abec4e58babdae2947d42dcf2c35f05e96f8904`. Base: `916b66ec0d635fdce5799d14d6691ad14297e83a`. Latest re-check findings read: F1 open, F2 resolved. Routing decided before editing code, tests or plan.

### Handed to A

- **F1:** product-and-proof pair under check-issue's `check.repair` exception. The pattern definition needs a behavioral resolution, while the unchanged criterion test and A's amended-scope probes all pass on the failing head because they use ordinary nested directory names. No unchanged independent proof catches `implementation/implementation`. The red confirmation was written by B in this leaf, so it cannot accept B's own code repair. A must deliver the resolution and its accepting proof together, with the amended brief and design preserved, or follow its locked-decision stop if that result is undeliverable.

The earlier repair missed this instance because it amended the scope and confirmed ordinary names without changing the later `!/issues/**/implementation/` re-include. The latest red evidence remains `check review-b-amended-implementation-name: 1 implementation/check-review-b-amended-implementation-name-1796491854655-283001.log`, already read back and retained above. Source search for the rule, exported patterns and writer finds the definition at `src/record-allowlist.ts:38`, its committed copy at `.gitignore:45`, `allowlistBlock()` consuming the definition, and the init write calling `applyAllowlist` at `src/init.ts:74`; tests read the same export. These are one shared rule and its agreement-tested copy, not separate writers to patch. The repeated mechanism and the missing accepting case stay in the F1 handoff.

F2 remains closed. B repaired no Fix and made no commit. The input head, worktree and all proof inputs are unchanged, so the recorded red and green evidence stands without reruns. No `akrogon verify` is run for a `check.fix` move. No new Operator action, missing machinery, live operation or paid launch is involved. No documentation behavior changed during this pass. Requested destination: `check.fix`, with F1 alone handed to A.

## 2026-12-05 check.review of F1 product repair

Verdict: **fix**. F1's reproduced nested-repository case is fixed. F2 remains closed. New repair-introduced blocker: F3.

Base remains `916b66ec0d635fdce5799d14d6691ad14297e83a`. Prior reviewed head: `2abec4e58babdae2947d42dcf2c35f05e96f8904`. Reviewed head: `c297145d7f9ed0d6042e6e4a15957a6ecc244d5e`.

### F3: a valid leaf named implementation loses its implementation report

The new `/issues/**/implementation/implementation/` rule at `src/record-allowlist.ts:45`, mirrored in `.gitignore:48`, hides the real report directory of any leaf whose slug is `implementation`. For the ordinary standalone layout, that report is `issues/open/work/implementation/implementation/report.md`. The leaf's `brief.md` still stages, but its implementation report no longer does.

Realistic source and trace: charting writes the chosen slug's folder beneath its owner (`skills/chart-issues/assets/shapes.md` handoff instructions), and `implementation` is permitted by `src/state.ts:138`'s slug schema. `slugLeafFolders` at `src/state.ts:242` resolves `issues/open/<owner>/<slug>` without reserving that name. The implement-issue workflow then writes `implementation/report.md` under that leaf, as documented in `docs/reference/files.md:57`. This valid chart/lifecycle path reaches the new ignore rule. The repair's comment that no real leaf produces the path is contradicted by that supported input.

Consequence today: plain `git add issues` omits this allowlisted implementation report, and sync's `git ls-files --others --exclude-standard` listing omits it as well. The report stays local rather than being saved with the leaf core. This violates the brief's tracking contract and done-criterion 1's leaf `implementation/report.md` outcome, and the design's preserved report allowlist. It is a regression introduced by `c297145d`, not an unrelated old gap.

Evidence: `check review-b-implementation-leaf-report: 1 implementation/check-review-b-implementation-leaf-report-1796492370501-666863.log`, read back with `akrogon log`. One real-Git probe uses separate fresh temporary repos for the prior head's ignore block and the repaired block, creates the same supported leaf brief and report in each, then runs `git add issues`, `git ls-files issues` and `git check-ignore -v --no-index --non-matching`:

- Before: both the brief and `issues/open/work/implementation/implementation/report.md` stage.
- After: only the brief stages. Git identifies `/issues/**/implementation/implementation/` as the rule ignoring the report.

The probe asserts that the report stages and fails on the reviewed head. Its temporary repos are removed on exit, including failure. Repair must retain the required report tracking while resolving the nested-repository finding. No valid-slug exclusion is authorized by the current contract.

### Earlier findings and proof review

**F1:** accepted for the reproduced `leaf/implementation/implementation` nested repository. Commit `24462cc5` adds that scenario to the kept criterion-1 test before the product change. `check repro-red: 1 implementation/check-repro-red-1796492123492-297296.log` shows that exact test failing with the embedded warning on the unfixed product. `check fix-green: 0 implementation/check-fix-green-1796492137648-298169.log` has all 35 criterion/init/owner-completion tests passing after the fix. Both logs were read with `akrogon log`. The red reproduction intentionally selects its single test; the green run includes every planned criterion and support test without filtering. No expectation was widened. F3 is the separate regression caused by the new re-hide rule.

**F2:** prior proof-form choice and break evidence remain accepted, unchanged by this repair.

B inspected only `2abec4e5..c297145d`: one added nested-repo scenario, the shared pattern definition and its committed `.gitignore` copy. B also computed and read `git range-diff 916b66ec..2abec4e5 916b66ec..c297145d`; kept evidence is `check review-b-second-repair-range: 0 implementation/check-review-b-second-repair-range-1796492398230-667853.log`. It confirms nine unchanged prior commits and the two repair commits, with no rebase or main changes to review.

The nine Test-Change trailers listed in the previous re-check remain unchanged. The only added trailer is in `24462cc5`, for `tests/record-allowlist.test.ts`, citing the reviewed nested-repository bug and its operator-evidence scenario, stating one added scenario and no changed expectation. Its scope is supported independently by amended criterion 1 and the recorded real-Git failure, so it is accepted. `c297145d` changes no test. No test file was added, removed or renamed by this repair, and no ledger exemption is claimed.

Verify receipt `be358fff-eb09-4d1f-b86f-d6dc13217913` names the exact reviewed head and tree `41f03c05e7ae927221aab3aef99695e813f8db6f`. Setup, format, typecheck and test completed with exit 0. Read format/typecheck logs and test summaries through `akrogon log`: 1,607 suite passes and 175 passes across the three changed test files. All recorded proof runs are after the reproduction's latest change. Green checks do not cover F3's valid-slug case, which the new probe demonstrates. This red is directly caused by the leaf repair, so the unrelated-red retry and known-red procedure does not apply.

Opened the unchanged tracking documentation in `docs/reference/files.md` to check the report contract. The intended documented behavior remains report tracking, which F3 breaks. No AREA file or index changed in this repair, so the prior path-listing evidence stands. No lesson change, Nit or Operator action.

No code/test edits or commits by B. Worktree clean and `git diff --check` passes. No live operation, environment input or paid launch. No redundant suite rerun: the specific regression was checked with the real-Git probe above. Requested destination: `check.repair`, with F3 open and F1/F2 closed.

## 2026-12-05 check.repair for F3

Input/output head: `c297145d7f9ed0d6042e6e4a15957a6ecc244d5e`. Base: `916b66ec0d635fdce5799d14d6691ad14297e83a`. Latest re-check read: F3 alone is open. F1 and F2 remain closed. Routing decided before any code, test or plan edit.

### Handed to A

- **F3:** product-and-proof pair under check-issue's `check.repair` exception. Fixing the report-tracking regression needs a product change and accepting proof for the valid leaf slug `implementation`. The kept tests exercise report paths for `leaf`, `lfx` and `lfy`, and still pass on the defective head. None proves this slug's report remains tracked. B wrote the review's failing probe in this leaf, so it cannot accept B's own code repair. A must deliver the product resolution and its proof together, preserving the required report allowlist and the accepted F1 behavior.

Confirmed the shared rule at `src/record-allowlist.ts:45` and its committed copy at `.gitignore:48`. Re-read the retained evidence with `akrogon log`: `check review-b-implementation-leaf-report: 1 implementation/check-review-b-implementation-leaf-report-1796492370501-666863.log`. It stages the supported leaf report with the preceding block and omits it with the current block. The current head and inputs are unchanged, so no rerun is needed. The failure is product behavior, not a wrong expectation or proof command that B can correct independently.

B repaired no Fix and made no commit. No code, tests, plan, helper, configuration, lockfile or documentation behavior changed. Worktree clean. No Operator action, missing machinery, live operation or paid launch is identified. No `akrogon verify` is run for the `check.fix` move. Requested destination: `check.fix`, with F3 alone handed to A.

## 2026-12-05 contract amendment #4 (chart door t126)
- **F3:** resolved by design correction #4 (O2): tracking every legal slug's allowlisted files outranks hiding nested repos. A removes the `implementation/implementation/` re-hide and the criterion-1 test step that expects a nested repo at `leaf/implementation/implementation` to stay hidden (that step's expectation contradicts correction #4), and proves that a leaf named `implementation` keeps its report in both grp and epic shapes. B re-checks F3 against the amended design and brief. A nested repo at `implementation/implementation/` being staged with git's warning is accepted behavior, not a Fix.

## 2026-12-05 check.review of F3 repair and correction #4

Verdict: **ready**. F1, F2 and F3 are closed under the current brief and design. No remaining Fix, Nit or Operator action.

Base: `916b66ec0d635fdce5799d14d6691ad14297e83a`. Prior reviewed head: `c297145d7f9ed0d6042e6e4a15957a6ecc244d5e`. Reviewed head: `6c26c4ddf4ec244485a79080e79f79ca04913b0a`.

### Findings resolved

- **F3:** the report-hiding rule is removed from the exported definition and the committed `.gitignore`. The kept tests now create reports for leaves named `implementation` in standalone, epic and dropped direct-owner layouts, and independently expect every report in the exact staged set. No slug restriction or additional ignore mechanism was introduced.
- **F1:** correction #4 explicitly prioritizes tracking legal leaf records over hiding a nested repository at the collision path. The earlier `implementation/implementation` noise scenario is therefore outside the current guarantee, and its removal is supported by the amended contract. The ordinary `implementation/nested` repository scenario remains, together with the other criterion-1 exclusions and deeper-noise checks, and passes. The accepted embedded-warning behavior at the excluded collision is not a remaining finding.
- **F2:** the prior accepted proof-form choice, evidence and addition citation are unchanged.

### Repair scope and trailers

B reviewed only `c297145d..6c26c4dd`: the new valid-slug report cases, the contract-supported removal of the conflicting noise scenario, removal of the re-hide rule and its explanatory comment update. The pattern export and committed copy agree. No other product surface changed.

B computed and read `git range-diff 916b66ec..c297145d 916b66ec..6c26c4dd`; kept evidence: `check review-b-f3-range: 0 implementation/check-review-b-f3-range-1796494738758-1516168.log`, read back with `akrogon log`. All eleven prior commits are unchanged, followed by four repair commits. No rebase or main-code change is part of this review.

Earlier range trailers remain listed and accepted in the preceding reviews. The only additional Test-Change trailers are:

| Commit | Path | Assessment |
| --- | --- | --- |
| `c4bf30de` | `tests/record-allowlist.test.ts` | F3's supported charting slug and report-writing path. Adds standalone/direct report cases without changing an existing expectation. Accepted against the original red run. |
| `c1c4a653` | `tests/record-allowlist.test.ts` | Design correction #4. Adds the epic report reproduction and removes only the noise scenario whose required result the amendment excludes. Accepted against the amended contract and red run. |

The product commits change no test. No test file was added, deleted or renamed, and no ledger exemption is claimed.

### Evidence

Read these targeted logs with `akrogon log`:

- `check f3-repro-red: 1 implementation/check-f3-repro-red-1796493841107-752720.log`: the standalone and direct reports are missing under the original broken block.
- `check c4-repro-red: 1 implementation/check-c4-repro-red-1796494526471-1152650.log`: after the intermediate repair, the epic report is still missing, and its new exact-set assertion fails before the final product fix.
- `check c4-fix-green: 0 implementation/check-c4-fix-green-1796494539423-1155642.log`: all five criterion tests and the init/owner-completion support suites pass, 35 tests total, including every added report case. No planned case is skipped or filtered. This run follows the latest test change and the final pattern change.

Verify receipt `72509c8a-ba26-4196-8f5b-866045c4dba1` names exact head `6c26c4dd` and tree `659b5beac99737839ede57e50149ffd6372f15c1`, matching the current worktree tree. Setup, format, typecheck and test all completed with exit 0. Read format/typecheck logs and test summaries through `akrogon log`: 1,607 suite passes, followed by 175 passes across the three changed test files. The planned criterion proofs and configured checks are current. No fresh suite run is needed for review.

Opened the current tracking descriptions in `docs/reference/files.md` and `docs/guide/02-set-up-a-repo.md`; the repaired report behavior meets their intended contract. No AREA or index file changed in this repair, so the prior path-listing review remains applicable. The accepted collision behavior is stated in correction #4 and the updated source comment. No further documentation change is required for this repair.

Worktree clean and `git diff --check` passes. No code/test edit or commit by B, no lesson change, no live operation, environment input or paid launch. Requested destination: `merge`, verdict `ready`.
