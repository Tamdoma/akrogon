# Handoff review, slot B

Draft paths are relative to the drafts folder, code paths to akrogon.

- V1. The #187 lock is missing. `test-step/design.md:19-21`, `added-test-gate/design.md:5-7` and `test-brake-e2e/design.md:5-7` hold the heading and no text. The test-step-fit block (`test-step/design.md:23-27`, gate `:9-13`, brake `:9-13`) is a fragment of the fork's Carries, not its `## Taken`. Fix: copy both `## Taken` sections whole.
- V2. `test-step/design.md:16` records Q11-Q13 as "O1" with no content, and criteria 1-2 rest on them. Fix: write the picked option text.
- V3. Missing blocked-by. `test-step/brief.md:15` says an inline leaf has no slot A review, but until b-only-review merges dispatch still requires A (`src/routing.ts:62`, `src/phase.ts:485`). A is then prompted with nothing to write. Fix: test-step blocked-by b-only-review.
- V4. No leaf owns the planner's trailer sentence. `test-step/brief.md:5` excludes trailer sentences, and `added-test-gate/brief.md:5` names three files, not `skills/plan-issue/SKILL.md:55`, where the seat that adds test files is told the rule. Fix: the gate leaf owns that sentence too.
- V5. `added-test-gate/brief.md:14` "as today" is false. A re-recorded fixture needs a trailer now (`src/phase.ts:653-655` with `src/test-files.ts:5-14`), and so does a test or fixture file added after planning (`src/phase.ts:701-703`). `:9` "the one change that needs no reason" holds only before the plan to implement move. Fix: criterion 2 says the new planning-time rule covers test-named files and the existing gates stay. Add `requireFrozenCitations` to `design.md:37`.
- V6. `test-step/brief.md:13` "Committing the tests and plan.md": plan.md sits under `issues/`, which the phase move refuses on the leaf branch (`src/phase.ts:590-591`). Fix: "committing the tests and moving the phase".
- V7. `test-brake-e2e/brief.md:13` asserts "a proof-form line per criterion", a text match on model wording. Fix: assert no added test file and that plan.md exists.
- V8. `test-brake-e2e/brief.md:13` requires review on real seats, while `design.md:37` leaves stopping after implement open. Fix: keep one.
- V9. The tier repo's config has no `implement` key (`tests/e2e/tier.ts:141-144`), so the sample leaf runs as `subagents`, but the plan.md content the case reads is inline text (`test-step/brief.md:13`). Fix: the design says the sample repo sets `implement: inline`.
- V10. `test-brake-e2e/readiness.yaml:20` has `proofs: []`. Nothing shows a real tier seat taking a phase prompt through `next`: the kinds case starts seats with `seat --task` (`tests/e2e/kinds.e2e.ts:135`). Fix: record a charting run, or narrow the criterion.
- V11. `sources: []` at line 6 of four `state.yaml.draft` files. Every leaf under the report's owner carries its identity (`shapes.md:419`). Fix: add `Tamdoma/akrogon#187`.
