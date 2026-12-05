# Review B: implement-seat-restart

Date: 2026-12-05. Phase: check.review. Verdict: **fix**.

Base: `12846688beea8cc1dde62c49db3abe0bfd7a4693`.
Reviewed head: `49a15eb2205e0ee91f845931aae4b7fca3262f16`.
Worktree: `/home/ivan/.akrogon/worktrees/akrogon/implement-seat-restart`.

## Fixes

### F1 (P2): Finish session recording when recovering a delivered reset prompt

Location: `src/next.ts:1047-1054`, also the mark removal at `1036` before session finalization at `1039`.

Source: criterion 6 explicitly requires recovery when dispatch stops at any point inside the reset. A stopped dispatch after `send` but before its state save leaves `reset.stage = confirmed`, `turn = before`, and the completed implement turn at `seat.turn > before`. This is the same stop point the existing “after the send” criterion 6 case seeds.

Recovery saves `prompted.A`, removes the mark and returns without `resetSession` or a prompt timing row. On pi, `resetSession` is also the only path that finds and labels the post-reset file. Consequently the implement prompt ran in a new transcript, but the resolver still names the planning transcript and there is no implement prompt row. Later move/usage attribution can therefore point at planning. Removing the mark before `resetSession` on the normal delivery path creates another window with no way to finish that recording.

Proof: the review case performs a real pi fixture reset and send, waits for the implement turn, then seeds the stopped `confirmed` state and runs `next`. It additionally checks the timing row and calls the real resolver in a subprocess with the fixture environment. The implement transcript ends in `f0e01ce5-4b75-4819-aaff-f597c9c7b2ee.jsonl`; the recovered resolver returns planning file `5fe3fe7e-78e2-40f3-b21d-6e29b4f11fbe.jsonl`, and `prompts` is `[]`. The implement prompt was delivered once, so this is a recording failure, not a duplicate-send report.

Broken outcome: criterion 7, together with criterion 6's recovery requirement and plan D7/D10. The existing after-send case checks only input count and `prompted`, so it passes with this defect.

Required repair: recover the post-reset transcript label and prompt row without sending again, and keep enough progress to recover a stop during that finalization. Extend the existing recovery proof to assert those records.

### F2 (P1): Recover the replacement terminal across fallback startup

Location: `src/next.ts:875-896`; the called `startSeat` launches at `src/seat.ts:334-374`, saves the new seat ref at `375-380`, then separately saves first-task proof later in the function.

Source: criterion 6's stop-at-any-point requirement includes dispatch stopping inside `reopen`'s `startSeat` call. Codex takes this path on every transition, and an unconfirmed reset on the other harnesses takes it too. The new terminal already receives the implement prompt in argv before the state/proof saves.

Two adjacent stop points fail:

1. Stop after launch but before saving the new ref. State still names old A, with its fallback mark, but new A is live under the deterministic seat name. `leafSeats` only returns the recorded address. The next pass calls `startSeat` again rather than recovering new A, and hc refuses with `name_taken`. The leaf cannot finish recovery on subsequent passes with that state.
2. Stop after saving the new ref but before saving first-task proof. The fallback mark still names old A, so lines 875-877 discard it. With no `prompted.A`, normal delivery sends the implement prompt into the replacement a second time.

Proof: both cases use the real codex fixture seat, remove old A, seed its fallback mark, start new A with the implement prompt through `akrogon seat`, and restore precisely the intermediate persistent state each stop leaves. With the old ref restored, `next` exits 1 with `name_taken` while new A remains live. With the new ref and empty `prompted`, `next` exits 0 but new A's input log contains the identical implement prompt twice. Both retain zero loss/attempt counts.

Broken outcome: criterion 6 (finish recovery with one A and exactly one implement delivery). The existing fallback cases stop only before replacement launch, with old A live or removed. They never cover either startup boundary above.

Required repair: retain and recover ownership and first-task delivery of the already-started replacement across both saves, rather than retrying its launch or treating it as an unrelated replaced seat. Add both stop points to the criterion 6 proof.

