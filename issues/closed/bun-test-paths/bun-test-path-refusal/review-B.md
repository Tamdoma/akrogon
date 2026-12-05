# Review B

2026-12-05, initial check.review. Verdict: **fix**.

- Base: `080fa0ff7e2979015a8e9c8fc05d33c120f0a839`.
- Reviewed head: `3a9964a8ac66a0fa04faef15114763a2cd33ad2e`.
- Reviewed tree: `2e21488af26216d13895c5f327fd55c252cd5796`, identical to verified head `e083d586c31842779a3f44bb89eeb28ec90fe46f`. The final commit adds only a trailer.
- Worktree was clean. No code or test edits made during review. Peer review not read.

## Fixes

### F1: Two required cases have no base-first proof

Brief criterion 1 explicitly requires each of its three commands to be shown failing on the base first. The retained base run `check-plan-red-refusal-1796481487039-3584531.log` stops at `expect(bare.code).toBe(1)` on test line 1212, with Expected 1 / Received 0 and one assertion executed. Consequently the following calls never run in that base proof:

- `bun test ./a.test.ts ./dir/missing.test.ts`.
- `bun test --parallel dir/b.test.ts`.

The earlier `check-plan-red-refusal-1796481478948-3581345.log` is a parse failure and proves no case. `check-probe-v3-1796481564378-3600865.log` and `check-probe-v6-1796481592804-3605122.log` do reach the missing-path and optional-value cases, respectively, but run deliberately altered scratch guards, not the base implementation. They prove useful discrimination without satisfying the explicit base-first requirement. The report currently presents criterion 1 as fully proven.

Required repair: retain separate base-first results for both missing cases through the real runCheck boundary, using the existing fixture/runner, and retain their green results on the repaired head. Correct the proof record. This is a material verification gap against criterion 1, not a claim that the current guard fails those commands.

### F2: The documentation test gates free prose on a keyword

`tests/run-check.test.ts:1307` asserts `toMatch(/bun test[^\n]*existent|exist/)` against the agent-authored `docs/reference/checks.md`. Its actual input is the documentation written by this leaf. It substitutes the presence of the prose word `exist` for the reviewer's choice that the page explains the existence rule. Neither the brief nor an outside literal contract requires that word. Because the alternation also matches any `exist` anywhere in the page, it does not establish that the refusal rule states the requirement.

This is the standing-design model-choice violation described by check-issue: a check decides pass/fail from model-written prose without a named one-right-answer wording source. No failed run is required for this finding. The criterion requires correct documentation, while the review rules explicitly reject tests of prose wording except commands, numbers and fixed references that run literally.

Required repair: remove this prose-keyword assertion. Keep the legitimate literal command/reference checks, and record the semantic documentation review in the pass artifact. The current page does explain the rule and its limits correctly.

## Verification evidence

All cited retained logs were read with `akrogon log`.

- `check-impl-proof-final-1796482069808-145186.log`: four criterion tests pass, zero failures, 44 assertions, after the last product/doc edit. The latest committed test file and helpers precede this run. No planned case was skipped or disabled by the leaf. The `-t "bun test"` filter selects all four planned tests, as the output confirms.
- Verify receipt `824f31c4-3e4d-468f-b296-3af45d7273bb` in the registered checkout's `issues/verify-runs.jsonl`: setup, format, typecheck and test exit 0 on the reviewed tree. The retained test log `check-test-1796482193655-145871.log` reports 1578 pass / 0 fail across 108 files, then 210 pass / 0 fail for five reruns of the changed test file. Format and typecheck logs are `check-format-1796482073123-145871.log` and `check-typecheck-1796482075918-145871.log`.
- The initial implementation red was leaf-caused and repaired before that green receipt. No known-red cover is used.
- No full check rerun was needed: the current head has the verified tree, and the two findings concern the retained base proof and a prohibited assertion. No covered/live/paid operation launched. No operator actions.

## Behavior and documentation review

Traced the CLI caller in `src/akrogon.ts` into `runCheck`: the guard runs after the merge-check refusal and before leafTarget/checkedRun. It checks every later non-flag path-looking token against the supplied working directory, names every violation, suggests `./` for bare existing paths and returns 1. Admitted argv reaches the existing execution path. The current implementation meets the stated prefix/existence semantics, including no flag table and no interpretation of `--cwd`. No product behavior defect found.

Opened `docs/reference/checks.md` and `docs/reference-index.md`. The changed checks page states the rule, flag-value form and all required limits. The three changed AREA files' command edits match the guard. The additional src/AREA.md update keeps its run-check description current.

Live path listing for each changed AREA file was retained by:

