Copy for the same door session. The original is issues/chart/chart-catchup/forks/signposts.md.

# Signposts: chart-catchup

## Question

This round sets the direction for one chart: a command you run after time away that tells you where a chart stands and whether it is still worth finishing. It is your only round, and I answer everything after it. Already fixed by your words: simplicity, clarity and elegance come first, all output is `elid` style, and the docs are updated in the same handoff, which agy Neon high may do. "Discard" means marking a chart closed, never deleting it on the spot. For charts already handed off, you get one line on whether the work shipped. The needs sheet has 0 rows.

### 1 · What may it do with a dead chart before asking you?

A chart is the folder that holds one piece of planning. A dead chart is one whose goal other work already reached. Example: `emdash-start-flakes` in your framework repo asks to fix random test failures. Other work fixed the cause on 5 December and deleted those tests on 7 December, but the chart still shows as open.

Research: operator · https://github.com/t3dotgg/tstack/blob/main/skills/catch-up/SKILL.md, 2026-12-17 · it closes work by itself when the proof is clear · made "by itself or after your yes" the first question.

- **1a (recommended)** It shows the proof, and one yes from you closes every dead chart on the list and fixes outdated lines. Nothing you still want can vanish. Cost: one reply. Later, clean-up work only meets charts that are really open.
- **1b** It closes clearly dead charts itself and tells you after. No reply needed. Cost: a wrong call hides work you wanted, and the clean-up command can delete a closed chart 60 days later. Undoing it means you notice and reopen it.
- **1c** It only reports. Cost: dead charts stay listed until you open charting to close them, and the next run checks them again.

```
affects 4 decisions in 1 chart
1a  check ─► proof ─► your yes ─► closed
1b  check ─► closed ─► you are told
1c  check ─► proof ─► stop
```

How to choose: 1a is the safe one. Pick 1b if you would say yes without reading the proof.

Pitfalls avoided:
- 1a: work closed on a wrong reading.
- 1b: dead charts piling up because nobody answered.
- 1c: a question about status changing anything.

Steers: chart-catchup: what it may write; how you approve; what counts as proof; what happens to a linked GitHub report.

### 2 · Which charts does one run look at?

You said you sometimes forget about the charting. Then you may not know the chart's name either. Your framework repo has 13 open charts, 12 of them untouched for 10 to 11 days.

Research: better-than-training · `akrogon status --charts` in the framework repo, 2026-12-17 · the list shows age and counts, not whether a chart is still valid · made the no-name run part of the question.

- **2a (recommended)** Name a chart and it checks that one fully. Name nothing and it gives a short verdict on every open chart in this repo. Cost: the no-name run takes longer the more charts are open.
- **2b** Only the chart you name. Fast. Cost: you must remember it, and dead charts you forgot stay hidden.
- **2c** Every open chart in all 13 registered repos. Widest view. Cost: slowest, and mostly about repos you did not ask about.

```
affects 3 decisions in 1 chart
        with a name     without a name
2a      that chart      all open, this repo
2b      that chart      asks for a name
2c      that chart      all open, 13 repos
```

How to choose: 2a fits both "where was I" and "what did I forget".

Pitfalls avoided:
- 2a: needing a name you forgot.
- 2b: a long run when you wanted one answer.
- 2c: missing an old chart in another repo.

Steers: chart-catchup: how you start it; how long the answer is; how charts that affect each other are compared.

### 3 · If the chart is still good, does it carry on?

After the report you either know enough or want to keep going. Going on means the normal charting session, with its questions and its paid helper agents.

Research: practitioner · Parnin and DeLine, https://www.microsoft.com/en-us/research/publication/evaluating-cues-for-resuming-interrupted-programming-tasks/, 2026-12-17, abstract only · people shown automatic reminders of past activity finished twice as often as with notes alone · made the next step part of every report.

- **3a (recommended)** It stops and ends with one next step. Say "continue" and the same session goes on with normal charting. Cost: one word from you.
- **3b** It stops and gives you a command to paste into a new session. Cleanest split. Cost: the new session reads everything again.
- **3c** It goes straight on. Cost: asking "where was I" starts a long, paid session.

```
affects 3 decisions in 1 chart
3a  report ─► "continue" ─► charting, same session
3b  report ─► stop ─► you paste ─► new session
3c  report ─► charting
```

How to choose: 3a, unless you want checking and charting kept fully apart.

Pitfalls avoided:
- 3a, 3b: paid work you did not ask for.
- 3c: a chart going quiet again after the report.

Steers: chart-catchup: where the report ends; how charting takes over; which mode it continues in.

### 4 · When new work breaks an old decision, who decides again?

This is the middle case: the goal is still good, but one decision no longer fits. Example: `lean-walk-control` plans a test walk, and another chart has since landed a similar one. Some decisions were yours, others were made by the charting agent.

