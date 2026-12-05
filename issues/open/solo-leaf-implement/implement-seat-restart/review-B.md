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
