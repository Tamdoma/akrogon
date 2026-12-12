# Case: wave-split tests unreachable before the sibling unit lands

Date: 2026-12-05. Leaf: tally-sub/cfg-typed-values-refs-fmt.

## What happened

The plan split the leaf into values (wave 1) and get+fmt (wave 2). The leaf's tests are CLI-level, and `values.test.ts` proves through `cfg get` — the only command path that reaches `parseValue`. But the `get.ts` rewrite belonged to the get unit in wave 2. The wave-1 values worker, with a correct and complete scanner, returned a mismatch: its acceptance criterion "values.test.ts passes fully" was unreachable in its worktree no matter how correct its code — 12 of 16 tests fail through the not-yet-rewritten raw `get`. The fmt worker hit the same shape: the round-trip test's get-value half depends on the sibling get unit in the same wave.

The lane recovered cleanly: both units landed together, the post-merge runs were green (18/18 after the get pick, fmt 10/10 after the fmt pick), and final criterion proofs passed. The cost was one worker turn per affected unit spent diagnosing a structural unreachability instead of implementing, plus A's validation of mismatch reports that the decomposition itself caused.

## Evidence

- Worker mismatch reports in the leaf pass (t58w wave 1, t593 wave 2), kept logs under the leaf's `implementation/check-getevidence-*.log` and `check-fmt-tests-*.log`.
- Post-merge green: `check-lane-after-u2`, `check-lane-after-u3`, `check-proof-criteria-*` in the same folder.

## Abstract learning

When tests prove through a product surface (CLI command, HTTP route) that is itself leaf work, a wave split can make a unit's acceptance tests unreachable until a sibling unit lands. At wave grouping, trace which surface each unit's tests execute through and which unit owns that surface: if the surface belongs to a later or sibling unit, either merge the units into one wave entry or write the wave's acceptance at the level the unit can actually reach (direct probe of the unit's interface) and keep the CLI-level proof as A's post-merge criterion proof, naming that split in the sub-brief so the worker does not burn a turn rediscovering it.

Applied 2026-12-12 by skills/implement-issue/SKILL.md:51: A alone writes and commits and implements the plan itself in listed order, so no wave split makes a unit's acceptance tests unreachable before a sibling unit lands; read-only helpers write no files.