Research: practitioner · Martin Fowler, https://martinfowler.com/bliki/ArchitectureDecisionRecord.html, 2026-12-17, read by a consultant · an old decision is replaced by a new one with a link, never edited · ruled out rewriting old answers.

- **4a (recommended)** It only marks the decision as broken and says why. Charting then decides again: your decisions come back to you, the agent's are redone by the agent. Cost: the chart is not ready until charting runs.
- **4b** Every broken decision comes to you. Most control. Cost: you answer things you once handed to the agent.
- **4c** It redoes the agent's decisions on the spot. Fastest. Cost: big choices made during a quick check, without helper agents.

```
affects 3 decisions in 1 chart
              yours        the agent's
4a  decided   you          charting agent, later
4b  decided   you          you
4c  decided   you          this command, now
```

How to choose: 4a keeps one place where decisions are made.

Pitfalls avoided:
- 4a: two places that both make decisions.
- 4b: the agent quietly changing direction.
- 4c: a broken decision waiting for days.

Steers: chart-catchup: what it writes about a broken decision; what charting does with that mark; how your old answers are protected.

### 5 · Should charting run the same check when it picks up an old chart?

You may forget to run the new command and just continue an old chart. Today charting reads the chart and trusts it. I made that mistake earlier in this session: I told my helper agents `lean-walk-control` was still waiting on you, because one line said so. Another line in the same file says you answered on 5 December.

Research: practitioner · Anthropic, https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents, 2026-12-17, read by a consultant · agents that pick up old work check the real state before adding to it · added the second place to run the check.

- **5a (recommended)** Yes. One shared text, used by both. Charting skips it when nothing new has landed. Cost: a short check before an old chart continues.
- **5b** No. Only when you run the command. Less to change. Cost: charting can still build on an outdated chart.

```
affects 3 decisions in 1 chart
5a  you run it ───────┐
                      ├─► same check
    charting resumes ─┘
5b  you run it ─► check
    charting resumes ─► no check
```

How to choose: 5a, because forgetting is the problem you described.

Pitfalls avoided:
- 5a: building on a decision that no longer fits.
- 5b: extra time on every resumed chart.

Steers: chart-catchup: where the check text lives; what changes in the charting skill; how it knows nothing new landed.

### 6 · What is it called?

Your repo-wide skills are named as a verb plus `issues`: `chart-issues`, `watch-issues`, `prune-issues`, `learn-issues`.

Research: better-than-training · skills/AREA.md and `akrogon next --resume` in src/usage.ts, 2026-12-17 · "resume" is already taken and promises the work goes on · removed `resume-issues`.

- **6a (recommended)** `revisit-issues`. You come back and you judge again, which is both halves of the job.
- **6b** `recap-issues`. Shortest and easy to remember. Cost: sounds like a summary only.
- **6c** `rejoin-issues`. Says you are coming back. Cost: does not hint that a chart may be dropped.

```
affects 2 decisions in 1 chart
            come back   still valid?
6a revisit     yes          yes
6b recap       yes          no
6c rejoin      yes          no
```

Pitfalls avoided:
- 6a, 6b, 6c: a name that clashes with an existing skill or command.

Steers: chart-catchup: the skill's folder and command; the name used in the docs.

### Needs sheet

- none

Reply `1a 2a 3a 4a 5a 6a`, or a numbered free-text answer.

Challenge check
- On 1, one consultant wants the new skill to change nothing and leave closing to charting. I kept 1a because opening a whole charting session to close a dead chart is why they pile up.
- On 2, the same consultant would list the charts and fully check only one. The price of 2a is a longer run when many charts are open.
- On 5, the check is extra text in an already long charting skill. It has to stay short to be worth it.
- On 6, one consultant prefers `revisit-chart`. It is more exact, but would break the naming pattern.

## Findings

Merged research: slots/merged/signposts-research.md.

## Taken

Operator, 2026-12-17, verbatim, after asking for the round in `elid` form:

> 1a | 2 - it checks the current chart that we're working on inside of the same tab. But the context is all open charts and all handed off charts. Basically, if I'm not wrong, all of the open stuff that's still lingering | 3a - it also prints the current fork in full format if I need to answer the questions | 4a | 5a | 6a |

Account: 1a, 3a, 4a, 5a and 6a as printed. 2 is the operator's own route, replacing 2a, 2b and 2c: the chart checked is the one this tab is working on, and all open and handed-off charts are read as context for judging it. 3a gains one part: when the current fork waits on the operator's answer, the report prints that fork in full format. The name is `revisit-issues`.

The door's reading of 2, told to the operator the same day: work that already merged is context too, since it is what makes a chart obsolete.

Traps the taken routes avoid: work closed on a wrong reading (1a), paid work nobody asked for (3a), two places that both make decisions (4a), building on a decision that no longer fits (5a), a name that clashes (6a).

## Needs

- none
