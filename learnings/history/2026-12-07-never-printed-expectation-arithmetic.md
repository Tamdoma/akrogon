# Case: hand-computed fixture arithmetic never validated because the lines never print on base

Date: 2026-12-07. Leaf: pair-repair/pair-repair-switch.

## What happened

The planner wrote the scoreboard fixture's expected trips lines by hand: a header total of 5 trips beside per-leaf entries summing to 7, and the repeat-merge leaf's two entries inverted against the merged-leaf units (first merge 1 trip with no rows into check.fix in its unit, second merge 0 with two such rows). No counting rule consistent with the brief ("each move into check.fix counts") can produce those numbers. The planning red run validated only that the lines were absent on base — since they never print there, the arithmetic itself was never checked against any implementation. Implement A could only produce the brief-literal output (total 8, entries 0 then 2), proved the fixture internally inconsistent, and corrected the expectation under the wrong-expectation exception with a Test-Change trailer. A second planning gap in the same leaf: one existing test drive (tests/timing.test.ts) still used the pre-rule call shape the planner's correction list fixed everywhere else, found only by the full suite.

## Evidence

- The red run log `implementation/check-criteria-red-*.log` in the pair-repair-switch leaf folder shows the new lines absent on base, never their arithmetic.
- The implement-end diff of the first scoreboard run: entries sum to 7 vs header 5; twice entries inverted. Corrected in commit `7a1fea80` (the Test-Change trailer cites brief criterion 4).

## Abstract learning

A hand-computed expectation that never prints on base is unvalidated arithmetic: the red run proves absence, not correctness. When planning writes exact expected output lines (totals beside per-row entries, per-unit attributions), derive each line forward from the rule over the fixture rows before freezing — check that sums of parts equal stated totals and that each entry can be produced from its own unit's rows. The same discipline covers existing-call-shape corrections: grep the whole suite for every instance of the shape the new rule forbids, since the red run only exercises the files the planner remembered.
