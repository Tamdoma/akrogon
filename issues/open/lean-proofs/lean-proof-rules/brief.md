# Brief: lean-proof-rules

## What

akrogon's chart, plan, implement and review text makes a run that builds, boots or drives a browser a recorded run through `akrogon run-check`, made when a capability is first built and kept out of the suite, and keeps small deterministic tests as the kept proofs (Tamdoma/akrogon#194, operator signposts 4a).

- One full home: `skills/chart-issues/assets/standing-design.md` proof lines (proof order, run clause, boundary list, regression clause, browser line).
- One compact line, the same string, in `skills/plan-issue/SKILL.md`, `skills/implement-issue/SKILL.md` and `skills/check-issue/SKILL.md`, plus each seat's own action.
- Every other carrier drops its restated four-form list and points to the home: `skills/implement-issue/brief-template.md`, `skills/chart-issues/assets/shapes.md`, `skills/AREA.md`, `docs/guide/09-lifecycle.md`.
- The brake opt-in tier's wording at four sites: `tests/e2e/brake.e2e.ts` (comment and commit string), `tests/e2e/fixtures/brake/leaf/design.md`, `tests/e2e/fixtures/brake/repo/tests/e2e/greet.e2e.sh` (comment).

## Why

The framework's 2026-12-06 rule (operator: "The e2e tests happen only when we're doing something for the first time, and then the smaller tests keep the most crucial deterministic components safe") makes build, boot and browser runs one-time proofs. akrogon's skills still tell every seat in every repo that a "kept end-to-end test" is the second proof form, that browser flows are judged by the blocking `checks`, and that every past-regression test stays. The order is restated in eight files, which is why #187 left old words behind and #194 needed eleven edits.

## Done-criteria

Each criterion's decisions are the ones copied verbatim in design.md. Tags name the review slots that shaped a line.

1. standing-design.md's proof lines say the following:
   - The proof forms, in order: a recorded run, a kept small test that already catches the failure, a step added to one, and a new small test file last.
   - Each new case, a step or a file, names the wrong outcome it catches and the smallest input that shows it (D).
   - A new file still comes with a run showing the kept tests stay green under the break it catches (B).
   - The fixed-bug default stays, reworded so that a lasting check joins a kept small test (B).
   - A run that builds, boots or drives a browser follows design.md's rerun-record run clause, including "in a way that changes how it does so" for config changes (D).
   - The boundary list for kept tests has no browser.
   - The deletion line carries design.md's regression-clause decision.
   - The browser line is design.md's playwright-line decision. The "blocking `checks` commands judge" sentence is gone (C).
2. plan-issue holds the compact line once, in a new paragraph placed directly before the paragraph that splits the inline and subagents paths. Both modes read it (B,C,D). The inline proof paragraph, the criteria-red step, the planning-time failing-case step and the subagents test-writing step each refer to that line. So a first build, boot or browser capability is not run red at planning and gets no kept test.
   - The paragraph saying "a whole run the brief names stays" and the rerun-trigger paragraph are not edited.
   - implement-issue and check-issue carry the same compact line plus their own action.
   - implement-issue no longer restates the proof order, "tests guarding real past regressions" or the "(CLI, HTTP, browser, DB) ... E2E only where" clause. Its action is to change or delete a test only under its existing exceptions, recording the replacement or the stated loss (C).
   - check-issue no longer holds "tests guarding real past regressions stay", the boundary clause, "crammed into one end-to-end test" or "a step in a kept end-to-end test" (C).
3. check-issue's review action raises a Fix in three cases and holds back in one:
   - Fix: a final diff first builds such a capability, or changes such a tool, its toolchain, or its config in a way that changes how it builds, boots or drives a browser (D), and the report quotes no run.
   - Fix: a heavy-test deletion misses any obligation in design.md's regression-clause decision.
   - No Fix: B never asks to keep or add a build, boot or browser test.
4. brief-template.md makes these changes:
   - It drops its restated four-form list (C).
   - It carries the concrete proof choice for a delegated unit: which proof, who runs it and what the unit returns.
   - It scopes "a worker writes and edits no test" to delegated leaf work (C).
   - It replaces "a path to any required end-to-end artifact" with the quoted command, `check` line and result lines.
   - It no longer holds the copy of the browser line.
5. In shapes.md, both proof-form lists drop the four-form parenthetical and the "end-to-end" form label and point to standing-design.md (C,D). skills/AREA.md's proof-order line and docs/guide/09-lifecycle.md's proof-order sentence each state the new order in one reader sentence.
6. The brake opt-in tier's comment, commit message and fixture text name the existing small CLI check as the proof, and nothing else in the tier changes: not its assertions, command, behavior, opt-in, paths or grant. They do not restate the proof order to the fixture planner (B,D). The tier is not run (7a). The report says the reworded fixture text is unproven until the next brake run.
7. The leaf report holds one recorded `akrogon run-check` run with a case-insensitive inventory, under `skills/`, `docs/` and `tests/`, of these retired phrases, with a disposition for each hit (B,C):
   - "kept end-to-end test"
   - "step added to a kept end-to-end"
   - "one end-to-end test"
   - "end-to-end artifact"
   - "(CLI, HTTP, browser, DB)"
   - "real past regression"
   - "blocking `checks` commands judge"
   - "Playwright only"
8. For each of four cases, the leaf report lists the text each actor reads under the new wording:
   - a first browser capability, through both planner modes and a delegated brief;
   - the existing greet CLI regression in the brake fixture;
   - a bug found and fixed at review;
   - a past-regression test that boots a server.

   The reviewing seat traces each case in its review file and records the proof it ends with (B,D).
