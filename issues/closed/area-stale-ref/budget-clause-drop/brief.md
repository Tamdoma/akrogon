# Brief: budget-clause-drop

## What

In `tests/AREA.md` `## Key files`, delete the clause that describes `tests/budget.test.ts` from the bullet that starts "`tests/run-permit.test.ts` checks runs start at once". The clause starts at "; `tests/budget.test.ts` proves the session-budget reservation" and runs to the end of that bullet ("... refusal ordering and nested non-inheritance."). End the remaining `tests/run-units.test.ts` sentence with a period. The rest of the bullet and every other line stay as they are. No other file changes.

## Why

Commit 387d6d6f (2026-11-23) deleted `tests/budget.test.ts` together with the session-budget machinery it tested, but `tests/AREA.md` still describes it, so a reader following the guide looks for a test that does not exist (Tamdoma/akrogon#169). The report's second half, a check that reports non-link path mentions, is declined under the session's signpost 3a (issues/chart/lean-proofs/forks/consolidation.md P1); this leaf delivers only the line fix.

## Done-criteria

1. The `tests/AREA.md` Key files bullet that starts with run-permit no longer attributes session-budget reservation coverage to a deleted test, and its run-permit and run-units descriptions stay intact apart from the closing period. (A,D) Proof: a recorded run through `akrogon run-check` of `sh -c 'grep -nE "tests/budget\.test\.ts|session-budget" tests/AREA.md; test "$?" -eq 1'`, red on the base and green on the leaf head (only a completed search with no match passes; a missing or unreadable file fails) (A,D), plus `git diff --numstat "$AKROGON_BASE"` showing `1 1` for tests/AREA.md and the word diff's only changed spans quoted in the report: one removed span from "records; `tests/budget.test.ts` proves" to "nested non-inheritance." and one added "records." (A,B)
