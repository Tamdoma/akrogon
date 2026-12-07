# Report: blocked-leaf-timer

Changed: `src/status.ts` `rows` (a leaf with unmerged blockers gets no start and an empty `busy_since` for its table row), import of `unmergedDeps` from `./turn`. Commits 643c9e31, 4ca85a71 on base f11e7da5.

## Criteria 1-2: recorded runs

Before, parent f11e7da5, run 453eb8ae, `check status-before: 0` (log issues/chart/blocked-timer/direct/check-status-before-1796639816964-864662.log):

```
     pair-repair-switch  implement       0h 41m                      busy A 0h 11m
     pair-repair-rule    plan.synthesis  0h 41m  pair-repair-switch  busy A 0h 41m
     blocked-leaf-timer  implement       0h 00m                      busy A 0h 00m
```

After, fix 643c9e31, run e6f0ca0d, `check status-after: 0` (log implementation/check-status-after-1796639811614-864315.log):

```
     pair-repair-switch  implement       0h 41m                      busy A 0h 11m
     pair-repair-rule    plan.synthesis  -       pair-repair-switch
     blocked-leaf-timer  implement       0h 00m                      busy A 0h 00m
```

`pair-repair-rule` (blocked by unmerged `pair-repair-switch`) now shows `-` and no busy note; the unblocked rows are unchanged (criterion 2).

## First verify red, repaired

`akrogon verify` on 643c9e31 was red: `tests/status.test.ts` "overview reads multiple repos outside git, retains hierarchy and recorded fields without writes" expected TIME `0h 23m` for a `failed` leaf whose `blocked-by` names a missing slug, received `-` (log implementation/check-test-1796639969894-865309.log). A failed or merged leaf is not waiting, and its frozen TIME is correct, so the product was wrong, not the test. 4ca85a71 limits the condition to open phases. `bun test ./tests/status.test.ts`: 37 pass, 0 fail (check status-test: 0, implementation/check-status-test-1796640000657-1223456.log). Re-recorded after-run on 4ca85a71 (check status-after2: 0, implementation/check-status-after2-1796640000937-1226230.log): `pair-repair-rule  plan.synthesis  -  pair-repair-switch` with no busy, other rows unchanged.

## Checks

typecheck and prettier green on 4ca85a71; `akrogon verify` below.

## Limits

No test file added (fixed-bug form): a later change to `rows` could reintroduce the display without a suite failure. `--json` output unchanged by design.

Verify: `akrogon verify` green on 4ca85a71 (test log implementation/check-test-1796640145292-1226687.log).
