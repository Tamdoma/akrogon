# Implementation report: finish-wake-rows

- Base: `24f5c2b667c10490ce9425cff6cec1c650e42d64` (also current `origin/main`)
- Committed head: `d7be566b6798b62db552b305cdbd410cbd0ca1d7`
- Refresh: `git fetch origin` and `akrogon config`; `origin/main` and `AKROGON_BASE` unchanged at `24f5c2b6`, so the branch did not move.

## Changed files

- `src/next.ts`: in `dispatchSlot`'s `finish`, the prompt-row lookup uses `wakeRows(repo.root)` in place of `readTimings(repo.root)`; the now-unused `readTimings` import is removed. One commit, no test change.

## Commands and results

- `akrogon verify` at head `d7be566b`, wall time 2m47s, exit 0: setup 0, format 0, typecheck 0, test 0. Receipt logs: `implementation/check-setup-1797327824514-121696.log`, `check-format-1797327827929-121696.log`, `check-typecheck-1797327830908-121696.log`, `check-test-1797327991389-121696.log`.
- `akrogon run-check --name criteria-head -- bun test --timeout=120000 /home/ivan/Work/infra/akrogon/issues/open/finish-timings/finish-wake-rows/recorded-finish-wake-rows.test.ts` at head `d7be566b`, wall time ~1.6s, exit 0. `check criteria-head: 0 /home/ivan/Work/infra/akrogon/issues/open/finish-timings/finish-wake-rows/implementation/check-criteria-head-1797327994971-492095.log`. Quoted: `RECORDED pass=0 unknownKind=0 badWait=1 rows=1,1 marks=true,true` and `RECORDED replay=0 unknownKind=0 badWait=1 rows=1,1 marks=true,true sameSeat=true,true`.
- `akrogon run-check --name criteria-break -- bun test --timeout=120000 /home/ivan/Work/infra/akrogon/issues/open/finish-timings/finish-wake-rows/recorded-finish-wake-rows.test.ts` at head `d7be566b` with a deliberate working-tree break (`if (!written) row(outcome, session)` replaced by `row(outcome, session)`), wall time ~1.4s, exit 1. `check criteria-break: 1 /home/ivan/Work/infra/akrogon/issues/open/finish-timings/finish-wake-rows/implementation/check-criteria-break-1797328001409-493139.log`. Quoted: `RECORDED replay=0 unknownKind=0 badWait=1 rows=2,2 marks=true,true sameSeat=true,true`; failure `expect(againRows).toEqual([1, 1])` received `[2, 2]`. The break was reverted; worktree clean at `d7be566b`.

## Done-criteria proof

1. Criterion 1: `criteria-head` green on head (`unknownKind=0`, `badWait=1`); base red recorded in `plan.md` (`criteria-red`: `unknownKind=2`, `badWait=3`).
2. Criterion 2: `criteria-head` green on head (one implement prompt row per leaf on the pass and on the replay, marks dropped, replacement seat kept); the deliberate break run `criteria-break` turned the replay row count red (`rows=2,2`), and the break was restored before finishing. The kept `tests/seat-reset.test.ts` one-row assertions pass in the `test` check.

## Limitations and unverified criteria

None. No paid run, no grant used, no new test added; `checks` had no advisory failures.
