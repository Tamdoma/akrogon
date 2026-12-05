# Design: test-brake-e2e

## Binding decisions, verbatim

### Test stacking (seed decision Tamdoma/akrogon#187, forks/test-stacking.md, Taken)

## Operator decision (Ivan Juras, 2026-12-04)

- akrogon must not build and stack test upon test, and stopping that is a core part of akrogon. Operator: "We need to do everything possible so that Akrogon does not build and stack test upon test upon test." "we need to make it the core part of Akrogon."
- The default proof is small focused end-to-end tests like the ones the framework is building in its lean-tests chart; unit tests only for objective checks. Operator: "we also need to seed into Acrobat [akrogon] the fact that we want to do E2E tests like we are implementing them here. Small focused E2E tests always beat unit tests, especially for non-deterministic stuff when doing agentic engineering." and, 2026-12-03: "I'd rather have fewer key e2e headless tests that are fast and cheap to prove something, than thousands of pointless tests."
- Proof order for a done-criterion: a recorded run first; a kept end-to-end test that already catches the failure second, adding nothing; a step added to a kept end-to-end test third; a new test file last, only for an objective check, with a run showing the kept tests stay green under the break it catches (operator reply "1a" to the framework regrowth fork, seed K1).
- Adding a test file needs a cited reason as changing or deleting one does; a deletion listed in an approved cut ledger needs no further source, and one `Test-Change` line may cite a ledger glob (reply "1a", seed K2).
- A fixed bug gets no new test file by default: the red-before, green-after run is kept as the record, a lasting check joins a kept end-to-end test as a step, and a new file only with a run showing the kept tests stay green under that bug (reply "1a" to the seed-shape fork).
- The planner keeps the decision whether a result gets a permanent test, under this order (reply "2b" to the seed-shape fork).
- Done when: the brake itself is tested end to end, small scale: one small end-to-end test runs a sample leaf through the lifecycle and shows the planner reusing an existing test (a record or a step in a kept end-to-end test) instead of adding a needless new test file, with its deterministic part checking that an added test file without a `Test-Change` reason is refused. Operator: "we need to make sure this is tested e2e small scale, so we stop the agents from creating tests uncontrollably" (with reply "2b"), read as "1a" (the brake itself gets the test).
seed decision from Tamdoma/akrogon#187, taken at import on 2026-12-05, not asked, decided by ivanjuras

### Test step fit (forks/test-step-fit.md, Taken)

A's pick under semi-autopilot (operator 2026-12-05: "semi-autopilot mode ... I want to do signposts myself"), the operator may correct:

- Proof form per criterion as F1, recorded in plan.md per F6. The one red command (Q7) holds steps, new files and the product command of any recorded run whose behaviour is missing; a recorded run for a bug keeps its real red-before and green-after; nothing synthetic is forced red (A,B,D over C: one command keeps Q7's single run and the recorded run's red-before costs nothing extra).
- At implement, one deliberate break per never-red kept test and per new file, which also shows the kept tests stay green under it; a kept test that goes red there drops the new file (F3).
- B treats a recorded run as proof, rejects one for a lasting invariant (that becomes a step), flags unrelated steps in one end-to-end test, and audits every added-file reason (F8).
- The added-file gate covers test files by name, not fixtures, goldens or snapshots; a ledger glob excuses only approved deletions with a resolvable ledger (D over a wider glob: the lock names deletions).
- Leaves: (1) the added-file gate in akrogon code with its refusal step, parallel to everything; (2) #187's prose in the same leaf as the Q7/Q11 test-step text, since both rewrite plan-issue:53–55 and check-issue:53; (3) the sample-leaf brake run in akrogon's e2e tier, blocked by (1) and (2) (B,D; C would put it inside (2): kept separate because it is a paid run proving both).

Correction (2026-12-05, after D's focused check, which cites the lock test-stacking.md:18–21): B rejects a recorded run only when it does not prove the criterion, never because the invariant is lasting; the planner keeps the permanence decision. A new file needs no extra deliberate break when the real missing or buggy behaviour already made it red while the kept tests stayed green; the break at implement applies only when that was not shown.

Correction (2026-12-05, after B's focused check): leaf (1) carries the trailer sentences with the gate (check-issue/SKILL.md:53 "A new test needs no cited source", implement-issue/SKILL.md:63, brief-template.md:49), so the text and the checker change together and no leaf meets a refusal its instructions do not explain; (1) stays parallel.

### Handoff split and seats (forks/lifecycle-speed.md)

## Handoff split (2026-12-05)

Operator, verbatim: "Yes, just use Opus 5.5 high for slot A for the implementation lifecycle for this epic, ok?" (reply to Q17: O1, five leaves L1 implement-seat-restart, L2 test-step, L3 b-only-review, L4 added-test-gate, L5 test-brake-e2e blocked by L2 and L4). Slot A for this issue's leaves: harness claude, model claude-opus-5-5, effort high, set in the issue's ISSUE.md front matter (`slots: a:`, read by src/config.ts indexSlots/seats); slot B and other repos keep their configured seats.

Operator, 2026-12-05, verbatim: "Tell the watcher to pause everything inside of Akrogon until we merge this. We are changing the infrastructure here with the lifecycle, and this is the most important change. So let's do it. In fact, if you want to, you can do it here with the manual route yourself and then use GPT 6.1 Soul as the sub agent to check your work. If you think the implementation is going to be faster."

- Sent to the akrogon watcher's session (t346, ak-watch t5bq): stop every other akrogon leaf and start none outside issues/open/solo-leaf-implement until its leaves merge; repo stays unpaused.
- Route: lifecycle (A's call, offered by the operator). Direct is refused by chart-issues `## Direct route` on four counts: five outcomes, live-run criteria (L1, L5), grants in readiness.yaml, and this door runs semi-autopilot. It would also run the five leaves one after another in this door's long session, while the lifecycle runs four at once on fresh Opus 5.5 seats.

Exclusions: the gate's refusal test (added-test-gate) and the planning text (test-step).

### Standing design

/home/ivan/.akrogon/releases/080fa0ff7e2979015a8e9c8fc05d33c120f0a839/skills/chart-issues/assets/standing-design.md. The planner's reuse is a model choice, so no test holds an expected value for what it chose; the case's script checks only what has one right answer (no added test file in the plan commit, plan.md present with a proof-form line per criterion) and keeps the run's outputs for the reviewing seat. It is a live run because only a real planner under the new text shows the reuse; it uses the existing paid tier machinery (`tests/e2e/tier.ts`, `tests/e2e/kinds.e2e.ts` as the pattern) and adds a case, never new tier machinery, run by its own test name.

## Leaf architecture

Owned: one case under `tests/e2e/` with its sample repo fixture (a tiny product, one kept end-to-end test, a brief and design with two criteria), and `tests/AREA.md` lines.

- The sample repo sets `implement: inline` in its issues/config.yaml (the tier's repo config has no `implement` key today, `tests/e2e/tier.ts`).
- Seats start as the kinds case starts them, with `akrogon seat --task` carrying the plan-issue and then implement-issue phase prompt (`tests/e2e/kinds.e2e.ts`), on one harness, since the property is the planner's choice under the text; the run stops after implement, and review is the leaf's own reviewing seat reading the kept outputs.
- The script checks only what has one right answer: the plan.synthesis and implement commits add no file matching the test-file name rule, and plan.md exists.
- The tier's engine session is shared with implement-seat-restart's live case, and `tests/e2e/tier.ts` refuses an occupied session: when it is occupied, the run waits and retries under the lifecycle retry rule rather than failing the leaf.
- Open for the plan: the tier's session timeout for a plan and an implement turn.
