# Implementation report: run-folder-reclaim

Direct leaf, inline, A = chart door. Worktree /home/ivan/.akrogon/worktrees/akrogon/run-folder-reclaim.

## Refresh

- Prior base 96d7175c, prior head 665af838. New base 1895dff8 (origin/main), new head after rebase 94b814ce. Handed-off head 6fa02277 (an empty commit on a10e2f1d carrying one `Test-Change:` line per formatted test file; same tree as the verified head).

## Commits

1. 03c3af7e (rebased) test: criterion tests (tests/run-reclaim.test.ts new; run-units ram-ends, ram-stop, ram-kill; hc-listener reclaim case).
2. 4122cf89 (rebased) test: ram-stop expectation corrected. `systemctl show -p ExecStopPost` prints no line for an empty property; real output was `TimeoutStopUSec=5s` only (check-criteria-green-1796584138219-3251596.log). `Test-Change:` trailer.
3. 665af838 (rebased) fix: product code and docs.
4. a10e2f1d style: prettier line wraps in src/run-folder.ts and the three test files, from the red format check (check-format-1796584308177-3546397.log). No expectation changed. `Test-Change:` trailer.

## Changed files

- src/run-folder.ts (new): `claimRunFolder` (claim linked into place before mkdir, EEXIST draws again), `releaseRunFolder` (removes only when both units are empty), `recordRunRoot` (append-only run-roots), `reclaimRuns` (every listed and configured root, under `withLock(root)`, dead claims removed, live/draining/unreadable kept, failures collected then one AggregateError).
- src/admission.ts: exports `recordSchema`, `bootId`, `unitsPopulated`; `liveStartTime` returns undefined on ESRCH; the held admission carries `claim`.
- src/run-check.ts: held branch records the root, claims the folder after `runCancelled`, releases it after `admission.end()`.
- src/scope.ts: guard loses `tmp` and both ExecStopPost lines; TimeoutStopSec=5 stays.
- src/akrogon.ts: hidden `reclaim-runs` verb.
- src/listen.ts: `AKROGON_RECLAIM_MS` (default 60 000), child `reclaim-runs` once per interval after the previous exits, non-zero exit logged as one JSON line.
- docs/reference/config.md: `run_root` row.
- plan.md: implementation note on where `recordRunRoot` is called (import cycle).

## Criteria to proof

All on head a10e2f1d's tree (94b814ce before the format-only commit), `akrogon run-check --name criteria-all -- bun test --timeout=120000 ./tests/run-reclaim.test.ts ./tests/run-units.test.ts ./tests/hc-listener.test.ts -t 'run_root|reclaim|drawn name|listed root|failed removal'`: 11 pass, 0 fail. Log check-criteria-all-1796584277815-3523429.log.

| Criterion | Test |
|---|---|
| 1 green/red/refused/stop-run leave no folder or claim | run-units `ram-ends`, `ram-modes`, `ram-refused`, `ram-stop` |
| 2 guard has no ExecStopPost, TimeoutStopSec=5 | run-units `ram-stop` |
| 3 sweep removes dead, keeps live/draining/unreadable, touches nothing unclaimed | run-reclaim test 1 |
| 4 SIGKILL: kept while scope drains, then removed | run-units `ram-kill` |
| 5 failed removal keeps claim, others continue | run-reclaim tests 1 and 2 |
| 6 run-roots recorded, old root swept, missing root skipped | run-units `ram-ends`, run-reclaim test 3 |
| 7 taken name never adopted | run-reclaim test 4 |
| 8 listener tick per interval, single-flight, outside queue, survives failure | hc-listener reclaim case |

The new tests were red before the product code (planned red run at the tests commit). The criteria-green run at 665af838 showed the one wrong expectation, corrected in commit 2.

## Verify

- 1st `akrogon verify` at 94b814ce: format red (prettier on 4 files). Fixed in a10e2f1d.
- 2nd at a10e2f1d: setup, format, typecheck green; test 1646 pass, 1 fail: verify.test.ts "suite counts: a merge verify records tree counts and per-leg runner facts with wrapper chains dropped", scripts order swapped (check-test-1796584604876-3673211.log). No touched file in the leaf diff. Retry `akrogon run-check --name retry-suite-counts -- bun test --timeout=120000 --rerun-each=5 ./tests/verify.test.ts -t 'suite counts: a merge verify records tree counts'`: 5 pass (check-retry-suite-counts-1796584622971-366489.log). Marked `inconsistent`, not filed as a base red.
- 3rd at a10e2f1d: green (check-test-1796585002326-414794.log). Receipt written.

## Known limitations

- A run whose wrapper is SIGKILLed leaves its folder until the next listener tick after its units drain (up to one interval plus drain time). With no listener running, the folder stays until `akrogon reclaim-runs` runs.
- The run_units test title "the guard empties a dir without search permission" now describes the run's own removal. The title was left unchanged (test wording is outside implement's edits).

## check.fix, 2026-12-06

Reviewed head 6fa02277, base 1895dff8 (unchanged at refresh). Handed-off head 230a65ec, base 1895dff8.

- F1: docs/reference/config.md `run_root` row gains design item 9's limits (rollback leaves claims to the next sweep; hand removal of old-form folders needs the guard's journal, not a process scan). Commit 230a65ec.
- F2: tests/hc-listener.test.ts reclaim case gains single flight (root lock held, exactly one `reclaim-runs` child of the listener after 1 s at a 200 ms interval) and a labelled turn end giving `end next --wake` after the failed sweep and while the sweep is held. Commit 9666d58b. Red against `setInterval` (check-f2-break-interval-1796585533292-2701255.log, 6 children) and against passes stopping after a failure (check-f2-break-passes-1796585631444-2702038.log); green on the product (check-f2-green-1796585524694-2700661.log). Breaks reverted.
- F3: src/AREA.md names `reclaim-runs` as unrelocated and adds src/run-folder.ts. 40 lines. Commit 230a65ec.
- `akrogon verify` at 230a65ec: green (check-test-1796586026211-2718820.log, includes the changed test file at rerun-each=5).
