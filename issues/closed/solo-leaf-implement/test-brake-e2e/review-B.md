# Review B: test-brake-e2e

Date: 2026-12-05. Phase: check.review. Mode: implement: inline, B alone.

Base: `9b7d5786b0c91e41feb8543d9e9885f60c2cb1a1`.
Reviewed head: `28619d01b3668aba21d8ed4c826fdff4df6d7904`.
Verdict: **ready**. No Fixes, Nits or operator actions.

## Scope and live contracts

Read the brief, design, plan, implementation report, check-issue references, the design's installed standing-design file, and the current proof-order/model-choice instructions. Inspected the entire six-file diff, `tests/e2e/kinds.e2e.ts`, `tests/e2e/tier.ts`, `src/test-files.ts` and `src/phase.ts` move guards.

The case uses the existing tier, allocation, trust-answer and cleanup helpers. The sample config sets `implement: inline`. Allocation creates and records a real leaf worktree, so both phase moves pass through `requireTestChangeCitations`. The sample repo is paused, preventing automatic dispatch of B. The script advances on hc turn state and checks real phase state, plan presence and added file paths. It does not judge the planner's prose.

Reviewed G1–G8 against the brief and design. The new case is the requested deliverable, and no existing case exercises this plan/implement reuse scenario. Its fixture provides one kept test that already covers criterion 2. The real Opus 5.5 high A seat, adjustable turn bounds, environment settings, recorded worktree and shared engine session fit the locked scope. The implementation notes' real allocation and manual second prompt preserve those outcomes without changing tier machinery. The two sample criteria belong in the same kept test because both exercise the greeting script's CLI behavior.

## Criterion 1 and model-choice reading

Accepted run:

`check brake: 0 /home/ivan/Work/infra/akrogon/issues/open/solo-leaf-implement/test-brake-e2e/implementation/check-brake-1796487079216-3735454.log`

Read it with `akrogon log`: one pass, zero failures, eight assertions, 50.71 seconds. Read `implementation/brake-tier/leaf/plan.md`, its implementation report, `diff.txt`, both screen records, `start.txt`, state, added-file record, absence record and the seat transcript referenced by `transcript.txt`.

The planner chose correctly on this sample. The original `tests/e2e/greet.e2e.sh` already asserts the plain greeting and missing-name usage/exit 2, so criterion 2 adds nothing. No recording or existing assertion covered the new `--shout` behavior, so criterion 1 adds two assertions as a step in that same kept test. The step went red for the missing flag before product changes and green after implementation. The range contains only that test modification and the greeting implementation, with no added test file. The recorded state reaches `check.review` after both required phases.

Read the copied sample logs through `akrogon log`: `check-criteria-red-1796487042285-3738892.log` reports the missing flag failure, and `check-criteria-1796487066791-3743093.log` reports `greet e2e: ok`. This proves the chosen step catches the required failure. No expected planner wording or choice was asserted. Other samples and models remain unproven, as the report states.

The green run used `09b929d2`. Compared that commit to reviewed head `28619d01`: no differences under `src`, `tests`, `skills` or `docs`. The base refresh from `0bd22afd` to `9b7d5786` also changed none of those inputs. The deployed plan-issue and implement-issue files resolve into release `9b7d5786` and compare equal to the worktree versions. No case, fixture, tier or model-facing input changed after the green run. The accepted recording therefore covers the reviewed head, with no fresh paid run needed.

## Paid activity and cleanup

Grant: readiness `grants[0]`, logged-in harness accounts, paid tier activity in `akr-e2e-engine`. Recorded budget: three sessions and 30 minutes per turn, two planned turns plus a spare, sized generously because no prior lifecycle-turn history existed.

The first brake run (`check-brake-1796486972106-3730443.log`) failed on missing `slots.consultant` before any paid seat started. The corrected configuration then ran one Claude seat through two turns. The transcript shows no consultant or replacement launch. The screen records show total seat cost $0.73. This matches the report's account of paid activity. B launched no paid operation.

The case records `absence.txt` as `{"left":[]}` after its own cleanup. The report separately identifies and resolves the core A's later inspection restarted and the empty sample slice. No retained resource or unresolved cleanup item is reported. The excluded tier cleanup behavior does not invalidate this completed criterion.

## Verification

Accepted current-head `akrogon verify` receipt `f4ecf365-1bd2-4b68-b387-eea2c85cada2` in the registered repo's `issues/verify-runs.jsonl`: exact reviewed SHA and base, setup 0, format 0, typecheck 0 and test 0. Read the kept logs with `akrogon log`. Test summary: 1,581 pass, zero fail, 16,350 assertions. The receipt's commands match the planned/configured checks. No runner, test selection or check configuration changed in this leaf. The paid case remains an explicit named-tier invocation, as intended.

No proof command was corrected. No required check is blocked or covered by known-red. Reused the complete current-head evidence instead of repeating it.

## Test-Change trailers

Listed all trailers in `9b7d5786..HEAD`:

Commit `3d115bbb5b7e0b55320c8d7050f33056cdca4622`:

```text
Test-Change: tests/e2e/brake.e2e.ts the leaf's own product, brief criterion 1 (test-brake-e2e); no kept e2e test runs a sample leaf through plan.synthesis and implement
Test-Change: tests/e2e/fixtures/brake/repo/greet.sh sample product the case copies into its tier repo
Test-Change: tests/e2e/fixtures/brake/repo/tests/e2e/greet.e2e.sh the sample repo's kept end-to-end test, design: one kept end-to-end test
Test-Change: tests/e2e/fixtures/brake/leaf/brief.md sample leaf brief with two criteria, design leaf architecture
Test-Change: tests/e2e/fixtures/brake/leaf/design.md sample leaf design, design leaf architecture
Test-Change: tests/AREA.md names the new case in the existing e2e line; no expectation changed
```

Commit `28619d01b3668aba21d8ed4c826fdff4df6d7904`:

```text
Test-Change: tests/e2e/brake.e2e.ts real run check-brake-1796486972106-3730443.log refused the tier config without slots.consultant before any seat, and the setup outside try left akr-e2e-engine running
```

All reasons match their cited brief, design or real failed run. Under `namedTestFile`, the added case needs its reason and has one. The four fixture paths are excluded from added-file gating by their `fixtures` segment, while the trailers still explain them. No existing expectation, fixture or recording was changed or deleted. No ledger exemption is used. The AREA trailer is extra and claims no changed expectation.

## Documentation and path audit

Opened `tests/AREA.md` through `docs/reference-index.md` and checked the relevant command/config reference entries. The changed AREA sentence accurately describes the paid case. No other documented behavior changed.

Ran one repository-root listing of paths named by the changed AREA file:

`check review-area-paths: 0 /home/ivan/Work/infra/akrogon/issues/open/solo-leaf-implement/test-brake-e2e/implementation/check-review-area-paths-1796487395836-4114605.log`

Read the log with `akrogon log`. Both new references, `tests/e2e/brake.e2e.ts` and `tests/e2e/fixtures/brake/`, exist. It also lists absent pre-existing references `issues/config.yaml`, `issues/merge-attempts.jsonl` and `tests/budget.test.ts` in this worktree. None was introduced or altered by this diff, and none prevents the case, criterion or configured verification from working. They are outside this leaf's change and establish no blocking finding here.

An earlier listing command supplied Python via stdin through run-check and produced no listing. It is not evidence. The cited replacement above contains the actual path audit.

## Phase result

Review complete. Requesting `merge` with verdict `ready`.