## Review evidence

No branch files were changed or committed. Temporary review cases used the helpers from `tests/seat-reset.test.ts`, imported from the worktree into a file under `$TMPDIR`. Each case used its own real hc fixture core and cleaned it in `finally`; the temporary file was removed after the completed run.

Current reproduction command:

```text
akrogon run-check --name review-reset-recovery-current -- sh -c 'flock "$(git rev-parse --git-path akrogon-install.lock)" sh -c "bun install --frozen-lockfile --backend=copyfile" && bun test --timeout=120000 --no-isolate /var/tmp/akr-1000/5d20/64b21804/seat-reset-review-lcbp79gk/recovery.test.ts'
```

Kept result, read back with `akrogon log`:

```text
check review-reset-recovery-current: 1 /home/ivan/Work/infra/akrogon/issues/open/solo-leaf-implement/implement-seat-restart/implementation/check-review-reset-recovery-current-1796485838339-1744926.log
0 pass, 3 fail, 21 expect() calls, 2.29 s
```

The earlier `check-review-reset-recovery-1796485784906-1637672.log` is superseded: its in-process resolver did not use the fixture runtime. The current run fixes that proof error and confirms the planning path through a correctly configured subprocess. Its F2 result was already valid. These are leaf-caused red criterion scenarios, so no known-red comparison applies. Both runs completed with a check line and cleaned their fixtures. No paid operation was launched in review.

## Existing implementation proof

Read `brief.md`, `design.md`, `plan.md`, readiness and `implementation/report.md`, then reviewed the full branch diff, callers and current docs. The recorded refresh range-diff preserves the original test commit, merges main's restart helper with this leaf's dispatch changes, and preserves both configuration documentation changes.

The green verify receipt `9c983cb3-86fc-4167-b395-f60d6a6552fb` names head `5499aafa81f6f898f019995f48140c1021156311`, base `12846688beea8cc1dde62c49db3abe0bfd7a4693`, tree `231e9fcb79db57b523cd62c47fad82e60b62adf2`, and successful setup, format, typecheck and test commands. The reviewed head adds only an empty trailer commit and has the same tree. No planned check was skipped or filtered beyond the plan's explicit criterion-8 test-name selection.

Read back these kept logs through `akrogon log`:

- Fixture proof: `implementation/check-impl-seat-reset-1796485287157-343236.log`, 16 pass, 0 fail.
- Configured checks: `implementation/check-format-1796485344920-493673.log`, `check-typecheck-1796485348902-493673.log`, and `check-test-1796485638322-493673.log`. Test summary: 1596 pass, 0 fail, then 80 pass, 0 fail for the five repeated runs of the changed test file.
- Live proof: `implementation/check-seat-reset-tier-1796485337798-422856.log`, 1 pass, 58 expectations, 44.6 s. The final per-kind records show distinct non-null planning/implement transcripts, claude/pi/agy in place and codex by replacement; cleanup records `{"left":[]}`.
- Deliberate breaks: `check-break-c2-1796484563389-2380238.log`, `check-break-c3-1796484661250-2383893.log`, `check-break-c5-1796484665435-2658523.log`, all red for the named mutation. The planning red evidence and these breaks cover the planned new behavior, but the green cases miss F1/F2's recovery assertions.

The final fixture and live runs occurred after the latest product/test changes on the rebased head. The existing green happy-path proof stands; it does not prove the failed recovery outcomes.

Paid evidence audit: under readiness `grants[0]`, implementation ran with n=10 per run and the recorded 30-minute bound. Artifact terminal counts show one claude session on the first failed attempt, then five sessions on each four-kind run (codex requires two). Thus implementation used 11 sessions across those three runs, plus the separately recorded one-session planning red run. No consultant replacement appears. The report's sentence that all three implementation runs used four kinds is imprecise; its first-run artifacts and test-correction explanation account for the actual activity. Review made no fresh paid calls.

## Test-Change trailers

