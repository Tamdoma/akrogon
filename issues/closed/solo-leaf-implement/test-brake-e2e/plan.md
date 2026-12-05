# Plan: test-brake-e2e

Mode: `implement: inline`. No test is planned at plan.synthesis: the leaf's product is the e2e case itself, and its paid run is criterion 1's proof.

## Read first

- `tests/e2e/tier.ts` (startTier, stopTier, answerTrust, reservedSessions) and `tests/e2e/kinds.e2e.ts` (seat start by `akrogon seat --task`, turn waits, recorded outputs).
- `src/test-files.ts` `namedTestFile` (the gate's added-file rule, reused by the case's check).
- `src/phase.ts:426-433` (the Test-Change citation check runs only when the leaf's `state.yaml` has `worktree:`).
- `src/seat.ts:76-82,471` (harness line must start with the harness name; seat argv is `env -u ... <harness line> <task>`).
- `skills/chart-issues/assets/standing-design.md:9,11` (proof order, model-choice form).
- `tests/AREA.md` (the line this leaf adds).
- Lessons: 2026-11-14 paid-recording fixture dry run, 2026-11-15 driver advances on product state, 2026-11-15 background wait fails the leaf, 2026-11-20 evidence outside the run TMPDIR.

## Gap decisions

- G1. File: one new case `tests/e2e/brake.e2e.ts` plus its sample repo under `tests/e2e/fixtures/brake/`, written at implement as product. Its add commit carries `Test-Change: tests/e2e/brake.e2e.ts <reason>`, since `namedTestFile` matches `.e2e.` and `e2e/`. Fixture paths fall under the `fixtures` segment and are not gated. Rejected: writing the case at plan as a planned test, because the case is the leaf's deliverable and not a proof of other product code.
- G2. Open for the plan, session timeout: the case reads `AKROGON_SESSION_MINUTES` (required, like `AKROGON_SESSIONS`) as the bound for each of the two turns, plan and implement, and sets its bun test timeout to twice that plus 10 minutes. First budget: 30 minutes per turn, `AKROGON_SESSIONS=3` (two planned turns plus one spare). There is no `check_end` history for a lifecycle turn in the tier, so this is a generous guess. Rejected: a fixed literal timeout, because a budget stop must be raisable from the command under the lifecycle rule.
- G3. Seat environment: the tier's core starts seats without `AKROGON_HOME` or the tier runtime, and `harnessArgv` refuses a line not starting with `claude`. The case writes its tier `harnesses.claude` line with `--settings '{"env":{...}}'` carrying the same `AKROGON_HOME` and `XDG_RUNTIME_DIR` values `tier.akrogon` passes, so the seat's `akrogon` calls reach the sample repo. Rejected: extending `coreEnv` in `tier.ts`, which is new tier machinery the design excludes.
- G4. Seat recipe: slot A is `claude` / `claude-opus-5-5` / `high`, the configured real slot A. Rejected: haiku as in the kinds case, because the property is the real planner's choice under the landed text and a weaker model's choice does not show it.
- G5. Leaf checkout: the case gives the sample leaf its own git worktree and branch and records it as `worktree:` in its `state.yaml`, and the seat starts with that worktree as cwd. Without `worktree:`, `src/phase.ts:431` skips the Test-Change check and the run would not pass through the added-file gate. Rejected: running in the tier root on `main`.
- G6. Turn end: the case advances on product state, the leaf's `phase` in `state.yaml` leaving `plan.synthesis` and then leaving `implement`, bounded by G2's minutes. Never on model wording.
- G7. Sample repo: `issues/config.yaml` with `implement: inline` and `grounding: none`, a tiny product, one kept end-to-end test that already catches one criterion's failure, configured as a `checks` command, and a leaf with `brief.md` and `design.md` holding two criteria, one of which that kept test already catches.
- G8. Occupied engine session: `startTier` refuses leftovers in `akr-e2e-engine`, which implement-seat-restart's live case also uses. An occupied session is waited out and the same command rerun under the lifecycle retry rule, not a red.

## Criterion 1

Proof form: a recorded run, the case's own paid run. The forms after it do not apply: no kept e2e test runs a sample leaf through plan.synthesis and implement, so there is no kept test that catches the failure and no kept test to add a step to.

Deterministic checks in the script (one right answer each):
- the commits in the sample leaf's range `base...HEAD` add no path matching `namedTestFile`;
- `plan.md` exists in the sample leaf folder after plan.synthesis;
- the leaf's phase moved from `plan.synthesis` and then from `implement` within the turn bound, through the real `akrogon phase` (so the added-file gate ran on the range).

Model choice (standing-design:11): whether the planner chose well (a recorded run, the unchanged kept test, or a justified step) has no expected value in the script. The case copies into `AKROGON_E2E_OUT` the sample leaf's `plan.md`, `git log -p base..HEAD`, the seat's screen and transcript path, and the start and phase outputs. The report names that path. The reviewing seat reads them and records its reading in `review-B.md`. Unproven: the choice on any other sample or model.

Observation: real boundary is a real claude seat in `akr-e2e-engine` running the deployed plan-issue and implement-issue skills against the sample repo. Before: the sample leaf at `plan.synthesis`, no `plan.md`. After: phase past `implement`, `plan.md` present, no added test file in range. Failure caught: the planner adds a new test file for a criterion the kept e2e test already covers, or the gate lets an added test file through. Size: minutes (two turns, up to 30 minutes each). Rerun trigger: a change to the case, its fixture, `tests/e2e/tier.ts`, or the deployed plan-issue or implement-issue text (the model-facing inputs). The recording is `AKROGON_E2E_OUT`. Its consumer is B's review reading.

Proof command (kept by implement and B, budget from G2):

```
akrogon run-check --name brake -- env AKROGON_SESSIONS=3 AKROGON_SESSION_MINUTES=30 AKROGON_E2E=brake AKROGON_E2E_ROOT=/tmp/akr-brake/r AKROGON_E2E_OUT=/home/ivan/Work/infra/akrogon/issues/open/solo-leaf-implement/test-brake-e2e/implementation/brake-tier bun test --timeout=4200000 ./tests/e2e/brake.e2e.ts
```

Grant: readiness `grants[0]` (standing, kinds tier harness sessions in `akr-e2e-engine`, no bounds). One paid launch first, and no further paid launch after a red until a free reproduction of the cause passes, per lifecycle-rules.

## Docs

- `tests/AREA.md`: one line naming `tests/e2e/brake.e2e.ts` and its fixture. No other agent or human doc names the e2e tier cases.

## Red run

`akrogon run-check --name criteria-red -- env AKROGON_SESSIONS=3 AKROGON_SESSION_MINUTES=30 AKROGON_E2E=brake AKROGON_E2E_ROOT=/tmp/akr-brake/r AKROGON_E2E_OUT=<leaf>/implementation/brake-tier bun test --timeout=4200000 ./tests/e2e/brake.e2e.ts` at base `0bd22afd`.

Result: `check criteria-red: 1 /home/ivan/Work/infra/akrogon/issues/open/solo-leaf-implement/test-brake-e2e/implementation/check-criteria-red-1796486426111-2608522.log` (`Test filter "./tests/e2e/brake.e2e.ts" had no matches`). The case is missing, so no paid launch ran.

## Implementation notes (2026-12-05)

- G5 refined: `akrogon seat <slug> A` runs the real allocation, which creates the sample leaf's worktree under `worktree_root` and records `worktree:`, so the case creates none itself. With no `--task`, the seat gets the real phase prompt from `promptFor`.
- G6 refined: the case waits on hc's turn end (process state from the terminal, bounded by the turn's minutes) and then requires the phase to have moved. It never reads model wording. The implement prompt is sent with `hc send`, and the repo is paused with `akrogon pause` so the phase moves dispatch nothing and B never starts.
- Model-choice reading: whether the sample planner chose well is read by B from `implementation/brake-tier/`. The case holds no expected value for that choice.
