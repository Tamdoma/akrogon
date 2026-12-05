# Brief: added-test-gate

## What

Make an added test file need a cited reason, as a changed or deleted one already does: the phase move refuses a commit range that adds a test file without a `Test-Change` trailer naming it. The rule covers test files by name and not fixtures, goldens or snapshots, and a trailer may cite an approved cut-ledger glob only to excuse deletions listed in that ledger. The same leaf rewrites the trailer sentences in `skills/plan-issue/SKILL.md` (`## plan.synthesis`, where the planning seat that adds test files is told the rule), `skills/check-issue/SKILL.md` ("A new test needs no cited source"), `skills/implement-issue/SKILL.md` (the trailer rule) and `skills/implement-issue/brief-template.md` (the trailer line), so the instructions and the checker change together.

## Why

The operator made stopping test stacking a core part of akrogon (Tamdoma/akrogon#187): in 30 days the framework added 206 test files and deleted 11. Today the trailer gate in `src/phase.ts` checks only modified, deleted and type-changed paths, so a test file added at planning needs no reason, and `tests/phase.test.ts` asserts that additions move without a trailer; files added after planning are already caught by the frozen-test guard.

## Done-criteria

1. A phase move whose range adds a test file with no `Test-Change` trailer naming that path is refused with a message naming the path; the same move with the trailer passes. This is the deterministic part of #187's `Done when:` ("its deterministic part checking that an added test file without a `Test-Change` reason is refused").
2. The new rule covers added files that match the test-file name rule only; adding a fixture, golden or snapshot file does not need a trailer under it, and the existing gates (a changed or deleted test, fixture, golden or snapshot file needs a trailer; a file added after planning trips the frozen-test guard) are unchanged.
3. A `Test-Change` line citing a cut-ledger glob excuses the deletion of each test file the ledger lists, only when the ledger file exists at the cited path at `AKROGON_BASE` and the leaf's range does not add or change it; it excuses no addition or edit, and a missing, added or changed ledger refuses the move.
4. The plan-issue, check-issue, implement-issue and brief-template trailer sentences state the same rule the checker enforces. Proof: the reviewing seat reads them against `src/phase.ts` and records its reading in review-B.md.