Listed from `12846688beea8cc1dde62c49db3abe0bfd7a4693..HEAD`, using `src/test-files.ts` for covered paths:

| Commit | Trailer and source judgment |
| --- | --- |
| `9c6d03fb` | `tests/door-agent.ts plan.md D11: an optional first task so agy's seat start can send it, and pi's "New session started" line on /new from the forks/wipe.md pi proof`. Supported by the agy start contract and the design's recorded pi screen proof. Existing assertions were not weakened. The new planned test files require no prior expectation source. |
| `5499aafa` | `tests/e2e/seat-reset.e2e.ts real output of run check-seat-reset-tier-1796484893077-3167136: claude's post-reset transcript da9de5a9 held only the /clear records when the case killed A right after the move; the expectation is unchanged, the case now waits up to 60 s for the prompt before stopping A`. Read the cited red log and first-run records. The correction waits for the same required prompt and keeps the expectation, kinds and cases. Current green proof follows the correction. |
| `49a15eb2` | `tests/AREA.md added the door-agent first-task and pi New session started notes and the seat-reset.test.ts and seat-reset.e2e.ts lines; no test expectation changed`. Accurate description of a documentation-only change under a covered `tests/` path. |

No other `Test-Change:` trailers occur in the reviewed range.

## Docs and scope

Opened `docs/guide/09-lifecycle.md` and `docs/reference/config.md` for the changed behavior and followed `docs/reference-index.md`. Their fresh-session claim matches the happy path. `src/AREA.md`'s recovery/session claim is contradicted by F1/F2 and should remain true after repair. Codex's unconditional replacement is allowed by the superseding design's explicit allowance for a harness with no reliable in-place confirmation; the plan records this difference from the brief's general reset wording.

Ran one repository-root path/existence listing for each changed AREA file. All concrete paths involved in this leaf exist. `skills/<name>` in src AREA is a template. The tests AREA's unrelated `tests/budget.test.ts` pointer is already missing on the base, outside the changed line and this leaf's outcomes; no blocking finding is based on it.

No lesson lines changed. No Nits or operator actions remain. The verdict is **fix** for F1 and F2.

## check.repair — 2026-12-05

Head remains `49a15eb2205e0ee91f845931aae4b7fca3262f16`; the worktree is clean. Re-read the current skill and references, brief, design, plan, implementation report and all current review files. Only `review-B.md` exists. F1 and F2 are the complete open Fix set.

Routed before editing product code. Both findings require product changes and new regression proof. No unchanged proof accepts their repaired behavior: the existing after-send case omits F1's session/timing assertions, and the fallback cases omit F2's two post-launch boundaries. The temporary review reproductions were written by B in this leaf, so they cannot serve as independent acceptance proof for B's own code repair under the skill's rule. Neither finding is a proof-only correction with unchanged product code.

### Handed to A

- **F1:** Code-plus-proof pair with no unchanged accepting proof. Repair post-send session/timing finalization and add a committed red-first case covering the recovered pi resolver label and prompt row, including a stop during finalization, without redelivering the prompt. Criterion 6/7; see F1 and the kept review reproduction above.
- **F2:** Code-plus-proof pair with no unchanged accepting proof. Repair fallback ownership/delivery recovery and add committed red-first cases for a stop after launch before the new seat-ref save and after that save before first-task proof. Each must recover one A and exactly one implement delivery with no lost-seat charge. Criterion 6; see F2 and the kept review reproduction above.

Neither behavior Fix was repaired by B. Existing completed review evidence is reused. No operator action or missing proof machinery blocks A. A must record red-before/green-after proof for each repair and rerun affected planned proofs, including criterion 8 when its brief-defined input files change, plus the required verify receipt before returning to review.

No checks were rerun: this pass makes no product or proof edits and routes to `check.fix`, for which the skill requires no verify run. B will review A's repair diff against this head.

### Phase-gate citation repair

The first `akrogon phase implement-seat-restart check.fix --slot B` exited 1 without moving the leaf. The deployed release `54cd970370f3fd92667893c58560e15ed7a8a5a9` now checks added test files and reported:

