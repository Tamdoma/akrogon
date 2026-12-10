# Design: short-review-rules

## Binding decisions

- D1. Move, do not rewrite. The rules stay as the operator approved them. (Operator: "I'm also always for cutting bloat in the prose and code if it will bring demonstrably better results.")
- D2. The Fix bar stays. Versions with a wider bar caught up to 1.7 more real problems and doubled the small complaints or more, and the operator ruled out more false alarms.
- D3. One reviewer. Two live reviewers caught 9 of 13 on the ten older builds, against 9.8 for one reader of the short rules.

## Owned

`skills/check-issue/SKILL.md`, `skills/check-issue/repair.md`, the message in `src/akrogon.ts`, `tests/hold-retired.test.ts` and `tests/lessons.test.ts` (the path only).

## Not in scope

The Fix bar, the phase routing, the second slot, any other skill's rules.