`check review-B-area-paths: 0 /home/ivan/Work/infra/akrogon/issues/open/bun-test-paths/bun-test-path-refusal/implementation/check-review-B-area-paths-1796482378786-511164.log`

The changed command targets and static source/skill pointers resolve. Absent `issues/chart/`, `issues/closed/`, configuration and receipt/timing files are registered-checkout/runtime records absent from this leaf checkout. `tests/budget.test.ts` is an unchanged stale pointer already present on the base, outside this leaf's changed behavior. No changed line introduces a dead pointer. No lesson files changed and no reusable Nit is held.

## Test-Change trailers

Listed from `080fa0ff7e2979015a8e9c8fc05d33c120f0a839..HEAD`, applying `src/test-files.ts`:

- `b2c7a606e4ebda3bce1134a843c99fd3485f3c60`: `Test-Change: tests/run-check.test.ts leaf bun-test-path-refusal plan.synthesis — new cases for the bun-test path refusal added to the existing file before product code`. Valid citation for new planned cases. Existing tests/expectations were not changed.
- `3a9964a8ac66a0fa04faef15114763a2cd33ad2e`: `Test-Change: tests/AREA.md leaf bun-test-path-refusal criterion 3 — guidance doc line rewritten to ./ per the brief; not a test file in behavior`. Valid: the broad test-path rule includes this documentation path, and criterion 3 explicitly requires the command change.

No proof-command correction or unrecorded paid activity found.


## check.repair, 2026-12-05: routing before edits

Starting head: `3a9964a8ac66a0fa04faef15114763a2cd33ad2e`. Read both initial reviews. A has no Fixes or operator actions.

F1 stays with B as missing case evidence using the existing Bun runner and fixture helpers, with product code unchanged. Convert the six existing refusal scenarios to independent parameterized cases, preserving their argv and assertions. Run them with the exact base `src/run-check.ts` temporarily restored to expose every case, then restore the reviewed implementation and rerun. No cases will be removed or filtered out of the acceptance proof. The base restoration is also a deliberate break of the guard for the added independent-case proof.

F2 stays with B as an expectation correction against standing-design's script/wording boundary and check-issue's explicit rejection of prose tests. Old expectation: the checks page must match `/bun test[^\n]*existent|exist/`. New expectation: no required prose keyword. Keep the existing literal command/reference checks, and read the page against criterion 3. This removes a proxy for a model's wording choice, not a mechanical acceptance case, so that removed choice assertion takes no deliberate-break test. The retained literal documentation checks will also be exercised with a missing required literal and after restoration.

No product repair, locked-decision change, new live action, paid operation, operator action or handoff to A is required. A's N1 is covered by F2. A's N2/N3 remain non-blocking observations and receive no separate code or test work.


### Repairs and criterion proof

F1 repaired in `aa6b1de28d0870ffcf75b0830400bf669353105c`. Old proof grouped six scenarios in one test and stopped on its first failed assertion. New proof uses the same six argv scenarios as independent `test.each` cases, each retaining exit 1, all previously asserted token references, no capture and no retained check/capture files. The existing `--flag=value` assertion now also runs for every case. No scenario or acceptance expectation was dropped.

Base-first method: temporarily replace only `src/run-check.ts` with the exact bytes from base `080fa0ff7e2979015a8e9c8fc05d33c120f0a839`, whose product changes in this leaf are confined to that file. Keep the new test cases and existing fixture helpers, invoke the real CLI through those helpers, then restore the exact reviewed-head file. Both byte identities were asserted during replacement/restoration. No product edit is committed. This is also the deliberate break proving the independent cases detect a missing guard.

- `akrogon run-check --name repair-F1-base -- bun test --timeout=120000 ./tests/run-check.test.ts -t 'run-check refuses a bun test argv'`
  - `check repair-F1-base: 1 /home/ivan/Work/infra/akrogon/issues/open/bun-test-paths/bun-test-path-refusal/implementation/check-repair-F1-base-1796482673092-547413.log`
  - Six cases fail independently. All three criterion-1 argv fail with Expected 1 / Received 0, including the formerly hidden missing-prefixed-path and optional-value-flag cases. The /usr/bin/bun case returns its own 1 but exposes capture output and lacks the guard's required literal guidance.
- After restoring the product, the same command with name `repair-F1-green` passes all six cases:
  - `check repair-F1-green: 0 /home/ivan/Work/infra/akrogon/issues/open/bun-test-paths/bun-test-path-refusal/implementation/check-repair-F1-green-1796482682208-548530.log`

