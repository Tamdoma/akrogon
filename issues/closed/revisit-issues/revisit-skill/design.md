# Design: revisit-skill

## Binding decisions, verbatim

### The operator's words, 2026-12-17

> I need something similar in the Akrogon stack of skills. [...] we need to make it fit the process itself and where it makes sense. The intent behind this will be that if sometimes I forget about the charting process and go away for a day, a few days, or so, I need to be caught up. But also, it needs to find whether the current state is still valid because sometimes we'll have multiple charting processes done at the same time [...]. The whole point of this skill is to catch up and know what's done, and if nothing else needs to be done, then we just discard it. Or if the merges from different work trees have made the charting process obsolete, then this also has to be accounted for.

> Also, inside of the handoff, we need to update the documentation (agy neon high subagent can do it), so make sure this is accounted for in the leaves.

> Simplicity, clarity, elegance, adherance to the akrogon factor.y

> Also, the new skill must mention "elid" inside: look at what elid and eli do inside of your system prompt. They tie into each other. All output needs to be elid style output.

### Signposts (issues/chart/chart-catchup/forks/signposts.md)

Operator, 2026-12-17, verbatim, after asking for the round in `elid` form:

> 1a | 2 - it checks the current chart that we're working on inside of the same tab. But the context is all open charts and all handed off charts. Basically, if I'm not wrong, all of the open stuff that's still lingering | 3a - it also prints the current fork in full format if I need to answer the questions | 4a | 5a | 6a |

Account: 1a, 3a, 4a, 5a and 6a as printed. 2 is the operator's own route, replacing 2a, 2b and 2c: the chart checked is the one this tab is working on, and all open and handed-off charts are read as context for judging it. 3a gains one part: when the current fork waits on the operator's answer, the report prints that fork in full format. The name is `revisit-issues`.

The door's reading of 2, told to the operator the same day: work that already merged is context too, since it is what makes a chart obsolete.

Traps the taken routes avoid: work closed on a wrong reading (1a), paid work nobody asked for (3a), two places that both make decisions (4a), building on a decision that no longer fits (5a), a name that clashes (6a).

The printed options that were taken:

- 1a: It shows the proof, and one yes from you closes every dead chart on the list and fixes outdated lines. (With the operator's own answer to 2, the list is this tab's chart.)
- 3a: It stops and ends with one next step. Say "continue" and the same session goes on with normal charting.
- 4a: It only marks the decision as broken and says why. Charting then decides again: your decisions come back to you, the agent's are redone by the agent.
- 5a: Yes. One shared text, used by both. Charting skips it when nothing new has landed.
- 6a: `revisit-issues`.

### Which chart does it check? (forks/tab-chart.md)

A's pick, 2026-12-17: a.

1. Order: a chart named with the command (`revisit-issues <chart>`), else the chart this conversation works on, else the chart in this registered repo whose latest A seat in `seats.yaml` is this terminal, newest `spans[].from` first (`opened` when there are no spans), ended charts included.
2. The report's first line names the chart and its goal.
3. No match: list the repo's open charts by name with their goals, no verdicts, and ask which one. The reply only picks what to read.
4. The chart has ended: say whether its handed-off work shipped, is running, failed or still owes a step, from `akrogon status` and the leaves' records. Then name every other open chart of the repo in one line, or say nothing is left.
5. A chart whose newest A seat is another terminal that is live in the recorded conversation is being worked on there: report, name that tab, offer no write.

Rejected: b finds nothing in the case the operator described. c adds a record to keep true. Standing value: simplicity.

Corrections after leaf review, A, 2026-12-17, binding over the lines above:

6. A `Held` chart counts as unfinished and is listed as held.
7. When the conversation lookup for another terminal fails or answers `-`, nobody can say who holds the chart: report, say so, offer no write. For a chart whose newest A seat is this terminal, a failed lookup changes nothing.

### What is the check, and when does it run? (forks/check.md)

A's pick, 2026-12-17: 1a, 2a, 3a.

1. One shared file `skills/chart-check.md`, linked into `skills/revisit-issues/` and `skills/chart-issues/`. It stays short, uses no consultants, asks no fork question and does no new research.
2. It fetches first and reads:
   - the chart's CHART.md without old Mode record lines, its INTAKE.md and its fork files, not its consultant returns
   - of every other open chart in the repo: Destination, Forks taken, `## Waiting steps` and the older `## Pending steps`
   - of charts that ended since the starting point: Destination and what they handed off
   - unfinished handed-off work: open, failed and parked leaves and owed steps
   - work landed on the fetched default branch since the starting point that touches what the chart's goal and decisions name, and new callers of it
   - a repo a wait or a handoff of this chart names, for that point only