```text
Changed test files need a citation:
Test-Change: tests/seat-reset.sh <source and reason>
Test-Change: tests/seat-reset.test.ts <source and reason>
```

Inspected the deployed `requireTestChangeCitations` and both branch-added files. B repaired only this metadata gate with empty commit `b4270464`: two final-block `Test-Change` trailers cite brief criteria 1-7 and plan D11/the criterion proof table for the already-planned wrapper and tests. No test contents or expectations changed. This does not resolve F1 or F2.

The handoff head is now `b4270464`; its tree is unchanged from the reviewed head `49a15eb2`, which remains the reference for B's later product repair review. No new proof or verify run is needed for this empty metadata commit before `check.fix`.

## check.review re-check — 2026-12-05

Prior reviewed base/head: `12846688beea8cc1dde62c49db3abe0bfd7a4693` / `49a15eb2205e0ee91f845931aae4b7fca3262f16`.
Current base/head: `9b7d5786b0c91e41feb8543d9e9885f60c2cb1a1` / `2e3a1d97f3243ce23778ea9f1ce117dd10d10121`.
Verdict: **fix**. F1 is closed. F2's reported codex failures are repaired, but its new adoption branch leaves agy's pre-first-task stop point unfinished.

### Repair scope and refresh

Computed and read back the required range-diff through run-check:

```text
akrogon run-check --name review-repair-range -- git range-diff 12846688beea8cc1dde62c49db3abe0bfd7a4693..49a15eb2205e0ee91f845931aae4b7fca3262f16 9b7d5786b0c91e41feb8543d9e9885f60c2cb1a1..2e3a1d97f3243ce23778ea9f1ce117dd10d10121
check review-repair-range: 0 /home/ivan/Work/infra/akrogon/issues/open/solo-leaf-implement/implement-seat-restart/implementation/check-review-repair-range-1796486890351-3564055.log
```

Reviewed added/changed commits only. The original product and test patches are unchanged by rebase. The documentation conflict resolutions retain main's test-gate/Inline text plus this leaf's reset text. The added commits are the rebased B citation commit `952714ba`, reproduction `ac3148d6`, product repair `01cea311` and AREA update `2e3a1d97`. Main's changes were not reviewed as leaf repair.

### F1 closed

`finish` now performs session lookup/labeling and writes the visit's prompt row before dropping the mark. The confirmed recovery path invokes it without another send, including when saved proof or the transcript proves delivery before the turn count advances. The extended after-send case checks the pi label, one correct prompt row and no redelivery, then repeats recovery after the row and without a moved turn count. Read the red-before log, both deliberate-break logs and the current green fixture proof. These establish the named F1 repair.

### F2 remains open (P2): agy adoption returns before sending its first task

Location: `src/next.ts:925-945`, introduced by `01cea311`.

Real source and stop point: `startSeat` launches agy with no task in argv, then `firstTask`/`agyTask` sends the task after startup. A dispatch stopped after the replacement is launched and recorded, before that send, leaves a live agy A at turn 0 and idle, an empty `prompted`, and the old address's fallback mark. Criterion 6 explicitly includes a stop anywhere inside fallback.

The new adoption branch correctly computes `delivered = false`, but then saves `reset: undefined` and returns. `dispatchLeaf` invokes this slot only once per pass. It never reaches normal `deliver` in that pass. The result is one idle replacement with **zero** implement deliveries and no implement timing row. Another wake/pass is required. This contradicts criterion 6's result that the next pass finishes recovery with one delivery. The report's claim that today's delivery sends the prompt omits this unconditional return. Before this repair, a new seat ref with the old mark took the mismatch-drop path and normal delivery in the same pass, so this is a defect in the new adoption branch.

