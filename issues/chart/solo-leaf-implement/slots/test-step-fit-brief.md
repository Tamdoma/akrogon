# Brief: test step fit (fork test-step-fit, Q15)

Read /home/ivan/Work/infra/akrogon/issues/chart/solo-leaf-implement/forks/test-step-fit.md (question and carries), forks/test-stacking.md (#187's taken decision, a lock: do not re-argue it), forks/lifecycle-speed.md (Q7–Q14), issues/seeds/187-*.md in /home/ivan/Work/infra/akrogon for the observation, the skill text in ~/.claude/skills/{plan-issue,implement-issue,check-issue}/SKILL.md and lifecycle-rules.md, and akrogon's test-file rule (src/test-files.ts, src/phase.ts Test-Change handling).

Map independently:
1. Per criterion, how the test step applies #187's proof order (recorded run, kept end-to-end test, a step in a kept end-to-end test, new file last) together with Q7's "red once in one command" and Q11's plan.md contents. Where they conflict, say which line wins under the lock.
2. Every line of today's skill text or akrogon code that contradicts the lock (for example a rule that a missing test blocks review), with path:line.
3. #187's `Done when:` (an end-to-end test that runs a sample leaf through the lifecycle and shows the planner reusing a test): what it needs, which leaf owns it, and whether this chart's trial harness can serve.
4. Leaf split: does #187 go into the same leaves as the solo/test-step change or its own, and why (only an actual dependency orders work).
5. Pitfalls over the lifetime: what each choice could break or invite later.

Do not read /home/ivan/Work/trials or the other slots' answers; a rerun is in progress there. Write slots/test-step-fit-<your letter>.md, under 700 words, citing path:line. Change no other file. Report back with its path.
