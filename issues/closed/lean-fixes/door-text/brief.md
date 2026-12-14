# Brief: door-text

## What

Two changes to the chart-issues door's text:

- The reset of A after the signposts round is removed in every mode. The clean-start leaf added it in this chart: its whole change is `git diff 8a4a2ebd 3fc72b6b` (8 files: skills/chart-issues/SKILL.md, assets/handover.md, assets/autopilot.md, assets/shapes.md, docs/guide/05-signposts.md, docs/guide/08-hand-off.md, tests/AREA.md, and the new tests/e2e/clean-start.e2e.ts). That change is undone in the current text, keeping what other leaves have written into the same paragraphs since. Everything the range added served only that reset and goes with it: the same-chart handover entry, the superseded-consume rule, fresh A's Taken and Needs read, the INTAKE.md copy of the signposts reply and the short account before the reset. A handover again happens only on a chart switch, as the text read before that range.
- The handoff presence check runs from the akrogon root two levels above `<skill-folder>`, the real path of the chart-issues skill folder as the exchange paragraph of assets/questions.md defines it, in place of the `akrogon` executable on PATH. The command and its output are unchanged.

## Why

On bench pair p1 the post-signposts reset cost $0.81 to $1.21 per chart against $0.14 to $0.25 of cache reads it removed, and the fresh session re-read what the first had read (forks/optimize.md, slots/merged/opt-1.md). The p1 door spent 4 rows finding which akrogon to run for the presence check.

## Done-criteria

1. No rule, operator guide page or test in the repo resets A after the signposts round or describes that reset; the handover text names the chart switch as its only trigger and reads as it did at 8a4a2ebd, apart from what other leaves changed since. Proof: the reviewing seat's reading of the diff against the hunks of `git diff 8a4a2ebd 3fc72b6b`, each hunk reversed or named in the report with why it no longer applies; the repo's test check.
2. assets/handoff.md's presence-check sentence names the root as two levels above the real path of the chart-issues skill folder, with the same command. Proof: the reviewing seat's reading; the linked charting proof shows the real-path root works from the installed link and the logical path does not.