3. Other charts are compared by goal, never by name or file list.
4. Every wait, blocker and open-fork line is checked at its source before it is repeated.
5. The answer is one of, in plain words: still good, good but a decision broke, not needed any more, never started. Anything that could not be checked is named.
6. Not needed any more takes proof for every wanted outcome, open fork and owed step: true in the code on the fetched default branch with what delivered it, or gone, or for an owed step one of the four grounds in shapes.md (done, moot, superseded, withdrawn). Age, a title or a commit alone proves nothing. Doubt means still good.
7. Another open chart or leaf that covers the same goal is overlap, not done. The report may propose closing, naming that owner and that it is not finished.
8. A decision is broken only when it cannot be built as written or building it now does harm. A nicer way is not a break.
9. Starting point: one line `Checked: <time> <repo>@<sha>` in CHART.md under `Route:`, one `<repo>@<sha>` per repo the chart's work lands in. The sha is the remote head fetched when the map or check began. Charting writes it after the opening map and after each complete check. An incomplete check does not move it. A chart without the line starts from its newest dated answer or intake source, never file time or a mode line.
10. When nothing outside `issues/` landed since that sha, only the landed-code read is skipped.
11. Charting runs the check before its next question or paid step when it enters a chart folder that already existed (`pending map` charts included), after compaction, and when the operator's message comes on a later day than the chart's last turn. A check that finds nothing is not reported beyond one line.
12. When a wait ends, its `- wait:` line under `## Autopilot` is replaced by what ended it.

Rejected: 1b costs more than it finds. 2b closes living work. 3b and 3c miss work or pay twice. Standing values: simplicity, speed.

Corrections after leaf review, A, 2026-12-17, binding over the lines above:

13. The read includes the records the chart's Destination or intake points to. One that is missing is named as not checked.
14. Starting point without the line: a chart with a map starts from its newest dated fork answer, a chart without one from its oldest intake source. A message that only switches the mode or hands the chart over never counts.
15. A chart without a map takes its wanted outcomes from its intake and the records that points to. "Not needed any more" is judged before "never started".
16. Broken, replacing 8: the decision cannot be built or proven as written, or clashes with another taken decision. Only this reopens it. Real harm from a decision that can still be built is a finding: reported, recorded under that fork's `## Findings`, no new fork. On an operator's answer it is shown once as keep or change and silence keeps it. The agent weighs its own pick again when charting goes on.
17. Without a `Route:` line yet, the `Checked:` line stands last under `## Destination`.
18. When a close waits for the operator, the proof for each outcome is kept with the `- wait:` line, so a later check that skips the landed-code read still has it.

### What happens after the operator replies? (forks/settle.md)

A's pick, 2026-12-17: a.

1. Before the reply the skill changes no chart, leaf, worktree or GitHub record.
2. The report makes one proposal and prints the exact words to answer it.
   - yes to a close: the chart closes by the end-marker steps of chart-issues' handoff.md (`Closed <date>`, usage, `## Left open`, span end). A close is not an Open: no door-open run, signposts or consultants. Linked GitHub reports stay open and are named. No folder is deleted. A direct attempt still running ends by its own route instead.
   - `continue`: charting takes over in this conversation, first records the corrected lines and broken decisions and the `Checked:` line, then goes on from the next step.
   - an answer to the printed fork is `continue` with that answer, recorded verbatim.
   - anything else: nothing is written.
3. Right before a write, the chart's records, its holder and the remote head are read again. If something that mattered changed, the new facts are shown instead.
4. A conversation that differs from the recorded one gets the mode in the printed words (`continue semi-autopilot`). Continuing from a revisit is the chart's same door session: its signposts stay and are not asked again.
5. A broken decision gets its own open fork that names the old one, what landed and what goes wrong. The old `## Taken` stays. The new answer is a dated correction under it, and the new fork's `## Taken` links there. A harm that does not block goes under the old fork's `## Findings`.
6. A fork that replaces an operator's answer is asked of the operator in every mode. Under autopilot it waits like an approval that is not a grant. The agent re-decides its own picks under the current mode.
7. Under autopilot a chart that charting's own check finds not needed waits for the operator's yes the same way, with one `akrogon notice --attention`, while other charts go on.

