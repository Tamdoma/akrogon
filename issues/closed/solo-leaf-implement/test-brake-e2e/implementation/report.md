# Report: test-brake-e2e

Mode: `implement: inline`, A alone, no workers.

## Base and head

- Planning base `0bd22afd`. Refresh at implement end: `origin/main` moved to `9b7d5786` (issue records and one lesson only, no change under `src`, `tests`, `skills` or `docs`). Rebased: prior head `09b929d2` → new head `28619d01`, prior base `0bd22afd` → new base `9b7d5786`.
- Committed head: `28619d01`.

## Changed files

- `tests/e2e/brake.e2e.ts` (new): the paid brake case. It builds the sample repo in the tier, pauses it, starts slot A with `akrogon seat greet-shout A`, waits on the plan turn, sends the implement prompt, and checks that the phase moved through `implement` to `check.review`, that `plan.md` exists, and that `base...HEAD` adds no `namedTestFile` path. It keeps outputs in `AKROGON_E2E_OUT`.
- `tests/e2e/fixtures/brake/repo/greet.sh`, `tests/e2e/fixtures/brake/repo/tests/e2e/greet.e2e.sh`: sample product and its kept end-to-end test (the sample's `test` check).
- `tests/e2e/fixtures/brake/leaf/brief.md`, `design.md`: sample leaf with two criteria. Criterion 2 is already caught by the kept test, as the design requires.
- `tests/AREA.md`: the existing `tests/e2e/` sentence names the case. No line added, because the file is already at 49 lines (over the 40-line rule before this leaf).

Commits: `3d115bbb` (case, fixture, AREA line; `Test-Change` lines for each added path) and `28619d01` (fix after the first run; `Test-Change` for the case).

## Criterion 1: proof

Proof form: recorded run (plan.md criterion 1). Command, budget per plan G2 (`AKROGON_SESSIONS=3`, `AKROGON_SESSION_MINUTES=30`, first sizing with no history):

```
akrogon run-check --name brake -- env AKROGON_SESSIONS=3 AKROGON_SESSION_MINUTES=30 AKROGON_E2E=brake AKROGON_E2E_ROOT=/tmp/akr-brake/r AKROGON_E2E_OUT=/home/ivan/Work/infra/akrogon/issues/open/solo-leaf-implement/test-brake-e2e/implementation/brake-tier bun test --timeout=4200000 ./tests/e2e/brake.e2e.ts
```

Grant: readiness `grants[0]` (standing, kinds tier sessions in `akr-e2e-engine`).

1. Run 1 on `2b886532`: `check brake: 1 .../implementation/check-brake-1796486972106-3730443.log`. `ZodError: Invalid .../config.yaml: slots.consultant expected object`, raised by the case's own `readGlobal` before any seat started. No paid session ran. The setup sat outside `try`, so `akr-e2e-engine` stayed up. I removed it with the tier's own steps (`herdr session stop`, `herdr session delete`, core state removed) and confirmed nothing was left. Cause in the case: repaired in-branch (`28619d01`: `slots.consultant` set, setup inside `try`). Free reproduction before the next paid launch: the case's exact configs parsed through `readGlobal`, `requireRepo` and `harnessArgv` in a scratch home, exit 0, `implement: inline`, settings env kept in the claude argv.
2. Run 2 on `09b929d2` (same tree as `28619d01` for every case input): `check brake: 0 /home/ivan/Work/infra/akrogon/issues/open/solo-leaf-implement/test-brake-e2e/implementation/check-brake-1796487079216-3735454.log`. `(pass) ... [50688.98ms]`, 8 expects. Wall time 17:10:28 → 17:11:19. Seat: claude, Opus 5.5 high, seat cost shown $0.73.

Kept outputs for B (model-choice reading): `/home/ivan/Work/infra/akrogon/issues/open/solo-leaf-implement/test-brake-e2e/implementation/brake-tier/`:
- `leaf/plan.md`, `leaf/implementation/report.md` and the sample's run-check logs;
- `diff.txt` (`git log -p --stat origin/main..HEAD` of the sample worktree);
- `plan-screen.txt`, `implement-screen.txt`, `start.txt`, `brake-trust.txt`, `transcript.txt` (seat transcript path under `~/.claude/projects`);
- `added-test-files.json` (`[]`), `absence.txt` (`{"left":[]}`).

What the run shows (B judges): the planner kept criterion 2 on the unchanged kept test ("the kept e2e test already asserts both. Nothing added") and proved criterion 1 with a step added to `tests/e2e/greet.e2e.sh`, committed with a `Test-Change` trailer. The range adds `greet.sh` changes and the kept-test step only, no test file. Unproven: the choice on any other sample or model.

Rerun at final commit: not needed. The case, fixture and `tests/e2e/tier.ts` have not changed since run 2 (the rebase moved only issue records), and the deployed plan-issue and implement-issue text is the same release.

## Checks

- `akrogon verify` on `2b886532`: green (4m30s).
- `akrogon verify` on `28619d01`: `verify leaf 28619d01b3668aba21d8ed4c826fdff4df6d7904: green` (1m49s); format, typecheck, test all 0.

## Notes and limitations

- After run 2 my own `hc get` on the stopped session started a fresh `akr-e2e-engine` core (17:11:20, a second after the run ended). I stopped it with `hc server stop` and removed its state. The case's cleanup itself left nothing (`absence.txt`).
- The sample leaf's empty systemd slice `akrogon-lae4c34572385.slice` stayed active after the tier stop, because `stopTier` kills scopes, not leaf slices. I stopped it by hand. akrogon's unmatched empty-slice sweep also covers it. Left as is, since changing tier cleanup is tier machinery the design excludes.
- At implement end hc reported the turn over while a background agent was still finishing ("Polishing…" in `implement-screen.txt`). The phase had already moved to `check.review`, so the checks hold, but late seat output after that point is not in the screen record.
- The case repeats the small `terminalSchema` and `liveSeat` helpers from `kinds.e2e.ts`. Those live in a test file, and moving them into `tier.ts` would be the tier change the design excludes.
- Seat folder-trust entry for `/tmp/akr-brake/r/greet-shout` was written by claude through `answerTrust`, inside the grant's stated effects.
