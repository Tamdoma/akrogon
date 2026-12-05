# Test step fit (#187 against Q7 and Q11)

## Question

Q15. How does #187's taken proof order (forks/test-stacking.md) shape the planned test step (lifecycle-speed Q7, Q11: plan.synthesis writes the criterion tests, runs them red once, and a short plan.md with gap decisions), what in today's skill text and checks contradicts it, and which leaf builds #187's `Done when:` end-to-end brake test?

### Carries

- forks/test-stacking.md `## Taken` (locked, verbatim from #187).
- lifecycle-speed Q7, Q8, Q11–Q13 as recorded in forks/lifecycle-speed.md; solo A with reset (forks/verdict.md, forks/wipe.md).
- Operator, 2026-12-05, verbatim: "o1, yes, semi-autopilot mode (especially today's issue about signposts), and I want to do signposts myself. Current consultants roster stays."

## Findings

Independent maps: slots/test-step-fit-{A,B,C,D}.md. Merged:

- F1. The proof order fits the test step per criterion, first form that holds: recorded run; a kept end-to-end test that already catches it (add nothing); a step in a kept end-to-end test; a new test file last, objective check only. (A,B,C,D)
- F2. Q7's single red command covers steps and new files; a criterion whose behaviour is missing also puts its recorded-run product command in that command, where it fails naturally (A,B); C would run recorded runs at implement only; D: never force a synthetic failure for a recorded run, and for a bug keep the real red-before and green-after.
- F3. A kept test that already passes at planning is never-red, so Q7's one deliberate break at implement proves it catches the failure (A,B,D). The new-file condition "kept tests stay green under the break" also needs real code and runs at implement; if a kept test goes red, the new file is dropped (B K1, D P4).
- F4. Text against the lock: plan-issue/SKILL.md:53,55; implement-issue/SKILL.md:56,63; check-issue/SKILL.md:53,81,85 (a missing test blocks, a new test needs no source, a reproduction test per bug); chart-issues/assets/standing-design.md:8–15; brief-template.md:13,41,49; shapes.md:289,427. (A,B,C,D)
- F5. Code against the lock: src/phase.ts:653 checks only M, D, T, so added test files need no trailer, and tests/phase.test.ts:1982 asserts that; exact-path citation at src/phase.ts:601–603,658,722 cannot honour a ledger glob; src/test-files.ts mixes fixtures, goldens and snapshots into the test-file rule, so gating additions naively would demand a line per re-recorded fixture. (B,C,D; A named the gate only)
- F6. plan.md (Q11) gains one line per criterion naming its form and why; a recorded run names its command so a later seat can rerun it. (A,C,D)
- F7. Done when: two parts. The deterministic part flips tests/phase.test.ts:1982 into a refusal of an uncited added test file plus a cited one admitted. The planner part is a model choice: a real seat runs one sample leaf whose kept end-to-end test already catches one criterion, through akrogon's existing tests/e2e tier (tests/e2e/tier.ts, kinds.e2e.ts), keeping the plan, diff and outcome for B; the scratchpad trial harness cannot be the kept test. (B,C,D)
- F8. Pitfalls: a recorded run proves once, so a lasting invariant goes in as a step, never only a record (B X3, C); unrelated steps crammed into one end-to-end test hide later reds (B,C,D); the gate shows a reason was typed, not that it is good, so B audits it (B,C); a repo with no kept end-to-end test sends everything to new files (B X5); a wrong "already caught" claim is caught only by the implement break (A,B).

## Taken

A's pick under semi-autopilot (operator 2026-12-05: "semi-autopilot mode ... I want to do signposts myself"), the operator may correct:

- Proof form per criterion as F1, recorded in plan.md per F6. The one red command (Q7) holds steps, new files and the product command of any recorded run whose behaviour is missing; a recorded run for a bug keeps its real red-before and green-after; nothing synthetic is forced red (A,B,D over C: one command keeps Q7's single run and the recorded run's red-before costs nothing extra).
- At implement, one deliberate break per never-red kept test and per new file, which also shows the kept tests stay green under it; a kept test that goes red there drops the new file (F3).
- B treats a recorded run as proof, rejects one for a lasting invariant (that becomes a step), flags unrelated steps in one end-to-end test, and audits every added-file reason (F8).
- The added-file gate covers test files by name, not fixtures, goldens or snapshots; a ledger glob excuses only approved deletions with a resolvable ledger (D over a wider glob: the lock names deletions).
- Leaves: (1) the added-file gate in akrogon code with its refusal step, parallel to everything; (2) #187's prose in the same leaf as the Q7/Q11 test-step text, since both rewrite plan-issue:53–55 and check-issue:53; (3) the sample-leaf brake run in akrogon's e2e tier, blocked by (1) and (2) (B,D; C would put it inside (2): kept separate because it is a paid run proving both).

Correction (2026-12-05, after D's focused check, which cites the lock test-stacking.md:18–21): B rejects a recorded run only when it does not prove the criterion, never because the invariant is lasting; the planner keeps the permanence decision. A new file needs no extra deliberate break when the real missing or buggy behaviour already made it red while the kept tests stayed green; the break at implement applies only when that was not shown.

Correction (2026-12-05, after B's focused check): leaf (1) carries the trailer sentences with the gate (check-issue/SKILL.md:53 "A new test needs no cited source", implement-issue/SKILL.md:63, brief-template.md:49), so the text and the checker change together and no leaf meets a refusal its instructions do not explain; (1) stays parallel.
