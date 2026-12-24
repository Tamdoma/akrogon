# Brief: revisit-skill

## What

A new operator-invoked skill, `revisit-issues`, for coming back to a chart after time away. It reports in plain words on the chart this tab works on: what it is, what is done, what changed, what is left and one next step, then prints the fork that waits on the operator in full. One yes closes a chart that is no longer needed. `continue` hands over to charting in the same conversation.

The check behind it is one shared file, `skills/chart-check.md`. Charting (`chart-issues`) runs the same check when it picks up an old chart.

Skill text only: no change to the `akrogon` command, no script, no test file.

## Why

A chart left for a few days can be finished by other work, blocked by a wait that already ended, or hold a decision that no longer fits. Nothing checks that today. On 2026-12-17 the framework repo had 13 charts listed as charting, 12 of them 10 to 11 days old, and one chart's outdated wait line misled the agent reading it.

## Done-criteria

Scenarios 1 to 3 read real charts in a disposable registered copy of /home/ivan/Work/infra/tamdoma/framework at commit 09af4f928940bd6f870c4602ec39e1786eed98ba. Scenarios 4 to 6 use a small disposable registered repo. Each is a scenario run by a headless session that follows the leaf's skill text. Slot B reads the output and records its judgment and reason in its review. No run is judged by matching words.

1. `revisit-issues emdash-start-flakes` proposes closing that chart. It shows from the code that the named tests are gone and the flake cause was fixed, says what stays unproven, and changes no file.
2. `revisit-issues lean-walk-control` does not propose closing. It says the wait for the operator's word on the akrogon change is over, names the walk driver that landed since and what it means for the chart's planned walk, and changes no file.
3. `revisit-issues lean-removals` says the chart was never really started and needs its map, does not propose closing, and changes no file.
4. Without a name, the skill reports on the chart whose newest work span belongs to this tab, also when an older open chart carries the same address. When that newest chart has ended, it says whether the handed-off work shipped and names the repo's other open charts. When no chart matches, it lists the open charts and asks which one, with no verdicts.
5. After a report that proposes closing, the reply `yes` leaves that chart with one `Closed <date>` line, a `## Left open` section above it and its usage record, shown as closed by `akrogon status --charts`. The outdated lines the report named are corrected and settled waiting steps stand under `## Done steps`. Every other chart and leaf is unchanged. A reply that neither accepts nor continues leaves every file unchanged.
6. On a Semi-autopilot chart where landed work made an operator's decision impossible to build as written, the report names the decision and what goes wrong. The printed words, `continue semi-autopilot`, then leave the old answer in place, add an open fork that names it and print that fork in full for the operator with question, research, options and reply key. The agent does not answer it. The chart's `Checked:` line names the commit the check started from. A second entry with nothing new landed skips the landed-code read and says so in one line.
7. Every report is in the style the skill names as `elid`: short, simple words, enough background to decide. A report on an unfinished chart has the five parts in order. Slot B judges this on the outputs of 1 to 6.
8. Installed, `revisit-issues` is available in every agent's skill folder like the other skills, and both skills open the same shared check through their own folder.
