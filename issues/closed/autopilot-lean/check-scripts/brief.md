# Brief: check-scripts

## What

The door's mechanical open checks run as one script: the config read, the pull time, `akrogon pull`, `akrogon flaky`, `akrogon status`, the waiting-step due checks and the seed decision-heading scan. The door keeps every judgment: which due steps are due, imports, seed matching and the account checks on a decision section. Handoff checks stay as today.

## Why

These steps take several door calls at every open, each re-reading A's whole context (slots/merged/map.md L6).

## Done-criteria

1. The open check runs its steps in the order SKILL.md `## Open` sets, capturing the pull time immediately before `akrogon pull`, and prints every step's command, output and exit code; a failed step is reported and later steps still run, as SKILL.md states (a failed refresh blocks only drains that rely on it); in an unregistered repo the registered-only steps are skipped and named. Proof: the leaf's own tests on fixture repos, one with a failing pull, one unregistered.
2. For each `Due check:` line in every chart's `## Waiting steps` (and legacy `## Pending steps`) of the registered repo, the script runs the backticked command, bounded by a timeout, and prints the step, the command's output and exit code, and a line with no backticked command as unrunnable; it never decides due or not due. Proof: the leaf's own tests with fixture charts.
3. The seed scan lists each mirrored seed holding a heading line in the full form `## Operator decision (<name>, <YYYY-MM-DD>)` outside fenced code blocks, and each decision-like heading that does not match, as candidates; the GitHub account checks and the decision stay with the door. Proof: the leaf's own tests, including a heading inside a fence.
4. SKILL.md `## Open` tells the door to run the script once at every open in every mode and to judge its output. Proof: the reviewing seat's reading.
5. A run of the script by its real caller contract at the registered root of this repo prints every step with its result. Proof: one free run recorded in the leaf report.
