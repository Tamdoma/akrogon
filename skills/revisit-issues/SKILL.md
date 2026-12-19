---
name: revisit-issues
description: Come back to a chart after time away. Reports on the chart this tab works on in plain words, prints every unanswered fork of that chart (researched ones in full) and every live operator-owned owed step and pending needs row in the repo in full, grouped by chart — ended charts too — and acts only on the operator's reply. Operator-invoked only.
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

A `Held` chart counts as unfinished and is listed as held. Ended means the last marker in CHART.md is `Handed off` or `Closed`: a handed-off chart is ended however much handed-off work still ships or is owed, and only an unfinished chart takes the five-part report.

No match: print the repo-wide owed list in full first (below), then ask which chart to read, naming every chart that can be picked by name with its goal and no verdicts (open charts first; ended charts named too when no chart is open), and print the exact reply words: the chart's name. When no chart is open the prompt still shows that choice; never end a no-pick report with only "none" and the footer. The reply only picks what to read; the write, if any, waits for the report on that chart.

## Who holds it

The holder is judged per file written (an original and each open copy are separate files), right before the write:

- A chart whose newest A seat is this terminal, or that this conversation is working on, may be written to. For such a chart a failed transcript lookup changes nothing.
- When the newest A seat is another terminal whose recorded conversation is live (the chart-issues skill's transcript lookup for its address answers a path): no write to that chart's files; the report names that tab.
- One exception, for a chart whose last marker is `Handed off` or `Closed`: when `hc` answers for this terminal (`hc get $HC_TERMINAL_ID` answers) and `hc get` on the chart's newest A seat address reports `not_found`, the holder is gone, and this skill may in that chart only append dated lines, retire settled bullets, write `- none` into an emptied field, and create a missing `## Done steps` heading — nothing else (no section rewrite, no outdated-line corrections, no marker change). The report says the holder is gone. Absence is judged in this caller's `hc` server only.
- Outside that exception, a chart another terminal holds, a lookup that fails without the exception's evidence, an address that now shows a live terminal, or `hc` not answering for this terminal blocks the write to that chart's files: the report names the blocked record and where the reply must go (the named live tab, or the chart's holding tab).

## The check and the report

Run the shared check in [chart-check.md](chart-check.md) on the picked chart. It fetches first and reads the chart, the other open charts, ended charts and unfinished handed-off work, landed code since the starting point, and — for every chart, ended and older ones included, whatever the landed-code skip decides — its owed steps (`## Waiting steps`, the older `## Pending steps`, `## Done steps`) and its unresolved signposts needs rows from the signposts original. Before the operator replies this skill changes no chart, leaf, worktree or GitHub record.

Every run, with or without a picked chart, prints every unanswered fork of the picked chart (researched ones in full; the rest as below) and every live operator-owned owed step and pending needs row in the repo in full, grouped by chart under that chart's heading, ended charts too. Build the owed list chart by chart, not item by item: for each chart in order, open a heading naming that chart, then write only that chart's items from that chart's records, finishing the whole group before the next chart starts. A needs row belongs to the chart holding its original, wherever its copies sit. Never draft one running list and sort it afterwards, and never one undivided list across charts. One-line summaries are not enough: each full item carries every part of its block, and a compressed summary of an item is not printing it in full. Write each full item by filling its block part by part in the block's own order as you write it, not by drafting the item and adding parts afterwards (fork: plain context, research line, options, drawing when the round has one, how-to-choose when the options trade off, pitfalls avoided, reply words; action step: heading as a question, context with what it blocks and who acts, research line or "not researched" with the gap, the exact action and where any value goes, what happens if skipped, a recommendation, pitfalls avoided, reply words). Every part gets its line: a part the record does not fill states its gap in that line, and a recommendation names the one action the record supports (from its done check, due check and landed facts, or says the record supports none). A part is never dropped because the item looks simple or short. Each item is judged at its source first (owner, route, prerequisites, done check, landed facts) before it is counted or printed.

Number every item once in print order across all charts, including unresearched forks, one-line steps, settled items and the settle offer. Every action item that can stay open (every owed step and needs row) also prints its deferral reply word `later` beside its done or supplied word, so a deferral never needs a word the report did not print. Keep each fork's original question and option codes separate from its report number. Only the current researched fork takes a code reply here: `<item> <code>` (for example `2 1a`); an action item is answered `<item> <word>`. A reply binds to its item by that number only, and a bare `yes` or `continue` never answers a numbered item.

An unfinished chart's report has five parts in this order, short and with no commit list:

1. What this is: the first line names the chart and its goal.
2. What is done.
3. What changed and what it means, judging every wait, blocker and open-fork line at its source. When the check skips the landed-code read, this part says so in one line.
4. What is left, naming anything that could not be checked.
5. One next step, with the exact words to reply.

When the current fork waits on the operator's answer, that fork follows the report in full, in the round shape the chart-issues skill's round file defines, drawing included, with what landed worked in. Settled choices are marked and the option numbers kept. If what landed makes the question wrong, or it is not researched yet, the report says so and charting prepares it on `continue`. This skill never researches a round. Every other unanswered fork of the picked chart follows it: in full in that round shape when a researched round is on file, otherwise as its question and source marked "not researched yet; charting researches it on `continue`", with no invented options or research. Those forks are printed for reading and are answered fork by fork through `continue`, in order. A later fork's number takes no reply in this report: never print `<item> continue` or any other reply words for it. The way on is bare `continue`; charting then takes the forks in order and each is answered there as charting presents it.

A chart whose last marker is `Handed off` or `Closed` is ended (`Held` is unfinished): it gets a shorter report stating that ended state first (with the marker's date), then whether its handed-off work shipped, is running, failed or still owes a step (from `akrogon status` and the leaves' records), then every other open chart of the repo named in one line, with no judgment on those charts, or that nothing is left. Never call a handed-off chart unfinished. The five parts belong to unfinished charts only.

After the picked chart's forks, the repo-wide owed list follows, grouped by chart with the picked chart's group first (with no chart picked, the list prints in full and the selection prompt follows it). Each live operator-owned step and each unresolved needs row (latest dated status `pending` or `late`) prints once, in full, in the action-step block the chart-issues skill's round file defines, from its source record — a needs row from the signposts original, or from a copy marked unverified with the gap named when the original cannot be verified. Whether a copy currently matches the original is judged by comparing the two records, never from the marker: say the copy is stale only when it actually differs. Ending decides only what a write will touch: an ended chart's copy is left unchanged on a reply and is never promised an update, however current or stale it is today. Before printing, verify every item sits under its own chart's heading with no shared list across charts, and that item numbers run unbroken from the first item to the last, one-line entries included; fix any missing heading, shared list or numbering gap before sending. Steps owned by the door or a leaf are not full items: one line each, naming the owner.

Items judged settled, moot or history are listed next, one line each with the ground the check found; history already under `## Done steps` is never offered again. The settled list ends with its own last numbered item, after those one-line items, offering to record the listed items that are not yet recorded as settled. Needs rows are never part of that offer.

## The reply

The report makes one proposal and prints the exact words to answer it, and prints reply words only for items that take a reply. Numbers on later or unresearched forks and one-line entries are for reference only. Right before any write, re-read that item's record, its holder (per file) and the remote head again; if something that mattered changed, show the new facts instead of writing that item. Each numbered reply is bound to its item's source chart and record and applied on its own: an unclear item writes nothing for that item while the others are recorded, and silence approves or closes nothing. No write bypasses `## Who holds it` for its file. Nothing is deployed, granted or run on a report, free text never becomes a new bullet, and no secret value is written to a record.

- `yes` to a close proposal: close the chart by the end-marker steps of the chart-issues skill's handoff file, with no door-open run, signposts round or consultants. CHART.md holds one `Closed <date>` line, a `## Left open` section above it (each linked GitHub report stays open and is named there), and its usage record from the chart-issues skill's usage script run at the close. A chart with no `seats.yaml` names its usage as unmeasured; nothing is invented. A span left open from earlier work ends at the chart's last dated entry; no open span, nothing to end. The outdated lines the report named are corrected, and settled waiting steps move to `## Done steps` with their ground. No folder is deleted, and a direct attempt still running ends by its own route, not this one. Every other chart and leaf is unchanged.
- `continue`: charting (the chart-issues skill) takes over in this conversation, on the picked chart only. Its check for this entry is the revisit check just run, plus only the re-read above. First it records the corrected lines, any broken decision and the `Checked:` line naming the commit the check started from, then it goes on from the next step. What the chart-issues skill's `## Open` asks of a new conversation still happens (the door-open run, the seat entry, a fresh span), except its signposts stay and are not asked again. A broken decision gets its own open fork naming the old decision, what landed and what goes wrong; the old `## Taken` stays, the new answer is a dated correction under it, and the new fork's `## Taken` links there. A fork that replaces an operator's answer is asked of the operator in every mode and printed as a full round; the agent never answers it.
- `<item> <code>` to the current fork item of the picked chart (a code for each question in that fork): `continue` with that answer, recorded verbatim. A code reply to a fork printed for reading writes nothing here; that fork is answered fork by fork through `continue`, in order. A fork or grant answer for another chart is never recorded here: the report names that chart and the exact words to use there.
- `<item> <word>` to an owed step:
  - when the reply satisfies the step's recorded done check (the check is the operator's own statement or decision and the reply gives it) or withdraws the step, only the matched bullet leaves `## Waiting steps` or `## Pending steps` and stands under `## Done steps` as one `- <date> <ground>: ...` line carrying the operator's words as ground (a missing `## Done steps` heading is created; `- none` is written only when a field becomes empty);
  - a deferral (`later`, `not yet`) and a step needing an outside result stay open, with the operator's dated words added as an indented continuation line of that bullet — after its indent the line does not start with `-` or `*`, so no reader counts it as a bullet, and it is removed together with the bullet when the step retires.
- `<item> <word>` to the settle offer: only the listed, still-present `## Waiting steps` and `## Pending steps` bullets move, each rechecked one by one, each to `## Done steps` with the ground the check found. Needs rows are never moved by it.
- `<item> <word>` to a needs row: a row carrying a grant or approval (a live-change permission that charting must record as a grant) is never marked supplied by a reply — it takes the grant route (through `continue` for the picked chart, else the named chart and the exact words to use there). Any other row's reply — including a login, key or file the operator reports obtained — appends one dated status line to the signposts original: `<date> supplied: <the operator's words with any value left out>` when the need is reported obtained (status words are only `pending`, `late` and `supplied`; never the reply word itself as the status). Then every open chart (no `Handed off` or `Closed` marker) holding a copy of it gets the original's new content byte for byte, whole file, verified identical to the original before finishing; never a synced row, and never the copy's old text kept. An ended chart's copy is not touched. Before writing any file, check the original and every required open copy. Other repos are read-only. If the original is unverified, any required file is outside this registered repo, or any file is blocked under `## Who holds it`, leave the row unchanged everywhere and name the blocked record and where the reply must go.
- Anything else, and any unclear numbered item: nothing is written for that item.

Mode words: when this conversation differs from the chart's recorded one, plain `continue` or a numbered answer to the current fork goes on under No autopilot with this chart only, and the recorded mode comes back only with the printed words such as `continue semi-autopilot`; the report says both in one line. When the conversation is the recorded one, the printed words name the recorded mode (`continue semi-autopilot`, or plain `continue` under No autopilot).

## Printed footer

End every pass with this, printed, not saved:

```text
Last operation: <chart reported and, on a reply, what it wrote or that nothing changed>
Next: none, awaiting the operator reply printed in the report
```