Reproduction used the existing real hc fixture and agy stand-in, with no paid call: start a planning agy A; end/remove it; launch the same named/labeled replacement agy without an argv task, as `startSeat` does; wait for its startup idle; seed the exact fallback state above; run one `next`. The replacement's inputs and implement timing rows are both empty, turn is 0, the mark is gone, and attempts/lost remain zero. The test fails expecting one implement input, received zero.

```text
akrogon run-check --name review-agy-fallback -- sh -c 'flock "$(git rev-parse --git-path akrogon-install.lock)" sh -c "bun install --frozen-lockfile --backend=copyfile" && bun test --timeout=120000 --no-isolate /var/tmp/akr-1000/5d20/64b21804/seat-reset-recheck-8y5ti23m/agy-recovery.test.ts'
check review-agy-fallback: 1 /home/ivan/Work/infra/akrogon/issues/open/solo-leaf-implement/implement-seat-restart/implementation/check-review-agy-fallback-1796486981728-3731781.log
0 pass, 1 fail, 13 expectations, 1.77 s
```

Read the log with `akrogon log`. The temporary case reused the current test file's helpers, cleaned its core in `finally`, and was removed after the completed run. No branch code or tests changed. This red is directly caused by the new branch, not a main red, so it requires no known-red comparison.

Required F2 repair: finish the adopted agy replacement's pending first-task delivery in the recovering pass, preserve the correct post-reset session record, and show red-before/green-after proof at that stop point. The codex-only added launch cases cannot catch this because codex receives its prompt in argv. The original codex `name_taken` and duplicate-send reproductions now pass and need no repeated repair.

### Proof and trailer audit

Read through `akrogon log`: `check-fix-red-1796486350208-2589531.log` (the three original reproductions red), `check-break-f1-transcript-1796486410853-2606349.log` and `check-break-f1-row-1796486413312-2607168.log` (the named breaks red), `check-fix-seat-reset-1796486441192-2608997.log` (18 pass), and `check-seat-reset-tier-1796486493000-2616896.log` (four-kind case green, 58 expectations, 46.99 s). The current fixture/live proofs follow the latest changes to their tests and helpers. Confirmed no changes to `src`, `tests`, skills or project dependency/runner files from `80e073b1` to the handed-off head. The last refresh changes issue/learning records outside the isolated criterion runners' inputs.

Verify receipt `af537e52-a1a2-459d-a558-fb8d5d3af960` is green on the exact current head and base, tree `4b06b742352b68bc103f2bdde5572371fb353b02`. Read its format/typecheck logs and test summary: 1599 pass, 0 fail, then 90 pass, 0 fail in changed-file repeats. These green cases do not cover the agy recovery failure above. No planned check was disabled or skipped by repair.

Paid audit: one fresh four-kind run under `grants[0]`, n=10 with the recorded 30-minute bound, observed five sessions (claude/pi/agy one each, codex two), no replacements beyond the expected codex fallback. Final records show distinct non-null planning/implement transcripts, and `seat-reset-tier/absence.txt` records `{"left":[]}`. Review launched no paid operation.

Trailer changes in the current base-to-head range:

- `952714ba`: the two planned-file citations are the rebased B metadata repair, already judged above; unchanged sources and contents.
- `ac3148d6`: `Test-Change: tests/seat-reset.test.ts review-B.md F1 and F2 (check-review-reset-recovery-current-1796485838339-1744926.log): extends the after-the-send criterion 6 case to assert the pi label and one prompt row naming the post-reset session, including a stop after that row and a stop before A's turn count moved; adds criterion 6 cases for a same-pane start stopped after launch with the old and the new seat record. Red before the fix: check-fix-red-1796486350208-2589531.log; no existing expectation changed`. The cited failures support it. Existing assertions remain; new assertions/cases exercise the reported gaps.

All other trailers in the current range are unchanged rebases of the previously accepted trailers. No new test file was added during repair.

Opened the current lifecycle guide/config reference and reviewed the AREA update. The guide/config reset text remains accurate for the happy path. The stronger AREA recovery claim awaits the remaining F2 fix. Ran the repository-root path/existence listing for the changed src AREA: all concrete paths exist, with `skills/<name>` the existing template. No new dead pointer or unrelated behavior finding was added. No Nits, operator actions or lesson changes. Current open Fix set: **F2 only**.

