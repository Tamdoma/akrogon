---
name: revisit-issues
description: Come back to a chart after time away. Reports on the chart this tab works on in plain words, prints the fork waiting on the operator in full, and acts only on the operator's reply. Operator-invoked only.
---

Re-read this file and the shared check after compaction; a file already read in this thread and not edited since is not read again.

# Revisit issues

Needs the installed `akrogon` command. Runs only when the operator starts it, with or without a chart name. Every path below is under the registered repo root from `akrogon config`, never a worktree copy. `repo: none`: report the checkout as unregistered and stop.

All output is in `elid` style: simple words, short, the same structure each time, and enough background to decide well. This report is already written that way; where the `elid` alias is missing, the style still holds.

Ground in docs first. Challenge fuzzy terms. Verify with a concrete scenario. Check the live surface.

## Which chart

In this order:

1. A chart named with the command: `revisit-issues <chart>`.
2. Else the chart this conversation works on, when the conversation names one.
3. Else the chart in this registered repo whose latest A seat in `issues/chart/<chart>/seats.yaml` is this terminal (`$HC_TERMINAL_ID`), newest `spans[].from` first (`opened` when a record has no spans). Ended charts count here too.

A `Held` chart counts as unfinished and is listed as held.

No match: list the repo's open charts by name with their goals, no verdicts, and ask which one. The reply only picks what to read; the write, if any, waits for the report on that chart.

## Who holds it

Only a chart whose newest A seat is this terminal, or that this conversation is working on, may be written to. When the newest A seat is another terminal:

- that terminal's recorded conversation is live (the chart-issues skill's transcript lookup for its address answers a path): report, name that tab, and offer no write;
- the lookup fails or answers `-`: nobody can say who holds the chart: report, say so, and offer no write.

For a chart whose newest A seat is this terminal, a failed lookup changes nothing.

## The check and the report

Run the shared check in [chart-check.md](chart-check.md) on the picked chart. It fetches first and reads the chart, the other open charts, ended charts and unfinished handed-off work, and landed code since the starting point. Before the operator replies this skill changes no chart, leaf, worktree or GitHub record.

An unfinished chart's report has five parts in this order, short and with no commit list:

1. What this is: the first line names the chart and its goal.
2. What is done.
3. What changed and what it means, judging every wait, blocker and open-fork line at its source. When the check skips the landed-code read, this part says so in one line.
4. What is left, naming anything that could not be checked.
5. One next step, with the exact words to reply.

When the current fork waits on the operator's answer, that fork follows the report in full, in the round shape the chart-issues skill's round file defines, drawing included, with what landed worked in. Settled choices are marked and the option numbers kept. If what landed makes the question wrong, or it is not researched yet, the report says so and charting prepares it on `continue`. This skill never researches a round.

An ended chart gets a shorter report: whether its handed-off work shipped, is running, failed or still owes a step (from `akrogon status` and the leaves' records), then every other open chart of the repo named in one line, with no judgment on those charts, or that nothing is left. The five parts belong to unfinished charts only.

## The reply

The report makes one proposal and prints the exact words to answer it. Right before any write, read the chart's records, its holder and the remote head again; if something that mattered changed, show the new facts instead of writing.

- `yes` to a close proposal: close the chart by the end-marker steps of the chart-issues skill's handoff file, with no door-open run, signposts round or consultants. CHART.md holds one `Closed <date>` line, a `## Left open` section above it (each linked GitHub report stays open and is named there), and its usage record from the chart-issues skill's usage script run at the close. A chart with no `seats.yaml` names its usage as unmeasured; nothing is invented. A span left open from earlier work ends at the chart's last dated entry; no open span, nothing to end. The outdated lines the report named are corrected, and settled waiting steps move to `## Done steps` with their ground. No folder is deleted, and a direct attempt still running ends by its own route, not this one. Every other chart and leaf is unchanged.
- `continue`: charting (the chart-issues skill) takes over in this conversation. Its check for this entry is the revisit check just run, plus only the re-read above. First it records the corrected lines, any broken decision and the `Checked:` line naming the commit the check started from, then it goes on from the next step. What the chart-issues skill's `## Open` asks of a new conversation still happens (the door-open run, the seat entry, a fresh span), except its signposts stay and are not asked again. A broken decision gets its own open fork naming the old decision, what landed and what goes wrong; the old `## Taken` stays, the new answer is a dated correction under it, and the new fork's `## Taken` links there. A fork that replaces an operator's answer is asked of the operator in every mode and printed as a full round; the agent never answers it.
- An answer to the printed fork is `continue` with that answer, recorded verbatim.
- Anything else: nothing is written.

Mode words: when this conversation differs from the chart's recorded one, plain `continue` or a bare answer to the fork goes on under No autopilot with this chart only, and the recorded mode comes back only with the printed words such as `continue semi-autopilot`; the report says both in one line. When the conversation is the recorded one, the printed words name the recorded mode (`continue semi-autopilot`, or plain `continue` under No autopilot).

## Printed footer

End every pass with this, printed, not saved:

```text
Last operation: <chart reported and, on a reply, what it wrote or that nothing changed>
Next: none, awaiting the operator reply printed in the report
```