Rejected: b. Standing value: removing over adding.

Corrections after leaf review, A, 2026-12-17, binding over the lines above:

8. Yes to a close also corrects the outdated lines the report showed and moves settled waiting steps to `## Done steps` with their ground.
9. A chart without `seats.yaml` closes with its usage named as unmeasured. Nothing is invented. A span left open from earlier work ends at the chart's last dated entry, so days away do not count. No open span, nothing to end.
10. In a conversation that differs from the recorded one, plain `continue` or a bare answer to the fork goes on under No autopilot with this chart only. The recorded mode comes back only with the printed words, such as `continue semi-autopilot`. The report says both in one line.
11. On `continue`, the revisit's check is charting's check for that entry. Only the re-read of 3 is added. What chart-issues `## Open` asks of a new conversation (the door-open run, the seat entry, a fresh span) still happens, except signposts.
12. The rule for a broken decision (5 and 6) lives in chart-issues `## Take`, beside the one for seed decisions. Charting's own check uses it too.
13. The fork that replaces an operator's answer is printed as a full round in every mode. Under autopilot charting prints it, then moves on to the next handed chart that can go on, if there is one.

### What does the operator see? (forks/report.md)

A's pick, 2026-12-17: a.

1. Parts, in this order: what this is, what is done, what changed and what it means, what is left, one next step with the exact words to reply. Short, no commit list.
2. When the current fork waits on the operator's answer, that fork follows in full, in round.md's shape, drawing included, with what landed worked in. Settled choices are marked and the numbers kept. If what landed makes the question wrong, or it is not researched yet, the report says so and charting prepares it on `continue`. The skill never researches a round.
3. The skill names `elid` as the style of all its output and says in one plain sentence what it means, so it also works where the alias is missing: simple words, short, the same structure, and enough background to decide well. The report as printed first is already in that style.
4. shapes.md's fork shape keeps each question's research line and options in every mode, not only under autopilot.

Rejected: b.

Correction after leaf review, A, 2026-12-17, binding over the lines above:

5. The five parts belong to the report on an unfinished chart. An ended chart gets its shipping line and the other open charts, and no match gets the list and the question. The style holds for all of them.

### Split (forks/leaves.md)

A's pick, 2026-12-17: a. Issue `revisit-issues` with leaf `revisit-skill`, then issue `revisit-guide` with leaf `revisit-docs`, `blocked-by: [revisit-skill]`, slot A agy gemini-4-neon high. No epic. Rejected b: the operator named agy for the docs.

Addition 2026-12-17, A's pick: docs/reference/where-things-go.md `## When code changes` asks for docs in the same change as the skill. The operator named agy for the docs, so `revisit-docs` carries them and starts when `revisit-skill` lands. Until then the docs do not mention the skill.

Standing design: /home/ivan/.claude/skills/chart-issues/assets/standing-design.md. How it applies here:

- The leaf's product is instructions. The only way to see what they make a session do is to run one: which chart it picks, whether it reads a wait at its source, whether it finds landed work, what it writes and what it leaves alone. The verdicts are read on those same runs. No test on wording, no new test file. The existing install and docs-links tests already cover linked folders and broken links.
- The verdict on a chart is the model's choice. It is judged on the runs the criteria name, by slot B, with the reason in its review.
- What has one right answer is checked as a fact: files unchanged, one end marker, the section present, the links resolving.

## Held disagreements

- Not a decision, the decision stands. Against tab-chart 1: when the conversation differs from the recorded one, ask the operator instead of using the tab's newest chart. Raised in chart chart-catchup, batch map-rebuttal, label q8. Dropped by A under autopilot on 2026-12-17: the report only reads, its first line names the chart, and a write needs a yes to that named chart.
- Not a decision, the decision stands. Against check 2: read the Destination of every chart ever handed off. Same batch, q8. Dropped by A on 2026-12-17: the operator defined the context as "all of the open stuff that's still lingering", and older handoffs were there when the chart was mapped.
- Not a decision, the decision stands. Against check 10: a change to `issues/config.yaml` can change behavior and would be skipped. Same batch, q8. Dropped by A on 2026-12-17: chart records land under `issues/` all day, so without the exclusion nothing is ever skipped.
- Not a decision, the decision stands. Against check 12: leave ended wait lines as history. Same batch, q8. Dropped by A on 2026-12-17: `## Autopilot` is a status list, and a stale line misled another chart and this one.

