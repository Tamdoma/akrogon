# Signposts: chart-markers-revisit

Original, held in chart-markers-revisit.

## Question

This round sets the direction for one chart, chart-markers-revisit, which holds three reports: #218 (the chart list counts an unanswered question as answered), #219 (the chart list and the cleanup tool disagree on whether a chart is finished) and #220 (revisit-issues gives one-line summaries instead of full questions). Once you answer, I make every detailed choice myself under semi-autopilot, and these answers guide each one. Your #220 decision (every unanswered question and owed step in full, ended charts included) is already locked and is not asked again. The last signposts on this repo (docs-stay-true, 2026-12-17) covered the design of revisit-issues. They still hold, and none of their questions come back here. The needs sheet has 0 rows.

### 1 · When a chart's end line is unclear, should the tools keep the chart or clean it up?

`akrogon prune` is the cleanup tool. It deletes a finished chart's folder once its end date is more than 60 days old. Today prune skips any end line with extra text after it. So a `Held 2026-12-19: waiting` written after an old `Closed 2026-09-18` is ignored, and prune can delete a chart that was put back on hold or just handed off. Some lines are also unclear, for example `Closed at intake 2026-09-18: ...`, where the date does not come right after the word.

Research: better-than-training · src/prune.ts:130-181 and tests/prune.test.ts, read 2026-12-19 · prune reads only bare end lines, so a newer line with text is skipped and an older date wins · added the early-delete case to this question.

- **1a (recommended)** Keep when unsure. Status and prune read end lines the same way, and the last end line always wins, with or without text after it. Prune deletes a whole chart only when that line has a clear date right after the word. A line with no clear date still counts as finished but is never deleted whole. Cost: a few old charts stay on disk until someone edits their line.
- **1b** Clean up more. Any line that starts with Handed off, Closed or Held counts, and prune uses the first date it finds on the line. Cost: a date that belongs to other text on the line can trigger a delete, and only git history brings a deleted folder back.

```
affects 3 decisions in 1 chart
lines:  Closed 2026-09-18
        Held 2026-12-19: waiting
        Closed at intake 2026-09-18: no leaf  (other chart)

1a: last line Held -> not finished -> kept
    "Closed at intake ..." -> finished, no clear date
                           -> never deleted whole
1b: last line Held -> not finished -> kept
    "Closed at intake ..." -> finished, date 2026-09-18
                           -> deleted after 60 days
```

How to choose: 1a is the safe one. Pick 1b only if old chart folders piling up bothers you more than a rare wrong delete.

Pitfalls avoided:
- 1a, 1b: deleting a chart that is held or was just handed off, because both read the newest line.
- 1a: deleting on a date that belongs to other text on the line.

Steers: end-line reader, prune cut date, lines with words before the date (chart-markers-revisit).

### 2 · Should old chart records in your other repos be read as they are, or rewritten to one strict form?

25 of the 534 charts across your registered repos, mostly in three other registered repos, end with lines like `Handed off 2026-11-27 to issues/open/...`. Also, 110 decision files copy a heading straight under `## Taken`, which is the shape the chart-issues rules prescribe for imported decisions. The fix can either read these as they are written or edit the records to a strict form.

Research: better-than-training · read-only scan of every registered repo's issues/chart, 2026-12-19 · the loose forms are common and the decision shape is the documented one · made "rewrite" a costed option instead of the default.

- **2a (recommended)** Read them as they are. The code accepts the forms already on disk, and nothing in other repos is edited. Cost: the reader has to accept a few extra forms.
- **2b** Rewrite to one strict form. One edit commit in each of 5 repos, and the code stays strict. Cost: it touches other repos' records (some have uncommitted edits), it has to be redone if any agent writes the old way again, and the imported-decision shape in chart-issues changes too. Undoing it means reverting 5 commits.

```
affects 3 decisions in 1 chart
2a: other repo CHART.md  "Handed off 2026-11-27 to ..."
       -> reader accepts it -> no edit
2b: other repo CHART.md  "Handed off 2026-11-27 to ..."
       -> edit commit -> "Handed off 2026-11-27"
                         text moved to its own line
    (x 5 repos: 25 charts, 110 decision files)
```

How to choose: pick 2a unless you want the records themselves tidy.

Pitfalls avoided:
- 2a: 25 finished charts showing as unfinished again and taking their reports back, and 110 locked decisions showing as open.
- 2b: code that has to guess at loose forms forever.

Steers: lines with words before the date, Taken reader, imported-decision shape (chart-markers-revisit).

### 3 · How wide should this fix go when it finds nearby bugs?

The research found three nearby bugs. Prune does not protect owed steps written under the older `## Pending steps` heading. A shared section reader is fooled by headings inside code blocks. A chart marked `Held` stops owning its GitHub reports. Each one needs its own change.

Research: better-than-training · src/prune.ts:172, tests/prune.test.ts:480-498, src/waiting.ts:4-19, src/status.ts:525-533, read 2026-12-19 · each is a separate mechanism · the chart-issues rule files a separate mechanism as its own report, so this question sets whether you want any of them pulled in instead.

- **3a (recommended)** Tight. Fix exactly what the three reports' causes reach, including the early delete. File each nearby bug as its own GitHub report saying what was seen. Cost: those bugs wait for their own chart.
- **3b** Wide. Pull the nearby bugs into this chart as extra leaves. A leaf is one piece of work an implementer builds and a reviewer checks. Cost: a bigger chart, a slower handoff and more review. `## Pending steps` sections mix history with live work, so protecting them first needs a rule that tells the two apart.

```
affects 4 decisions in 1 chart
3a: chart = #218 + #219 + #220
    nearby bugs -> 3 new GitHub reports
3b: chart = #218 + #219 + #220
          + Pending-steps protection
          + code-block-safe section reader
          + Held keeps its reports
```

