# Brief: report-owner-check

## What

`akrogon status --reports` prints one line per open GitHub report mirrored in `issues/seeds/`, naming its owner, read from local files only, with the same repo scope as `--charts`: inside a registered repo that repo, outside one every registered repo (C):
- leaf: an open or parked leaf in any registered repo carries the report in `sources`;
- chart: a chart with no end marker in any registered repo lists the report in INTAKE.md `## Provenance`, printed with the chart's age (CHART.md modification time, as `chartRow` computes it) (B);
- none: neither, naming every ended chart and every closed leaf that list the report, or nothing when none do.
A leaf beats a chart; two open charts both print.

`akrogon close <id> --by <text>` posts `<text>` as the whole comment, closes and prints `closed <id> with <text>` (C); a leaf's land keeps `delivered by <slug>`. Every close, and every close attempt that finds the report already closed, removes the current repo's seed whose `Source:` line names that report; no seed is a normal case.

The chart-issues skill uses the printout and drops the text it replaces:
- Import skips only reports the printout shows owned by a leaf or a chart; before importing a no-owner report the door reads the named charts' Pending steps and wait lines.
- Reports a chart decides not to fix, finds already fixed, or finds duplicate close with the reason as the comment at that chart's handoff review in every mode: A closes them under autopilot and lists each, with its reason, under CHART.md `## Autopilot` `- closed:` and in the pass-end line (B,C). The needs sheet has no close rows.
- After appending a chart's end marker (`Handed off` at handoff, `Closed` or `Held` on the direct route) the door runs `akrogon status --reports` and writes the lines naming this chart as `- ` items into a CHART.md `## Left open` section placed above the marker, or `- none` when no line names it, so a missing section means the check did not run (B,C); an answer about whether work is handed off quotes the printout.
- Deleted: "or any chart intake" and closed leaves in the import skip; the open-time close-offer paragraph; the second copy of the withheld rule; the GitHub-identity comparison sentence after the INTAKE shape; "close offer" in shapes.md `## Autopilot` `- recorded only:`; the intake-outcome conflict narrowed to an open or parked leaf or another open chart (C); the "delivered by" wording of `akrogon close` in docs/reference/commands.md (B,C); "including handed-off charts"; "A handed-off chart remains part of duplicate detection"; open-time close offers in autopilot's recorded-only line; the "delivered by " prefix in `akrogon close`. The legacy-path rules in the same passages stay: "legacy source paths already imported" in the import paragraph and the legacy-path comparison after the INTAKE shape (B).
No code or skill text deletes a GitHub issue.

## Why

A report listed by any chart was skipped forever, even after the chart ended without fixing it: 19 open framework reports (#650 #677 #682 #723 #787 #789 #791 #795 #809 #810 #811 #848 #852 #855 #856 #858 #893 #896 #936) have no leaf and no door picks them up, and the door said "all handed off" from memory. Owners derived from files that still act on a report remove that stock, agents close what is resolved, and the door reads a printout instead of recalling (forks/signposts.md, forks/report-owner.md, slots/human-loop-final-shape.md).

## Done-criteria

1. In a fixture repo with a second registered repo, `akrogon status --reports` prints the owner each report must have: open leaf, parked leaf, leaf in the other repo, open chart with its age from CHART.md's modification time, open chart in the other repo, only ended charts and closed leaves (none, naming each), never listed (none, nothing named); a leaf beats a chart; two open charts both print. A `- GitHub:` line with trailing text in `## Provenance` counts, one inside a `## Source` body does not, and an INTAKE.md without provenance lines holds no report. Proven by the leaf's own test, one deliberate break turning it red.
2. `akrogon close <id> --by "<text>"` posts exactly `<text>`; a leaf's land posts `delivered by <slug>`; after a close, or a close that finds the report already closed, the seed naming that report is gone and other seeds stay; a close with no matching seed succeeds; `akrogon close` prints `closed <id> with <text>`. Proven by the leaf's own tests against the stubbed `gh`, one deliberate break turning red.
3. `skills/chart-issues/SKILL.md`, `assets/shapes.md` and `assets/autopilot.md` state the rules and deletions in What. Shown by the diff and read by the reviewing seat.
4. The repo's `checks` (format, test, typecheck) pass.
