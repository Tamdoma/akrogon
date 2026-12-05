# Review B: close-drops-evidence

Date: 2026-12-05
Phase: check.review (initial, implement: inline, B alone)
Base: 61a934e77239a808d3f0a1ccd19c341114c46e7e
Reviewed head: 9a4f53ef823a120c959dde7fbe0535e05da94f98
Verdict: fix

## Fixes

### F1: Update the test index for the renamed and retired pack tests

Location: `tests/AREA.md:32`.

Realistic source and trace: the configured grounding index, `docs/reference-index.md:4`, directs a reader investigating command scenarios to `tests/AREA.md`. Its capture/completion entry still points to `tests/close-pack.test.ts` and `tests/folder-pack.test.ts` and describes tests of the retired pack command. This diff renames the first file to `tests/owner-completion.test.ts` and deletes the second. Following those references now reaches missing files instead of the maintained completion suite.

Live listing: `check review-b-test-index: 0 /home/ivan/Work/infra/akrogon/issues/open/issues-retention/close-drops-evidence/implementation/check-review-b-test-index-1796488691003-2180039.log`, read back with `akrogon log`, reports both paths as `MISSING`. The separate missing `tests/budget.test.ts` reference predates this diff and is outside this finding.

Contract hit: plan D7 and wave U2 explicitly require `tests/AREA.md` to reflect the retired writer and renamed/deleted tests. The implementation report claims that update in its changed-files list, but `git diff --name-status 61a934e7..HEAD` contains no change to `tests/AREA.md`.

Repair: update this entry to point to `tests/owner-completion.test.ts`, describe its surviving close/capture coverage and remove the retired pack-test descriptions. Correct the report to match the delivered change. No new test is needed for this documentation repair. Verify the referenced paths exist and the descriptions agree with the maintained tests.

## Verification evidence

All log names below are under this leaf's `implementation/` directory. I read them through `akrogon log`.

| Proof | Current green evidence |
| --- | --- |
| Criterion 1: close sweep with real Git index, nested repos, tracked archive, symlink target and markers | `check-c1-close-sweep-1796488584775-2163318.log`: 1 pass, 0 fail |
| Criterion 2: pack unknown and absent from help | `check-c2-pack-gone-1796488585016-2163892.log`: 1 pass, 0 fail |
| Criterion 3: human closing report, no log alert | `check-c3-status-human-1796488585209-2164078.log`: 1 pass, 0 fail |
| Criterion 3: JSON closing entries | `check-c3-status-json-1796488585406-2164220.log`: 1 pass, 0 fail |
| Criterion 4: unchanged archive reader | `check-c4-log-archive-1796488585689-2164361.log`: 1 pass, 0 fail |
| Completion control suite | `check-pass-owner-completion-1796488586123-2164557.log`: 8 pass, 0 fail |
| Unchanged capture/close locking control suite | `check-pass-durable-1796488589417-2165623.log`: 5 pass, 0 fail |

I also read the planning red logs for criteria 1, 2 and both criterion-3 surfaces (`check-plan-red-c1-1796482245731-496412.log`, `check-plan-red-c2-1796482250905-497144.log`, `check-plan-red-c3-human-1796482253212-497873.log`, `check-plan-red-c3-json-1796482256036-498541.log`). They fail on retained non-text, the still-dispatched pack command and the old unpacked status surface, respectively. The plan records the additional sweep/status violation probes. These tests are mechanical at the real CLI/filesystem boundary and do not mock the unit under test or decide model-written choices.

The completed verification receipt `979a91b1-496f-4dc5-b0bc-8d1f1cb1ceaa` names the reviewed head and base, setup 0 and format/typecheck/test exit 0. Its commands match the configured checks, including the changed-test reruns. Logs: `check-format-1796488436167-1551339.log`, `check-typecheck-1796488439072-1551339.log`, `check-test-1796488556601-1551339.log`. The earlier doc em-dash failure was repaired before this receipt. No known-red cover is needed. No planned test or runner was skipped, filtered away from its planned cases or disabled by the implementation. All reported current proofs follow the latest source/test changes. I reused those green runs instead of repeating the suite.

Criterion 5: read the changed skill and documentation text. The three chart pack instructions are removed, the two seat skills require scratch repos/copies under `$TMPDIR`, rebuilt per seat and never under `~/.akrogon` or `issues/`, and no `akrogon pack` instruction remains in the criterion's named surfaces. Completion docs describe the sweep and retained archive reader. The affected test index is the remaining defect F1.

Area audit: `check review-b-area-paths: 0 /home/ivan/Work/infra/akrogon/issues/open/issues-retention/close-drops-evidence/implementation/check-review-b-area-paths-1796488690805-2179953.log`, read back with `akrogon log`, lists the concrete paths named by changed `src/AREA.md`; all exist. I followed the configured reference index to the unchanged test index, producing F1.