How to choose: 3a keeps this chart quick. Pick 3b if you want the nearby bugs done now.

Pitfalls avoided:
- 3a: a slow chart stuck on a rule that tells history from live steps.
- 3b: nearby bugs forgotten.

Steers: Pending-steps protection, section reader, Held report ownership, leaf split (chart-markers-revisit).

### 4 · Should the shared check that both chart-issues and revisit-issues run start reading owed steps and pending needs rows?

`skills/chart-check.md` is one file. Both skills use it when they pick up an old chart. Today it never reads the signposts `## Needs` rows, and that is how your login need in #220 went missing. Reading them there means charting sees them on resume too. Reading them only in revisit-issues leaves chart-issues unchanged.

Research: better-than-training · skills/chart-check.md:9-16 (one file linked into both skills) and skills/revisit-issues/SKILL.md:49-51, read 2026-12-19 · the check reads Waiting and Pending steps but not Needs rows · split the question into reading (shared) and printing (revisit only).

- **4a (recommended)** The shared check reads every owed step and pending needs row, taking each row once from the signposts original. Revisit-issues prints each one in full. Cost: every chart resume reads a little more.
- **4b** Only revisit-issues reads and prints them. Cost: the two skills judge an old chart from different facts, which is what the shared file exists to prevent, and charting can still miss a pending need when it decides a chart is done.

```
affects 2 decisions in 1 chart
4a: chart-check.md --reads--> owed steps + needs rows
       |-> revisit-issues: prints each in full
       '-> chart-issues: sees them on resume
4b: chart-check.md --reads--> owed steps only
       |-> revisit-issues: + reads needs rows, prints
       '-> chart-issues: never sees needs rows
```

How to choose: pick 4a unless you want chart-issues left untouched.

Pitfalls avoided:
- 4a: a pending login missed when a chart is closed, and two checks drifting apart.
- 4b: chart resumes doing extra reading.

Steers: shared check reach, needs-row source (chart-markers-revisit).

### 5 · How should revisit-issues show an owed step that is an action, not a choice, like "get the login" or "approve the deploy"?

Your decision says every owed step comes in full, the way a chart-issues round shows a question. A round has options, but some owed steps are just things you have to do, for example #220's "get the login before the live test".

Research: operator · forks/revisit-full-questions.md `## Taken`, read 2026-12-19 · full context, elid style, as the round does · better-than-training · skills/chart-issues/assets/round.md has no shape for a step that is not a choice · this question picks that shape.

- **5a (recommended)** Real choices print as a full round: options, a recommendation, and a drawing when it helps. Action-only steps print as a full card: what it is, why it is owed, what it blocks, the exact steps, what happens if you skip it, and a reply word (done, later or drop). No made-up options. Cost: the report uses two shapes.
- **5b** Every owed step prints as a round with options, actions included, for example 2a do it now, 2b later, 2c drop it. Cost: the options add little and the report gets longer.

```
affects 1 decision in 1 chart
5a: ### 2 · Get the login for the live test
    What / Why owed / Blocks: the live test
    Steps: ...   If skipped: ...
    Reply: 2 done | 2 later | 2 drop
5b: ### 2 · Get the login for the live test?
    - 2a do it now  - 2b later  - 2c drop it
```

How to choose: both give the full context. 5a reads cleaner, and 5b keeps one shape.

Pitfalls avoided:
- 5a: options that say nothing.
- 5b: two shapes to learn.
- 5a, 5b: silence or a reply never approves or closes anything it did not name.

Steers: revisit owed-step shape (chart-markers-revisit).

Reply `1a 2a 3a 4a 5a`, or a numbered free-text answer.

Challenge check
A practitioner could say 1a leaves old charts on disk forever. That is true, but they are small text folders and the prune dry run lists them. Someone could push 2b because a strict format is easier to test, but with 25 charts and 110 decisions on disk that is a migration, not a fix. One consultant raised leaving the shared check alone (4b) so chart resumes stay cheap. The shared file exists so both skills see the same facts. No consultant argued for 3b. One noted that `## Pending steps` sections mix history with live steps, which is why 3a files that bug instead of guessing.

## Findings

- Research exchange signposts-research: returns a3, k0, x5; merged notes in [slots/merged/signposts-research.md](../slots/merged/signposts-research.md).
- Latest earlier signposts on this repo: issues/chart/docs-stay-true/forks/signposts.md (2026-12-17), about revisit-issues design; none of its questions repeat here.

## Taken

Operator, 2026-12-19, verbatim, after two `elid` reprints of the round:

> 1a | 2a | 3b - but consult with consultants about the fix first | 4a | 5a - I want it as close as how the fork element looks like with context

Account: 1a, 2a and 4a as printed. 3b with one condition: the three nearby bugs (Pending-steps prune protection, the fence-blind section reader, Held charts releasing their reports) join this chart, and their fixes go through the consultants (map, fork notes and rebuttals) before A picks them. 5a with one part added: an action-only owed step prints as close to a fork round's question block as possible (numbered heading as a question, plain context sentences, research line, recommendation, pitfalls avoided), with the reply words in place of options.

The session will prioritize: never deleting a live chart (1a), leaving other repos' records untouched (2a), fixing all six bugs in one chart after consultant review (3b), one shared check that sees pending needs (4a), and owed steps shown in fork-round shape (5a). It gives up: tidy-up of old dateless charts (1a), a strict record format (2a), a fast small chart (3b), and cheaper chart resumes (4a).

Traps the taken routes avoid: deleting a chart still in use (1a), 25 finished charts and 110 decisions showing as open (2a), nearby bugs forgotten (3b), a missed login or two checks drifting (4a), filler options (5a).

## Needs

- none