## check.repair round 2 — 2026-12-05

Head remains `2e3a1d97f3243ce23778ea9f1ce117dd10d10121`; worktree clean. Re-read the current skill/references, brief, design, plan, report and latest review entry. Only `review-B.md` exists. F1 remains closed; only the latest F2 agy finding is open.

Routed before editing. The product still clears the fallback mark and returns without sending to an adopted, idle agy at turn 0. Existing launch-recovery cases use codex after its argv task has already run, so no unchanged independent proof accepts the needed agy repair. The red agy case in `check-review-agy-fallback-1796486981728-3731781.log` was written by B in this leaf and cannot accept B's own code repair under the skill's independence rule. This is a product-plus-proof repair, not a proof-only correction.

Why the earlier F2 repair missed: it covered replacement ownership and already-delivered argv tasks, but treated agy's pending first task as something normal delivery would send after adoption. The unconditional return prevents that continuation. Its new regression cases both exercised codex's argv delivery rather than agy's no-argv-task launch.

Searched the live paths before routing: all five `reopen` call sites in `src/next.ts` share this single adoption branch; there is one `delivered = false` exit there. `src/seat.ts`'s lifecycle `startSeat` and consultant launch both omit an agy argv task and use `firstTask`/`agyTask` for startup delivery. The reported reset defect is in the shared lifecycle adoption branch, so it needs one repair there, not a patch per caller. Existing fixture/core helpers can reproduce it; no missing machinery or operator access blocks the repair.

### Handed to A

- **F2:** Product-plus-proof pair with no unchanged independent accepting proof. Finish pending first-task delivery for the adopted agy A during the recovering pass, preserve post-reset timing/session attribution, and provide red-before/green-after proof for the idle turn-0 pre-send stop point. Review the shared adoption exit across the harness contracts so the repaired codex cases and F1 finalization stay correct. Criterion 6 and the latest F2 finding above name the outcome and kept red evidence.

No product or test changes, commits, checks or paid launches were made by B in this pass. Reused the completed red evidence on the unchanged head. No operator actions remain. Route to `check.fix`; the skill requires no verify for this handoff. B's next review reference is base `9b7d5786b0c91e41feb8543d9e9885f60c2cb1a1`, head `2e3a1d97f3243ce23778ea9f1ce117dd10d10121`.

## check.review re-check round 2 — 2026-12-05

Prior reviewed base/head: `9b7d5786b0c91e41feb8543d9e9885f60c2cb1a1` / `2e3a1d97f3243ce23778ea9f1ce117dd10d10121`.
Current base/head: `28619d01b3668aba21d8ed4c826fdff4df6d7904` / `61a934e77239a808d3f0a1ccd19c341114c46e7e`.
Verdict: **ready**. F1 and F2 are closed. No remaining Fixes, Nits or operator actions.

### Repair and refresh review

Computed the required range-diff and read its kept log with `akrogon log`:

```text
akrogon run-check --name review-fix2-range -- git range-diff 9b7d5786b0c91e41feb8543d9e9885f60c2cb1a1..2e3a1d97f3243ce23778ea9f1ce117dd10d10121 28619d01b3668aba21d8ed4c826fdff4df6d7904..61a934e77239a808d3f0a1ccd19c341114c46e7e
check review-fix2-range: 0 /home/ivan/Work/infra/akrogon/issues/open/solo-leaf-implement/implement-seat-restart/implementation/check-review-fix2-range-1796487806770-704389.log
```

Earlier product/test patches, including F1 and the first F2 repair, rebase unchanged. The tests AREA conflict resolution keeps main's brake-run description and this leaf's door-agent/reset descriptions. The new repair commits are `7fabdddd` (agy regression case) and `61a934e7` (product fix). Reviewed these and the conflict resolution; main's brake implementation was not reviewed as leaf repair.

