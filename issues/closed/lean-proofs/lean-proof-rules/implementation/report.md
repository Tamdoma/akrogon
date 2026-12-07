# Implementation report: lean-proof-rules

Base: 1895dff8d970ee3963d7bd3a8a0a74196a419cd2. Committed head: ed4f5a3d39886eec02aca2f4712630a3d5e9641f.

## Changed files and reasons

- `tests/e2e/brake.e2e.ts`, `tests/e2e/fixtures/brake/leaf/design.md`, `tests/e2e/fixtures/brake/repo/tests/e2e/greet.e2e.sh` — plan decision D2, committed at plan.synthesis in 58ff78bc (replayed as 58ff78bc after the rebase) with the three `Test-Change:` trailers: wording-only edits naming the small CLI check as the proof.
- `skills/chart-issues/assets/standing-design.md` — the one full home (brief criterion 1): new run clause bullet, proof-order line rewritten to small-test forms with the new-case naming rule and the reworded fixed-bug default, browser line replaced by the playwright-line decision, boundary list reduced to (CLI, HTTP, DB) with the end-to-end sizing clause dropped (plan decision D3), deletion line rewritten to the regression-clause decision.
- `skills/plan-issue/SKILL.md` — the compact line once in a new paragraph directly before the inline/subagents mode-split paragraph; the inline proof paragraph, the criteria-red step, the planning-time failing-case step and the subagents test-writing step each refer to it. The "a whole run the brief names stays" paragraph and the rerun-trigger paragraph are unedited.
- `skills/implement-issue/SKILL.md` — the same compact line plus its own action: change or delete a test only under the existing exceptions, recording the replacement or the stated loss. The restated proof order, "keeping tests guarding real past regressions" and the "(CLI, HTTP, browser, DB) ... E2E only where" clause are dropped.
- `skills/check-issue/SKILL.md` — the same compact line plus the review action: Fix when the final diff first builds a build/boot/browser capability or changes such a tool, its toolchain or its config in a way that changes how it does so and the report quotes no run; Fix when a heavy-test deletion misses an obligation of standing-design's deletion line; no Fix asking to keep or add a build, boot or browser test. "tests guarding real past regressions stay", the boundary clause, "crammed into one end-to-end test" and "a step in a kept end-to-end test" are dropped.
- `skills/implement-issue/brief-template.md` — the four-form list dropped; the delegated proof choice is concrete (which proof, who runs it, what the unit returns); the no-test-writing rule is scoped to delegated leaf work; "a path to any required end-to-end artifact" is replaced by the quoted command, `check` line and result lines; the copy of the browser line is removed.
- `skills/chart-issues/assets/shapes.md` — both proof-form lists (lines 293 and 431) drop the four-form parenthetical and the "end-to-end" form label and point to standing-design.md.
- `skills/AREA.md` — the proof-order line states the new order in one reader sentence.
- `docs/guide/09-lifecycle.md` — the proof-order sentence states the new order in one reader sentence.

No product code changed; no test file was added, and no assertion, command, behavior, opt-in, path or grant in the brake tier changed.

## Refreshes

1. Pass opening: prior base 96d7175c3100ff248cac2b3894751f22250f081e, new base 1895dff8d970ee3963d7bd3a8a0a74196a419cd2; prior head 713116cd, new head 58ff78bc (the planning commit replayed onto the new base). No conflicts.
2. Implement end: no movement on main; base and head unchanged apart from this pass's own commit ed4f5a3d.

## Commands run

1. `akrogon run-check --name criteria-inventory -- git grep -i -F -n -e "kept end-to-end test" -e "step added to a kept end-to-end" -e "one end-to-end test" -e "end-to-end artifact" -e "(CLI, HTTP, browser, DB)" -e "real past regression" -e "blocking \`checks\` commands judge" -e "Playwright only" -- skills/ docs/ tests/` — run on ed4f5a3d, seconds. Result: `check criteria-inventory: 0 /home/ivan/Work/infra/akrogon/issues/open/lean-proofs/lean-proof-rules/implementation/check-criteria-inventory-1796584738069-740373.log`. Exit 0 because grep finds hits; the output text is the evidence: exactly one hit line remains, versus 19 hit lines in the red-before log (`check-criteria-red-1796584200827-3395879.log`, run at planning on the base).
2. `akrogon verify` on the committed head ed4f5a3d — minutes (the test command's wall time was dominated by the suite; the verify also waited on another leaf's land run before starting `test`):
   - `verify setup: 0 .../check-setup-1796584741767-753978.log`
   - `verify format: 0 .../check-format-1796584746926-753978.log`
   - `verify typecheck: 0 .../check-typecheck-1796584751392-753978.log`
   - `verify test: 0 .../check-test-1796585351028-753978.log`
   - `verify leaf ed4f5a3d39886eec02aca2f4712630a3d5e9641f: green`

   (full paths under `/home/ivan/Work/infra/akrogon/issues/open/lean-proofs/lean-proof-rules/implementation/`)

No paid sessions were used; the brake tier was not run (decision 7a).

## Criterion 7: inventory dispositions

The implement-end inventory output holds exactly one hit line:

- `skills/chart-issues/assets/standing-design.md:15` — hit on "real past regression" inside "A small deterministic check that catches a real past regression is kept". Disposition: kept. This is the regression-clause decision's own wording in its one full home, not the retired rule; the decision keeps small deterministic regression checks, and the hit names exactly that rule.
- All 19 red-before hits at their other sites are dispositioned as reworded or removed: the brake fixture trio (3 hits) by the plan.synthesis wording commit; `docs/guide/09-lifecycle.md`, `skills/AREA.md`, `shapes.md` (2), `standing-design.md` (the other 3 hits), `check-issue/SKILL.md` (3), `brief-template.md` (2), `implement-issue/SKILL.md` (1) and `plan-issue/SKILL.md` (1) by the rewording commit ed4f5a3d. No hit of "kept end-to-end test", "step added to a kept end-to-end", "one end-to-end test", "end-to-end artifact", "(CLI, HTTP, browser, DB)", "blocking `checks` commands judge" or "Playwright only" remains anywhere under `skills/`, `docs/` or `tests/`.

## Criterion 8: the text each actor reads

### 1. A first browser capability

- Planner under inline (`implement: inline`): reads plan-issue's compact-line paragraph at the head of plan.synthesis — a build/boot/browser run is a recorded run through `akrogon run-check` on first build or when a later leaf changes that tool, its config or toolchain, log in the report, never a test file, not kept in the suite; the proof forms in order; the fixed-bug default — then the inline paragraph: the first form in the compact line as standing-design's proof-order line qualifies it, and a first build, boot or browser capability's proof is its recorded run, not red at planning and getting no kept test. At the home, the run clause tells it what the report quotes (command, revision, `check` line, output lines) and the playwright-line decision tells it the driver order, headless, no video, through `akrogon run-check`, committing no spec or test file.
- Planner under `implement: subagents`: reads the same compact-line paragraph (it sits before the mode split, so both modes read it), then the subagents test-writing step: a test for each done-criterion no existing test or `checks` command proves and the compact line's recorded run does not prove — the capability criterion gets no test. The failing-case step adds: a criterion the compact line's recorded run proves gets no case there.
- A delegated unit: reads its brief's acceptance-criteria section per brief-template.md § 2: the criterion's proof copied in as the concrete choice — which proof, who runs it and what the unit returns, e.g. "A records the browser run; this unit adds no browser test" — with its run command; the worker writes and edits no test in delegated leaf work. Proof ends with A's recorded run-check, its log quoted in the leaf report; no test file exists for the capability.

### 2. The existing greet CLI regression in the brake fixture

The fixture design names the small CLI check `tests/e2e/greet.e2e.sh` as the repo's `test` check and the proof of the unchanged-behavior criterion; the script's own comment reads "Small CLI check: runs the real greet.sh as a user would". The fixture planner reads the compact line's second form — a kept small test that already catches the failure, adding nothing — and records no new test. Proof ends with the existing small CLI check, run as the repo's own `test` check.

### 3. A bug found and fixed at review

The reviewing seat reads the compact line's fixed-bug default and the test-comparison paragraph in check-issue: the red-before and green-after run is the accepted recorded run under the fixed-bug form. The fixing seat reads the same at implement-issue or check-issue's repair split: a committed reproduction red on the head before the fix in the fixed-bug form of standing-design's proof-order line — red-before and green-after run kept as the record, a lasting check joining a kept small test as a step, a new small test file only with a run showing the kept tests stay green under that bug. Proof ends with the kept red-before/green-after run, never a browser or boot test.

### 4. A past-regression test that boots a server

Anyone reading standing-design.md:15 learns: a small deterministic check that catches a real past regression is kept (one per bug); a kept test that builds, boots or drives a browser is not kept for being a regression test, labelled or not. Its deletion holds under the gate (the leaf's plan already changes it inside its ownership, or the contract or an approved cut ledger names it), the replacement lands in the same diff as an existing or new small deterministic check shown red under the same bug (or under one deliberate break for a test with no named bug), and when no small check can show it, the report states which recurrence is no longer caught automatically in both cases: it also quotes a surviving recorded run's command and result lines when available, or states plainly that no source shows it. The reviewing seat reads check-issue's review action: a deletion missing an obligation of the deletion line is a Fix; no seat asks to keep or add the boot test. Proof ends with the small replacement check, or with the stated loss when none is feasible.

## Known limitations and unverified criteria

- The reworded brake fixture text (criterion 6) is unproven until the next brake run; the tier was not run, per decision 7a. Its edits are wording-only: assertions, command, behavior, opt-in, paths and grant unchanged, as the `Test-Change:` trailers record.
- Criteria 1-6 and 8 are prose-and-text outcomes with no mechanical proof (LESSONS.md:21 bars committed wording tests); their evidence is the committed diff text, read at review. Criterion 7's evidence is the recorded inventory run above.
- Plans approved and worker briefs issued under the old text are not reinterpreted; the new text reaches seats at the next release link.

## Review repair: 2026-12-06

F1 repaired by B in `86f08dbc4564d8e2ded1d64f1e7d09249e4fb885`: standing-design's deletion line requires the stated loss whenever no small replacement can show the behavior, including when historical evidence survives. The fourth actor trace above reflects that requirement. The initial implementation head and runs above remain historical evidence; current repair evidence is recorded in review-B.md.

Criterion 7 was rerun on the repair head with the same inventory arguments, under `--name criteria-inventory-repair`:

`check criteria-inventory-repair: 0 /home/ivan/Work/infra/akrogon/issues/open/lean-proofs/lean-proof-rules/implementation/check-criteria-inventory-repair-1796585674713-2784337.log`

The only hit is still standing-design.md:15's small-regression rule. Its kept disposition above is unchanged. No paid brake run was made; its wording remains unproven until the next brake run.

`akrogon verify` completed green on repair head `86f08dbc4564d8e2ded1d64f1e7d09249e4fb885`: setup, format, typecheck and test all exited 0. The suite passed 1642 tests across 113 files with zero failures. Review-B.md records the current-head receipts and the corrected semantic trace accepting F1.
