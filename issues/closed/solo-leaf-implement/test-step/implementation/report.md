# Implementation report: test-step

Base 12846688beea8cc1dde62c49db3abe0bfd7a4693. Committed head 76ccdde763c5b676c6a9449eeae1852981f20543. Mode: inline, so A did every unit itself in wave order. The refresh at pass start found the branch already up to date with origin/main, so the branch did not move.

## Commits

- b0b4ca5e: wave 1 (U1 plan-issue, U2 implement-issue and brief-template, U3 check-issue)
- 76ccdde7: wave 2 (U4 standing-design and shapes, U5 docs), plus one check-issue wording reference fix (":85 fixed-bug form of standing-design's proof-order line")

## Changed files and reasons

- `skills/plan-issue/SKILL.md`: an inline test-step block at the top of `## plan.synthesis` (D1, D2, D7–D10). It reads brief and design in `leaf=` without searching, uses the #187 proof form per criterion, keeps `plan.md` to gap decisions with reasons, proof form and why, non-test evidence, the docs line and the red command, runs one `criteria-red` command, makes no violation proof under inline, and commits plus moves the phase in one shell command with plan.md never committed. The subagents paragraphs are unchanged apart from a proof-order clause in the test-writing paragraph and an "under inline" clause on the Finish line.
- `skills/implement-issue/SKILL.md`: a new inline paragraph in `## implement` (D11). It covers deciding the implementation once, in code, keeping every gap decision. It requires one deliberate break per never-red kept test and per new file, with no break needed when the planning red run already showed the new file red. It allows read-only helpers in implement and check.fix and never hands off an edit or a commit. The proof order, the fixed-bug default and the cut-ledger deletion were added to the test paragraph (D3–D5). check.fix inline repair now points to the helper rule. The footer notes B alone under inline (D13). The subagents wave and worker text is unchanged (C5).
- `skills/implement-issue/brief-template.md:13`: the proof order, the fixed-bug default, and where planned proof lives (the form `plan.md` names, copied in with its run command).
- `skills/check-issue/SKILL.md`: an inline paragraph in `## check.review` (D12). It states there is no A review and B judges `## Gap decisions` against the brief and design, never the plan or tests. B accepts a recorded run unless it does not prove the criterion, flags unrelated crammed steps, and audits added-file reasons. Inline qualifiers were added at :10, :37, :39, :67, :75, :79 and the footer (D13). The ledger deletion goes in the :53 deletion sentence (D5). The fixed-bug form is in the :85 repair rule (D4). "Accepted recorded run" goes in the blocking-test rule (Implementation notes).
- `skills/chart-issues/assets/standing-design.md`: a new "Proof order:" line holding the order, the planner's permanence decision and the fixed-bug default. The cheapest-test and smallest-test lines now apply within a proof form. The ledger deletion was added. The bug fix red-before/green-after run is kept as the record.
- `skills/chart-issues/assets/shapes.md:289, :427`: proof forms are taken in standing-design's proof-order line.
- `docs/guide/09-lifecycle.md`: planning describes the shared proof order, the inline test step and subagents as before. The Inline implement bullet and the check.repair bug reproduction were updated.
- `docs/reference/files.md:54`: the plan.md description now covers both modes.

`Test-Change` sentences were left unchanged (owned by added-test-gate). No test file was added or changed.

## Proof

| Criterion | Evidence | Commit | Result |
|---|---|---|---|
| C1–C5 | Reviewing seat's reading of the changed sections (model-choice form; plan.md Verification). Not run by A. | 76ccdde7 | for B |
| C6 | `akrogon run-check --name docs-links -- bun test --timeout=120000 tests/docs-links.test.ts tests/chart-shapes.test.ts tests/run-units.test.ts tests/lessons.test.ts tests/hold-retired.test.ts` | 76ccdde7 | `check docs-links: 0 .../implementation/check-docs-links-1796485200775-4149614.log`, 61 pass |
| C6 (of record) | `akrogon verify` (format, typecheck, test) | 76ccdde7 | `verify leaf 76ccdde7…: green`. Logs: `check-format-1796485213246-133968.log`, `check-typecheck-1796485216161-133968.log`, `check-test-1796485472028-133968.log` |

An earlier targeted run of the same files used Bun's default 5 s timeout instead of the configured `--timeout=120000`. Two run-units process tests timed out there (`check docs-links: 1 .../check-docs-links-1796485165976-4090950.log`). That was the wrong runner semantics, not a product red, and the rerun with the configured timeout is the run above.

Wall time: `akrogon verify` 16:40:09–16:44:32 (about 4.5 min, including waits for two other leaves' test runs).

The planning-time C6 deliberate break is recorded in plan.md (`check-docs-links-break-…3133377.log`).

## Known limitations

- C1–C5 are proven only by B's reading. Whether future seats follow the text is observed by leaf test-brake-e2e.
- added-test-gate edits sentences next to these in the same four skill files, and the leaf that lands second resolves the text conflict at rebase.
- The #187 rule that an added test file needs a cited reason is not stated here (D6, owned by added-test-gate). check-issue:53's "A new test needs no cited source" is unchanged.

## Unverified criteria

C1–C5 are left for the reviewing seat's reading.

## check.fix round 1 (2026-12-05)

Input: review-B.md check.repair entry, `Handed to A` F1. Prior reviewed base 12846688beea and head 76ccdde763c5. The refresh found the branch up to date, so base and head did not move before the repair. Handed-off base is 12846688beea8cc1dde62c49db3abe0bfd7a4693 and handed-off head is 3b0a3bb605d8ca322a2ec5e4ba3f238994d820f2.

- F1 repaired in 3b0a3bb6, `skills/check-issue/SKILL.md:55`. The bug-Fix branch of the missing-test rule now blocks only when a realistic Fix has "no test and no accepted recorded run (its red-before and green-after run, kept as the record under the fixed-bug form of standing-design's proof-order line) that proves it". The run must still prove the fix. Function checks and the mocking rule are unchanged. The grep for other "has no test" blocking clauses in `skills/` found only this one and the criterion clause already repaired at implement.
- Proof: `akrogon run-check --name docs-links-fix -- bun test --timeout=120000 tests/docs-links.test.ts tests/lessons.test.ts tests/hold-retired.test.ts` on 3b0a3bb6 passed: `check docs-links-fix: 0 .../implementation/check-docs-links-fix-1796485745372-1454761.log`. `akrogon verify` on 3b0a3bb6 is green (16:49:05–16:52:47, about 3.7 min), with test log `check-test-1796485967139-1458605.log`. C1–C5 remain proven by B's reading.