The sweep uses the existing exclusive owner lock and marker/move sequence, reads the repo's index once, removes nested Git holders whole and unlinks other untracked non-text entries without following symlinks. The archive reader and capture helpers remain. The plan's manual cleanup of a stranded closed-owner marker is consistent with the brief/design. There is no separate Gap decisions section or model-choice criterion. Excluded chart pruning and allowlist work are untouched. No paid sessions, covered operations or operator actions occurred.

## Test-Change trailers

The nine trailers below are on `df33ffd797e2a0b88bd16533600b34a6e1a8e928` in `61a934e7..HEAD`:

```text
Test-Change: tests/close-pack.test.ts close-drops-evidence brief: renamed to owner-completion.test.ts with pack cases deleted, since the pack writer and command retire
Test-Change: tests/owner-completion.test.ts close-drops-evidence brief criterion 1: renamed from close-pack.test.ts, pack-conflict/symlink-refusal/failed-close-marker/nested-pack cases deleted with the retired feature, completion and criterion-1 cases added
Test-Change: tests/folder-pack.test.ts close-drops-evidence brief: akrogon pack retires, its feature tests deleted as a batch
Test-Change: tests/cli-help.test.ts close-drops-evidence brief criterion 2: pack membership assertion removed, unknown-command test added
Test-Change: tests/status.test.ts close-drops-evidence brief criterion 3: unpacked-folders test rewritten as closing-marker test
Test-Change: tests/status-json.test.ts close-drops-evidence brief criterion 3: unpacked field renamed closing, closing-entries test added
Test-Change: tests/docs-links.test.ts close-drops-evidence brief: the pack-literal contract test deleted with the retired feature
Test-Change: tests/command-reference.test.ts close-drops-evidence brief: the pack contract entry deleted with the retired verb
Test-Change: tests/run-check-echo-lock.test.ts close-drops-evidence: stale pack-lock comment renamed to capture lock
```

Judgment: accepted against the cited brief and design. Pack tests retire as one feature batch. The changed symlink and archive expectations follow the explicit unlink and tracked-only retention decisions. Nested-log coverage moved into the criterion-1 case. The new named path is a rename of the existing completion suite, not a separate test-file expansion, and the criterion cases use existing CLI test files. The final trailer covers only a stale assertion message. No test-content change lacks a trailer under `src/test-files.ts`.

## Nits and operator actions

None.

## check.repair: 2026-12-05

F1 repaired in `db8916ea1eadc1bd006933fffb4b1e023a2f8762`, based on reviewed head `9a4f53ef823a120c959dde7fbe0535e05da94f98`. This is a documentation Fix owned by B under check.repair. No product code, test cases, proof commands, fixtures or configuration changed.

Before: `tests/AREA.md:32` named `tests/close-pack.test.ts` and `tests/folder-pack.test.ts` and described pack conflict/refusal behavior. The review's kept listing proved both paths missing. After: the entry names `tests/owner-completion.test.ts`, describes text/tracked retention, non-text/nested-repo/symlink deletion, marker cleanup/retry, archive readability and the remaining capture/sync/init refusals. The retired pack descriptions are removed. I compared the descriptions with the existing test cases. The report now records that the implementation pass omitted this index edit and B supplied it.

After evidence: `check repair-b-test-index: 0 /home/ivan/Work/infra/akrogon/issues/open/issues-retention/close-drops-evidence/implementation/check-repair-b-test-index-1796488839907-2526307.log`, read back with `akrogon log`, lists the updated references as existing. The previously noted unrelated `tests/budget.test.ts` pointer is unchanged. Before evidence remains `check-review-b-test-index-1796488691003-2180039.log`.

The repair commit carries `Test-Change: tests/AREA.md plan D7 and review-B F1: replace retired pack test references with the maintained completion suite, documentation only, no test cases or expectations changed`. This satisfies the path rule for a file under `tests/` without adding a test of prose.

Existing criterion 1-4 green proof and capture/completion controls remain valid: their source, tests, commands, helpers, fixtures, config and lockfiles did not change. Criterion 5 still holds by reading the skill/doc diff. Fresh committed-head `akrogon verify` passed: `verify leaf db8916ea1eadc1bd006933fffb4b1e023a2f8762: green`. Receipt `b0316af8-d442-488c-bff2-b1b2427dcf39`, elapsed 123.86 seconds, setup/format/typecheck/test all exit 0. Logs read back with `akrogon log`: `check-setup-1796488850238-2527212.log`, `check-format-1796488853367-2527212.log`, `check-typecheck-1796488856210-2527212.log`, `check-test-1796488973960-2527212.log`. The required full suite and changed-test reruns completed green. No merge_checks command was run.

Repair verdict: ready. F1 is resolved.

Handed to A: none. Open operator actions: none. Reusable Nits: none.

## check.repair: 2026-12-05, merge conflict

Incoming merge exit: `reason=conflict`, `base=7f63eb96ae7435afdd0793b840a4c8961722f1d7`. The state carries no `run`, `refusal`, `base_verdict` or `top` for this exit.

