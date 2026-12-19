# Chart check

The one check both the chart door and the `revisit-issues` skill run on a chart. It reads and judges only: no consultants, no fork question, no new research. It never writes a chart record itself; charting records what it finds on `continue` (the `chart-issues` skill's `## Take`).

## Fetch, then read

Fetch every repository the chart's work lands in first, and read at the fetched default-branch head, never at a stale local copy. Read:

- the chart's CHART.md without its old Mode record lines, its INTAKE.md, its fork files, and the records its Destination or intake points to (a pointed-to record that is missing is named as not checked). Consultant returns are not read.
- of every other open chart in the repo: Destination and Forks taken.
- of every chart in the repo, open, ended and older ones included, whatever the landed-code skip below decides: `## Waiting steps`, the older `## Pending steps` and `## Done steps`, and the pending signposts needs rows. A needs row is unresolved when its latest dated status is `pending` or `late`. Pending rows are read once, from the signposts original: a chart's `forks/signposts.md` copy names the chart that holds the original, and the original is the file that copy names whose own header says it is the original and that holds the row (an original in another registered repo is read for that row only). When that original is missing, pruned or mismatched, the copy's unresolved rows are unverified and the gap is named; they are never read as "no needs" or as supplied, and a stale copy never prints a row the original already settled.
- of charts that ended since the starting point: Destination and what they handed off.
- unfinished handed-off work: open, failed and parked leaves and owed steps (`akrogon status`).
- work landed on the fetched default branch since the starting point that touches what the chart's goal and decisions name, and new callers of it.
- a repository a wait or a handoff of this chart names, for that point only (fetch it and read the named thing there).

Other charts are compared by goal, never by name or file list. Every wait, blocker and open-fork line is checked at its source before it is repeated: a line that says the chart waits is a claim to verify in the named repo or record, not a fact to copy.

## Starting point and the skip

The starting point is the `Checked: <time> <repo>@<sha>` line in CHART.md under `Route:`, one `<repo>@<sha>` per repository the chart's work lands in; the sha is the remote head fetched when the map or the last complete check began. Charting writes it after the opening map and after each complete check; an incomplete check does not move it. Without a `Route:` line yet, the `Checked:` line stands last under `## Destination`. A chart without the line starts from its newest dated answer in a fork file when it has a map, else from its oldest intake source; never from file time or a Mode record line, and a message that only switches the mode or hands the chart over never counts as a dated answer.

When nothing outside `issues/` landed since that sha on the fetched default branch, skip only the landed-code read and say so in one line. Everything else is still read. This skip never applies to a chart with no `Checked:` line.

When a wait ends, the `- wait:` line under the chart's `## Autopilot` is replaced by what ended it, on the next write to that chart. When a close waits for the operator, the proof for each wanted outcome is kept with that `- wait:` line, so a later check that skips the landed-code read still has the proof.

## Verdicts

One answer, in plain words: still good, good but a decision broke, not needed any more, never started. Anything that could not be checked is named as not checked.

- **Not needed any more** takes proof for every wanted outcome, open fork, owed step and unresolved needs row: true in the code on the fetched default branch with what delivered it, or gone, or for an owed step one of the four grounds in the chart-issues shapes (done, moot, superseded, withdrawn), or for a needs row supplied or gone at its signposts original. Age, a title or a commit alone proves nothing. Doubt means still good. The owed-step and needs-row reads above feed this verdict only: chart-issues prints nothing new on entry beyond its existing check report, and a pending row is still never re-asked during charting. A chart without a map takes its wanted outcomes from its intake and the records that points to, and this verdict is judged before "never started".
- **Never started**: a chart with no map whose wanted outcomes are not proven done. Its next step is its map.
- **Good but a decision broke**: a taken decision cannot be built or proven as written, or clashes with another taken decision. Only this reopens the decision. Real harm from a decision that can still be built as written is not a break: it is a finding, recorded under that fork's `## Findings` with no new fork; on an operator's answer it is shown once as keep or change and silence keeps it, and the agent weighs its own pick again when charting goes on. The chart-issues skill's `## Take` holds the full broken-decision rule.
- **Still good**: everything else, including a chart whose wait simply ended (that is reported as changed, with the new fact named).

Another open chart or leaf that covers the same goal is overlap, not done: the chart may be proposed for closing naming that owner, and that the owner is not finished. Overlap never proves a wanted outcome.

A `Held` chart counts as unfinished.
