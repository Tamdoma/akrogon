# Brief: fix-readback

## What

In the leaf-review fix step of the chart-issues door (skills/chart-issues/assets/handoff.md, the sentence starting "A fixes every finding the task shows right"), before A records a finding as fixed in `slots/merged/leaf-review-<n>.md`, it reads from disk every passage the fix targeted, in every leaf file of the task that states the same rule, also a target where the edit showed no change, and confirms the intended text is there and those passages agree. The rest of that sentence stays: fixes in the same files, the reruns of A's audit, collision, preflight and presence checks on the changed files, and nothing sent back to the consultants. docs/guide/08-hand-off.md, which describes the same step, says the same.

## Why

Bench runs-r2 p9: the lean door's fix script replaced text starting "For" where the file said "for", matched nothing, and the door marked the finding fixed without reading the file back, so the handed-off brief and design contradicted each other and the blind review counted it (issues/chart/autopilot-lean/slots/merged/quality-2.md). The base door ran the same unchecked edit pattern and was saved only by matching case.

## Done-criteria

1. assets/handoff.md's fix sentence requires, before a finding is recorded fixed, a read from disk of every targeted passage in every leaf file stating the same rule (a no-change target included), confirming the intended text and agreement; the sentence's existing clauses stay; nothing else in the file changes. Proof: the reviewing seat's reading; the repo's test check.
2. docs/guide/08-hand-off.md's description of the fix step names the read-back. Proof: the reviewing seat's reading; the repo's test check.
