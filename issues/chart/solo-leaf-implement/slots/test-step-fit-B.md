# Test step fit, slot B

Skill paths are under `~/.claude/skills/` (same as akrogon `skills/`).

## 1. The test step, per criterion

The planner picks the first form that holds, so it must read the kept end-to-end tests.

- S1. Recorded run. One direct product command with its expected result in plan.md. It fails at planning (behaviour missing) and passes at implement. No test.
- S2. A kept end-to-end test already catches it. Add nothing. plan.md names the test. Nothing goes red at planning, so Q7's never-red break at implement proves the claim.
- S3. A step in a kept end-to-end test. Red once at planning (Q7 as written), `Test-Change` trailer naming the step.
- S4. New file, objective check only. Red once at planning. The reason goes in its `Test-Change` trailer.

Conflicts, the lock winning each:
- K1. Q7 breaks only a never-red test. The lock wants a run showing the kept tests stay green under the break for every new file. That needs real code, so it happens at implement even though the file already went red. If a kept test goes red, the new file is deleted (S2 holds).
- K2. Q7's "one command" has no test for S1. It includes the S1 product commands.
- K3. No conflict with Q11: S1 and S2 fit its "evidence not in the tests" clause, and trailers carry S3 and S4.

## 2. Lines against the lock

- C1. `plan-issue/SKILL.md:55`: "A writes a test for each done-criterion no existing test or `checks` command already proves". A test is the default. Extending and adding rank equal.
- C2. `plan-issue/SKILL.md:53`: "Each condition a decision can reachably break gets a case".
- C3. `check-issue/SKILL.md:53`: a criterion with "no test that would catch its failure" blocks, so an S1 record blocks review. Same line: "A new test needs no cited source".
- C4. `check-issue/SKILL.md:85` and `implement-issue/SKILL.md:56`: "one reproduction test" per proven bug.
- C5. `chart-issues/assets/standing-design.md:12`: "end to end only where smaller tests miss". `:13`: "keep every test that guards a real past regression". `:15`: a bug fix "shows its test failing before".
- C6. `implement-issue/SKILL.md:63` and `brief-template.md:49`: a case added to an existing file needs a trailer, a new file none.
- C7. `src/phase.ts:653` filters status M, D, T, so added files pass. `tests/phase.test.ts:1982` asserts they "move without a trailer".
- C8. `src/phase.ts:601-603` and `:658` match exact paths. The lock allows a ledger glob.
- C9. `src/test-files.ts:1-15` also matches fixture, golden and snapshot folders. With added files gated, a re-record needs a line per file unless the rule uses only the names at `:17`.

## 3. `Done when:`

- Deterministic: flip `tests/phase.test.ts:1982` into a refusal step.
- Planner: a model's choice, so no expected value sits in `bun test`. It needs a real planner seat and a sample leaf whose kept end-to-end test already catches one criterion and needs a step for another. akrogon has that tier: `tests/e2e/kinds.e2e.ts` starts real seats through `tests/e2e/tier.ts` under a grant. Add the sample leaf as a step there, checking that the plan commit adds no test file.
- The trial harness cannot be the kept test: it lives in a scratchpad outside the repo. It can measure test files added per leaf, old text against new.

## 4. Leaf split

- L1. Gate: C7-C9 with the trailer sentences of C3 and C6 (text and checker state one rule). Own leaf: nothing in it depends on the solo change.
- L2. Proof order (C1, C2, C4, C5) in the same leaf as the Q7/Q11 test-step text. Both rewrite `plan-issue/SKILL.md:53-55`. After L1.
- L3. The sample-leaf step. Own leaf, after L2: it runs the planner under the new text on a paid grant.

## 5. Pitfalls

- X1. The gate shows a reason was typed, not that it is good.
- X2. Unrelated steps crammed into one test hide later reds.
- X3. An S1 record proves once. A later leaf can break it unseen.
- X4. A wrong S2 claim leaves a criterion unproven. Only the implement breaks catch it.
- X5. A repo with no kept end-to-end test sends all to S4.
- X6. Under C9's name rule, a helper under `tests/` escapes the gate.
