# Brief: test-brake-e2e

## What

Add one small end-to-end case to akrogon's paid e2e tier that runs a sample leaf through the lifecycle and shows the planner reusing an existing test (a recorded run or a step in a kept end-to-end test) instead of adding a needless new test file, under the proof order leaf test-step writes and the gate leaf added-test-gate builds. Blocked by test-step (it consumes the new plan-issue text) and added-test-gate (its run must pass the added-file gate).

## Why

The operator required the brake itself to be tested end to end at small scale (Tamdoma/akrogon#187 `Done when:`, verbatim: "the brake itself is tested end to end, small scale: one small end-to-end test runs a sample leaf through the lifecycle and shows the planner reusing an existing test (a record or a step in a kept end-to-end test) instead of adding a needless new test file, with its deterministic part checking that an added test file without a `Test-Change` reason is refused"). The deterministic part is added-test-gate's criterion 1; this leaf owns the run.

## Done-criteria

Repair scope and final proof: criterion 1 is a paid live run. A failure caused by this leaf's case or fixture is repaired in-branch; a failure in tier machinery, the planning text or the gate is recorded and not repaired here. The final proof reruns criterion 1 at the final commit when the case, its fixture or `tests/e2e/tier.ts` changed after its last green run.

1. Covers #187's `Done when:` end-to-end clause: a sample leaf in an `implement: inline` repo, whose kept end-to-end test already catches one criterion's failure, runs plan.synthesis and implement on a real slot A seat under the landed planning text, and its range adds no new test file. Whether the planner chose well (a recorded run, the unchanged kept test or a justified step) is a model choice: the case keeps plan.md, the diff and the run logs at a path named in the report, and the reviewing seat reads them and records its reading in review-B.md (standing-design model-choice form).
