# Implementation report: stop-own-folder

Base: `2bfbb5947448dae1eaea255c0f6873528c9ed4b5` (`origin/main`, `AKROGON_BASE` at both refreshes; no rebase moved the branch at either refresh).
Committed head: `0ba0fc68029907bfd305224408c6ecb01b3f64dc` on `stop-own-folder`, over planning commit `6d26c273`.

## Changed files

1. `tests/hc-fixture.ts` (commit `0ba0fc68`): `Daemon` gains the `XDG_RUNTIME_DIR` recorded in the core's own environ, read in `daemons` (missing or empty is an error naming session and pid, never dropped, never defaulted). `stopDaemon(session, ms)` no longer takes a caller folder: it sends `hc server stop` to every distinct recorded folder in parallel (`Promise.all`, one shared deadline) and waits for every found core to exit. The failure error keeps the `hc daemon still running` wording and adds `stops`, each entry pairing `folder` with that stop's full result. Both callers (`sweepAbandoned`, `HcCore.stop`) drop only the folder argument; `stopLedgerSlices` and folder removal keep using the fixture's own paths, as the design requires.
2. `tests/hc-fixture-retry.test.ts` (planning commit `6d26c273`, before this pass): the kept outer-folder sweep case. Keep reason is in `plan.md` and that commit's `Test-Change:` trailer. This pass changed no test expectation.

No doc update: `tests/AREA.md`'s `tests/hc-fixture.ts` line does not name the stop folder and stays accurate (`plan.md` Docs section agrees).

## Criterion proofs

Recorded runs are the throwaway files in `implementation/proofs/crit1.test.ts` … `crit4.test.ts` (never committed), each run through `akrogon run-check` with the worktree as working directory, red on pre-fix head `6d26c273` and green on `0ba0fc68`. After the prettier-only change to `tests/hc-fixture.ts`, all four were rerun on the committed head (`*-final` logs below).

1. Criterion 1: `crit1` sweep of a dead worker whose core runs on the outer folder. Red: `check crit1-red: 1 …/check-crit1-red-1797335115677-3412724.log`, stop sent to `<outer>/core` answered `stopped:false`, core outlived the 5000 ms deadline. Green: `check crit1-final: 0 …/check-crit1-final-1797335197900-3566304.log`. Kept case `the abandoned-core sweep stops a reachable daemon on the outer folder` also green in the retry file run below (planning red for it is recorded in `plan.md`).
2. Criterion 2: `crit2` fixture core SIGKILLed, replacement core started by `hc ls` on the outer folder, then `core.stop(5000)`. Red: `check crit2-red: 1 …/check-crit2-red-1797335122480-3428989.log`. Green: `check crit2-final: 0 …/check-crit2-final-1797335198102-3566439.log`, replacement pid gone and fixture runtime removed.
3. Criterion 3: `crit3` two cores of one session, inner suspended with SIGSTOP, `sweepAbandoned(5000, root)`. Red: `check crit3-red: 1 …/check-crit3-red-1797335130426-3445157.log`, the outer core was still running at the deadline. Green: `check crit3-final: 0 …/check-crit3-final-1797335203266-3566590.log`, outer core exited within the deadline, folder kept, then SIGCONT and a second sweep finished.
4. Criterion 4: `crit4` socket moved aside, `core.stop(2000)`, then socket restored and `core.stop()` finished. Red: `check crit4-red: 1 …/check-crit4-red-1797335134657-3461467.log` (no folder in the error). Green: `check crit4-final: 0 …/check-crit4-final-1797335205496-3566977.log`. Quoted error from that run:

```text
hc daemon still running after server stop: {"session":"akt24gch-1","running":[{"pid":3567093,"start":"10052931","runtime":"/run/user/1000/akt24gch-1/core"}],"ms":2000,"stops":[{"folder":"/run/user/1000/akt24gch-1/core","code":0,"signalCode":null,"killed":true,"stdout":"{\"stopped\":false}\n","stderr":""}]}
```

The failure, kept folder and successful retry parts also passed in the kept moved-socket and suspended-stop cases of `tests/hc-fixture-retry.test.ts` (`check hc-fixture-retry-final: 0 …/check-hc-fixture-retry-final-1797335207839-3567223.log`, 8 pass).

## Commands run

- `akrogon run-check --name crit<n>-red -- bun test --timeout=120000 …/implementation/proofs/crit<n>.test.ts` on `6d26c273`: all four exit 1, logs above.
- Same commands (`crit<n>-green`, plus `crit4-green2` after adding the error log line) on the uncommitted fix: all exit 0, logs `check-crit<n>-green-*.log` beside this file.
- `akrogon run-check --name hc-fixture-retry -- bun test --timeout=120000 ./tests/hc-fixture-retry.test.ts`: exit 0, 8 pass (`check-hc-fixture-retry-1797335174707-3558056.log`).
- `akrogon run-check --name hc-fixture-slices -- bun test --timeout=120000 ./tests/hc-fixture-slices.test.ts`: exit 0, 3 pass (`check-hc-fixture-slices-1797335180336-3561140.log`).
- `bunx prettier --check` on the two touched files: exit 1 on `tests/hc-fixture.ts` only, fixed with `bunx prettier --write tests/hc-fixture.ts` (one wrapped line), then the `*-final` reruns above on `0ba0fc68` all exit 0.
- `bun run typecheck` via run-check: exit 0 (`check-typecheck-one-1797335183718-3563169.log`).
- `akrogon verify` on `0ba0fc68`: green, wall time about 3 minutes (test command waited for the `retire-fix-rounds` land test, then ran). Receipt lines: `verify format: 0 …/check-format-1797335215322-3583354.log`, `verify typecheck: 0 …/check-typecheck-1797335218775-3583354.log`, `verify test: 0 …/check-test-1797335402508-3583354.log`, `verify leaf 0ba0fc68…: green`.

## Refreshes

- Start of pass: fetched `origin`, `origin/main` still `2bfbb594`, head `6d26c273`, worktree clean. No move.
- After committing `0ba0fc68`: fetched again, `origin/main` still `2bfbb594`, `AKROGON_BASE` still `2bfbb594`. No move, no rebase.

## Known limitations

None for the four criteria. The missing-`XDG_RUNTIME_DIR` error path is covered by construction and the gap decision in `plan.md` (empty counts as absent); no recorded run builds a core without one, because hc always writes the variable into a core's environ (own-folder proof C), so that state cannot be built against a real core.