## Leaf architecture

Owned files:

- `skills/revisit-issues/SKILL.md`, new: how it finds the chart, the report, the replies. Operator-invoked only, in the shape of the other operator skills (frontmatter, the re-read line, the printed footer). It stays short and points to the check and to chart-issues instead of repeating them. It links the check inside its own folder and names chart-issues, its assets and scripts in prose by skill name, since `tests/docs-links.test.ts` refuses a relative link out of a skill folder. The same holds inside the shared file.
- `skills/chart-check.md`, new: what is read, what proves what, the starting point, the skip. About the size of `skills/lesson-rule.md`.
- `skills/revisit-issues/chart-check.md` and `skills/chart-issues/chart-check.md`, new relative links to `../chart-check.md`, as lesson-rule.md is linked.
- `skills/chart-issues/SKILL.md`: the resume sentence at the top says when the check runs. `## Take` gets the rule for a broken decision. `## Autopilot` says that a chart continued from a revisit stays in its own door session.
- `skills/chart-issues/assets/shapes.md`: the `Checked:` line under `Route:`. The fork shape keeps research line and options in every mode.
- `skills/chart-issues/assets/autopilot.md`: the waiting list gains closing a chart the check finds not needed and a fork that replaces an operator's answer. The `- wait:` line is replaced when the wait ends. Its sentences that the agent writes no operator round under autopilot, and that only No autopilot rounds and the signposts round are printed in full, name the fork that replaces an operator's answer as the exception.
- `skills/AREA.md`: the new skill and the shared file under Key files.

Facts the text relies on:

- `seats.yaml` (shapes.md `### seats.yaml`): seats in order, the latest A entry last, `spans[].from`. Some charts have no `seats.yaml` yet, because a handover creates the folder without one. They can only be found by name, and `chart-usage.ts` stops on them.
- An open span alone proves nothing: several ended charts still have one.
- Mode record addresses name every chart in a handed list, not the one worked on.
- `bun <chart-issues skill folder>/scripts/transcript.ts <address>` prints a terminal's conversation path, `-` when unknown.
- The end-marker steps live in chart-issues' assets/handoff.md `## Handoff`, the usage script in its `scripts/chart-usage.ts`. A linked GitHub report stays open on this close.
- `akrogon status` lists open and failed leaves and the charts with `## Waiting steps`. It does not read the older `## Pending steps`.
- Skills are installed by folder. `src/install.ts` needs no change, and `tests/install.test.ts` reads the folder list.

Consumers of what changes: `src/status.ts` and `src/prune.ts` read `CHART.md` by section and by lines starting with `Handed off`, `Closed` or `Held`. The `Checked:` line starts with none of these. `scripts/door-open.ts` reads waiting steps only.

For the proof runs:

- Both skills are read from the leaf worktree by absolute path, named in the prompt. The installed links point at the released text without this leaf's changes.
- Run the first scenario alone. Start the others only when it passed, then side by side. lifecycle-rules.md `## Grant reuse and paid sessions` governs a red.
- framework scenarios: a bare `git clone --shared` with `main` set to the named commit, and a working copy cloned from it, so a fetch brings in nothing newer. Register it in a separate `AKROGON_HOME` with a two-letter prefix. framework's hooks refuse writes in such a copy.
- Writing scenarios: a small repo with its own bare origin and `grounding: none` in `issues/config.yaml`, registered under the name `akrogon` in a separate `AKROGON_HOME`. The conversation lookup finds a live space only by a name that has one.
- A checked run has no `HC_TERMINAL_ID` and no `HC_SESSION`. Set both in the command, or the session counts as outside hc and autopilot cannot start.
- Working flags for a session that writes: `--permission-mode acceptEdits` with a narrow `--allowedTools` list. A second turn works with `claude -p --resume <session id>`.
- The chart in scenario 6 names no consultants, and the run ends when the fork is printed.
- Copies, homes and repos are deleted after the last run.

Exclusions:

- Everything under `docs/` belongs to `revisit-docs` (issue revisit-guide), by the operator's words naming agy for the documentation. docs/reference/where-things-go.md asks for docs in the same change. That leaf meets it and starts when this one lands. A missing docs edit here is not a finding.
- No change to `src/`, no score, no age limit, no stored verdict, no marking on merge, no verdict on other charts.
- The two status defects found at charting are Tamdoma/akrogon#218 and #219, not this leaf.
- The autopilot hold rule's address comparison stays as it is.