F2's adopted, idle agy now receives its first task through the existing `deliver` path in the same pass. `deliver` takes the explicit replacement address, so it no longer depends on the earlier discovery's seat address. The fallback mark stays until `finish` records the post-reset session and prompt row. A still-starting replacement keeps the mark for the later ready pass. The already-delivered codex path and F1 finalization are unchanged. Checked every updated `deliver` call: ordinary sends still target `seat.address`, while adoption targets `launched.address`.

The new criterion-6 case constructs the actual no-argv-task agy startup state on the existing real hc fixture, then checks one implement delivery, one live A, no loss/attempt charge, a fresh transcript and its prompt timing row after one recovering pass. It adds no new runner, test file or model-output wording assertion. This directly covers the remaining F2 outcome.

### Proof accepted

Read back through `akrogon log`:

- `implementation/check-fix2-red-1796487322976-4057360.log`: the agy case on test-only unfixed head `7a953af1` fails because replacement A receives no implement input. The test runner exits with its own failing summary and fixture cleanup, not a killed command.
- `implementation/check-fix2-seat-reset-1796487356246-4095815.log`: 19 pass, 0 fail on `a791cb45`, including the new agy case, F1 finalization and both codex adoption cases.
- `implementation/check-seat-reset-tier-1796487413143-4104628.log`: four-kind criterion-8 case green, 58 expectations, 47.57 s on `a791cb45`.

The final rebase changes only main's brake case/fixtures and tests AREA, as the report states. The reset case, its fixture/helpers, product code and dependency/runner inputs are unchanged from those current green criterion runs. No planned check was skipped or disabled. The live proof therefore remains applicable; another paid run is unnecessary.

The current-head leaf verify receipt is `8c3b3aa8-53ca-4830-8cbe-8f4064d82996`, base `28619d01b3668aba21d8ed4c826fdff4df6d7904`, head `61a934e77239a808d3f0a1ccd19c341114c46e7e`, tree `7301092a881cf14f4410c6cb4290c1b386e32cfe`. Setup and every configured check are green. Read format/typecheck logs `check-format-1796487606534-314164.log` and `check-typecheck-1796487609430-314164.log`, and the test summary in `check-test-1796487774297-314164.log`: 1600 pass, 0 fail, then 95 pass, 0 fail in changed-file repeats. These runs include the new case after its latest edit.

Paid audit: round 2 records one fresh four-kind run with n=10 under standing `grants[0]` and the plan's 30-minute bound. Its terminal records show five sessions: one each for claude/pi/agy, two for codex's expected fallback. Each implemented transcript is non-null and distinct from planning; claude/pi/agy reset in place and codex reopens. `seat-reset-tier/absence.txt` records `{"left":[]}`. No unexplained replacement or paid activity appears. Review launched no paid operation.

### Trailers, docs and disposition

New trailer in the current base-to-head range:

```text
Test-Change: tests/seat-reset.test.ts review-B.md check.review re-check F2 (check-review-agy-fallback-1796486981728-3731781.log): adds a criterion 6 case for a same-pane start stopped after launching and recording an agy A, before its first-task send; red before the fix with no implement input reaching the new A (check-fix2-red-1796487322976-4057360.log); no existing expectation changed
```

It belongs to `7fabdddd`, accurately cites the recorded defect and red proof, and adds a case without weakening existing expectations. All earlier trailers are unchanged rebases of the previously accepted trailers. No new test file was added during this repair.

Opened the current lifecycle guide/config reference. No additional documented behavior changes in this repair; the fix completes the documented recovery outcome. Listed repository-root paths from the changed tests AREA: all in-scope paths exist. The unrelated pre-existing `tests/budget.test.ts` pointer remains outside this repair, as already recorded. The AREA conflict preserves both descriptions and introduces no broken pointer.

No branch files were changed or committed by B. Existing current proof and the exact-head green receipt suffice, so no tests were rerun. No reusable Nits or lesson changes remain. Request `merge` with verdict `ready`; the command owns landing.