Prior base: `61a934e77239a808d3f0a1ccd19c341114c46e7e`.
Prior head: `db8916ea1eadc1bd006933fffb4b1e023a2f8762`.
Target: `7f63eb96ae7435afdd0793b840a4c8961722f1d7` (fetched origin).
Resolved head: `916b66ec0d635fdce5799d14d6691ad14297e83a`.

Rebased the six leaf commits onto the supplied target. Two documentation conflicts were resolved by keeping both changes: `src/AREA.md` retains main's bun-test path refusal and `./tests/phase.test.ts` command while removing pack and reporting `Closing:`; `docs/reference/files.md` retains main's B-only inline review explanation while removing pack from owner-lock behavior. No test cases, assertions, fixtures or recorded output were changed to resolve the conflicts. F1 remains repaired in replayed commit `916b66ec` (formerly `db8916ea`). There was no unresolved product Fix or locked decision to hand to A.

Rebase command evidence, all under `implementation/` and read back with `akrogon log`:

- `check repair-rebase: 1 .../check-repair-rebase-1796489044449-3165084.log`: conflict in `src/AREA.md`.
- `check repair-rebase-continue: 1 .../check-repair-rebase-continue-1796489059870-3226471.log`: source index resolved, conflict in `docs/reference/files.md`.
- `check repair-rebase-finish: 0 .../check-repair-rebase-finish-1796489073951-3234631.log`: rebase completed.
- `check repair-retired-lessons: 0 .../check-repair-retired-lessons-1796489086793-3238918.log`: installed re-removal helper printed `none`; no removal commit needed.
- `check repair-range-diff: 0 .../check-repair-range-diff-1796489086913-3239104.log`: `git range-diff 61a934e77239a808d3f0a1ccd19c341114c46e7e..db8916ea1eadc1bd006933fffb4b1e023a2f8762 7f63eb96ae7435afdd0793b840a4c8961722f1d7..916b66ec0d635fdce5799d14d6691ad14297e83a`. Only the two documentation conflict contexts differ. Test/planning and F1 commits are patch-equivalent, as are formatting and doc punctuation commits. I reviewed those differences and preserved both contracts.

The rebase brings main's run-check change into the test invocation boundary. I reran all criterion proofs, treating that dependency as changed, after locked `bun install --frozen-lockfile --backend=copyfile` (`check repair-setup: 0 .../check-repair-setup-1796489102540-3253731.log`). Each test command below used `akrogon run-check --name <label> -- bun test --timeout=120000 <path> [-t <filter>]` and each log was read back with `akrogon log`.

| Proof | Command after `bun test --timeout=120000` | Result and kept log |
| --- | --- | --- |
| Criterion 1 | `./tests/owner-completion.test.ts -t 'completion keeps only'` | `check repair-c1: 0 .../check-repair-c1-1796489102833-3253936.log`, 1 pass |
| Criterion 2 | `./tests/cli-help.test.ts -t 'pack is an unknown command'` | `check repair-c2: 0 .../check-repair-c2-1796489102785-3253930.log`, 1 pass |
| Criterion 3 human | `./tests/status.test.ts -t 'closing markers'` | `check repair-c3-human: 0 .../check-repair-c3-human-1796489102786-3253927.log`, 1 pass |
| Criterion 3 JSON | `./tests/status-json.test.ts -t 'closing entries'` | `check repair-c3-json: 0 .../check-repair-c3-json-1796489103053-3255456.log`, 1 pass |
| Criterion 4 | `./tests/log-reader.test.ts -t 'evidence.tar.zst'` | `check repair-c4: 0 .../check-repair-c4-1796489103099-3255462.log`, 1 pass |
| Completion control | `./tests/owner-completion.test.ts` | `check repair-owner-control: 0 .../check-repair-owner-control-1796489109391-3261007.log`, 8 pass |
| Capture control | `./tests/durable-capture.test.ts` | `check repair-capture-control: 0 .../check-repair-capture-control-1796489112263-3261006.log`, 5 pass |

Criterion 5 remains satisfied by reading the rebased skill/doc diff: no pack instructions survive in its named surfaces and both scratch rules remain. The changed source index's concrete paths all exist, shown by `check repair-rebased-area: 0 .../check-repair-rebased-area-1796489138088-3362160.log`, read back with `akrogon log`. F1's maintained test reference is preserved. No new test changes or trailers are needed for the conflict resolutions. No paid calls, grant changes, operator actions or reusable Nits.

Final rebased-head verification: `akrogon verify` passed on `916b66ec0d635fdce5799d14d6691ad14297e83a`, receipt `f5e968f1-807f-4daf-a2d7-ad5e1304578f`, 124.03 seconds. Setup, format, typecheck and test all exit 0. Logs read back with `akrogon log`: `check-setup-1796489112556-3263345.log`, `check-format-1796489115656-3263345.log`, `check-typecheck-1796489118514-3263345.log`, `check-test-1796489236449-3263345.log`. No merge_checks command was run. Repair verdict: ready, no outstanding Fixes or handoff.