F2 repaired separately in `d0e9a61ddfd0f954ea93fd2ebe2d5233f3426996`. Removed only `/bun test[^\n]*existent|exist/`, citing the standing-design script/choice boundary and check-issue's prohibition on prose assertions. This removes a wording proxy, which the skill explicitly excludes from case/deliberate-break requirements for choices. No mechanical acceptance case was removed. The literal checks for `--flag=value`, `sh -c`, `--cwd` and the `bun test` / `./` reference remain. A's N1 disappears with this removal.

For the retained literal contract, temporarily change `--flag=value` to `--flag=VALUE` in checks.md, run the corrected documentation test, and restore the exact committed document bytes:

- `akrogon run-check --name repair-F2-literal-red -- bun test --timeout=120000 ./tests/run-check.test.ts -t 'states the bun test path'`
  - `check repair-F2-literal-red: 1 /home/ivan/Work/infra/akrogon/issues/open/bun-test-paths/bun-test-path-refusal/implementation/check-repair-F2-literal-red-1796482711938-554601.log`
  - Fails on the missing required command literal, Expected to contain `--flag=value`.
- Same command after restoration, with name `repair-F2-literal-green`:
  - `check repair-F2-literal-green: 0 /home/ivan/Work/infra/akrogon/issues/open/bun-test-paths/bun-test-path-refusal/implementation/check-repair-F2-literal-green-1796482712129-554759.log`

Semantic documentation review by B: checks.md describes both the prefix and existence conditions, all offending arguments, the ./ suggestion, the flag-value = form, no-flag-table scanning, wrapped-command exclusion and the --cwd limitation. This satisfies criterion 3. No semantic decision is delegated to the removed keyword match. Documentation and product bytes are unchanged after both temporary breaks.

Final planned proof on committed head `d0e9a61ddfd0f954ea93fd2ebe2d5233f3426996`, after the latest test/helper change:

`akrogon run-check --name repair-final-proof -- bun test --timeout=120000 ./tests/run-check.test.ts -t 'bun test'`

`check repair-final-proof: 0 /home/ivan/Work/infra/akrogon/issues/open/bun-test-paths/bun-test-path-refusal/implementation/check-repair-final-proof-1796482726178-555726.log`

Nine tests pass, zero failures, 48 assertions. This runs all six refusal cases, the unchanged admission cases and both documentation tests. The proof-command shape and selected scenarios are unchanged. Only the single grouped refusal test becomes six independent tests, and the prohibited prose assertion is removed. No test/helper changes follow this run.

Both repair commits carry a Test-Change trailer naming tests/run-check.test.ts, the finding, its source and why the test changed. The trailer for F1 cites the brief's per-case base-first result. F2 cites the standing-design boundary rather than inventing a required prose spelling.

B holds no reusable Nit after repair. The command-table row makes no completeness claim and points readers to the authoritative checks page. The current Bun exit behavior is verified at the actual CLI boundary, and A's possible future upgrade is not a present defect. No separate work is taken for those observations. No operator actions, paid calls, live fixtures, new machinery or temporary helper files. Handed to A: none.

### Resumed check.repair, 2026-12-05: final verification

Resumed at unchanged, clean head `d0e9a61ddfd0f954ea93fd2ebe2d5233f3426996`. Re-read the leaf artifacts and both reviews, inspected the two repair commits against reviewed head `3a9964a8ac66a0fa04faef15114763a2cd33ad2e`, and read the retained F1 base/green, F2 literal red/green and final criterion-proof logs with `akrogon log`. F1 and F2 are resolved by the recorded commits and evidence above. No new branch edit or proof rerun was needed. No reusable Nit, operator action or item handed to A remains.

The earlier verify attempt `0be281e8-162b-4f83-9b97-ae8257bc205d` has no completed receipt and is not accepted as verification. No abandoned capture pair remained in the leaf's implementation folder. Ran `akrogon verify` on the committed head to obtain the missing completed leaf receipt:

- Receipt: `4847ad5d-8b52-430d-98ce-42ac19891848`, leaf scope, setup 0 and format/typecheck/test all 0. Result: `verify leaf d0e9a61ddfd0f954ea93fd2ebe2d5233f3426996: green`.
- Format: `check-format-1796488077148-723876.log`.
- Typecheck: `check-typecheck-1796488080001-723876.log`.
- Test: `check-test-1796488196246-723876.log`, read with `akrogon log`: 1583 pass / 0 fail across 108 files, then 235 pass / 0 fail across five reruns of the changed test file. No check was blocked or skipped. Wall time: 122 seconds.

All three logs are under this leaf's `implementation/` folder. `git diff --check` passes and the worktree remains clean. Final verdict: **ready**. Request merge with no handoff to A.

Phase result: `akrogon phase bun-test-path-refusal merge --slot B` exited 0 and printed `moved merge`. The command owns the merge run.
