# Signposts: final-contract-check

Original: this chart (final-contract-check), the only chart of the session.

## Question

This round sets how consultants check finished tasks before builders get them. It covers one chart. Kept from your Dec 10 session: the smallest edit, with no new file, gate or checklist. There are 0 things I need from you.

The two issues don't merge into one job. #200 is a rule fix we can make now. #198 is a bug count due December 21, with nothing to build yet. I put both in one chart.

### 1 · When can a chart hand its tasks to builders?

The charting agent is the one you talk to: it plans the work and writes the task files. Consultants read those files once, then the agent edits them and hands them off unread. In the #200 case, the first check after handoff called 13 of 15 file reviews "not ready". After fixes it was still 8 of 15, partly from mistakes in the fixes. The third check found none.

Research: practitioner · Michael Fagan, who started formal code inspections at IBM, [1976 paper](https://www.ida.liu.se/~TDDC90/labs/lab-papers/fagan76.pdf), read 2026-12-11 · if more than 5% was reworked, inspect all of it again · made "look again" a real option.

- **1a (recommended)** Consultants look again after every fix that changes what gets built, until no such fix is left. It wins because fixes cause new mistakes. Later, every chart works this way. Cost: about 2 minutes per look, and no fixed end.
- **1b** Consultants get one last look, the agent fixes what they find, then hands off. Later, every chart has a short, known end. Cost: mistakes in those last fixes reach the builders.

```
affects 2 decisions in 1 chart
1a  files -> look -> fix -> look -> ... -> clean -> handoff
1b  files -> look -> fix -> handoff (last fix unread)
```

How to choose: 1a is the safe one. Pick 1b if a fixed end matters more.

Pitfalls avoided:
- 1a: builders getting text nobody checked.
- 1b: endless looks.

Steers: what counts as ready (final-contract-check), which fixes need another look (final-contract-check).

### 2 · Who decides when a consultant still says "not ready"?

Sometimes the agent and a consultant won't agree. On autopilot you may be away.

Research: better-than-training · [Google's code review guide](https://google.github.io/eng-practices/review/reviewer/speed.html), read 2026-12-11 (C, E) · reviewers may approve with minor comments open, so not every objection should block · made "who decides" the question.

- **2a (recommended)** The charting agent decides and writes the disagreement into the task, so the builder sees it. It wins because work never stops while you're away. Later, you can read each overruled objection in the task. Cost: the agent can overrule a consultant who is right.
- **2b** The handoff stops until every consultant agrees or you say go. Later, you get asked whenever they disagree. Cost: one stubborn consultant can hold a chart all night.

```
affects 2 decisions in 1 chart
2a  "not ready" -> agent decides -> note in task -> handoff
2b  "not ready" -> STOP -> all agree, or you say go
```

How to choose: 2a if you want autopilot to keep moving. 2b if a bad handoff is worse than a wait.

Pitfalls avoided:
- 2a: a chart stuck while you're away.
- 2b: the agent approving its own work.

Steers: who settles a disagreement (final-contract-check), what the builder sees of it (final-contract-check).

### 3 · Should the new check replace the early draft review?

In the #200 case, consultants reviewed short notes. The agent then wrote the real files in new words, and most of the mistakes were in that new text.

Research: better-than-training · the saved drafts compared with the files handed off, read 2026-12-11 (A) · most problem wording was in the files and not in the drafts · showed the review read the wrong text.

- **3a (recommended)** Yes. Consultants review only the real files, from the first look. It wins because what they read is what gets handed off. Later, there is one review to run and maintain. Cost: the first look takes longer.
- **3b** No. They review early notes, then the real files. Later, every chart runs two reviews. Cost: more time, and the notes can still differ from the files.

```
affects 2 decisions in 1 chart
3a  real files -> review -> handoff
3b  notes -> review -> real files -> review -> handoff
```

How to choose: 3a unless you want big planning mistakes caught before full files are written.

Pitfalls avoided:
- 3a: reviewing one text and handing off another.
- 3b: writing full files for a bad plan.

Steers: what consultants read first (final-contract-check), whether the draft review stays (final-contract-check).

### 4 · What should happen with #198?

Since December 7, the reviewing agent fixes most bugs itself. #198 checks on December 21 whether that let bugs through. Fixing #200 now changes one of the numbers it compares.

Research: better-than-training · #198's own comments and this repo's history, read 2026-12-11 (A) · the review rules changed on December 10 and the building model on December 11 · that comparison is already mixed.

- **4a (recommended)** Fix #200 now and do #198 on December 21, listing what else changed. It wins because waiting can't make the comparison clean again. Later, you get a report with that warning. Cost: we can't say for sure what moved the number.
- **4b** Hold #200 until December 21. Later, the report has one less thing mixed in. Cost: ten more days of unchecked handoffs.
- **4c** Fix #200 now and close #198 unread. Later, there is no report. Cost: nobody checks whether the December 7 change lets bugs through.

```
affects 2 decisions in 1 chart
     Dec 11       Dec 21
4a   fix #200     report on #198
4b   wait         report on #198, then fix #200
4c   fix #200     no report
```

How to choose: 4a unless that one comparison matters more than fixing handoffs now.

Pitfalls avoided:
- 4a, 4b: forgetting the report.
- 4a, 4c: ten more days of bad handoffs.

Steers: when the #200 fix lands (final-contract-check), what the #198 report says (final-contract-check).

**Needs sheet:** none.

Reply `1a 2a 3a 4a`, or a numbered free-text answer.

Challenge check
- **D disagrees with 2a:** "not ready" should block unless you say go, or the agent grades its own fixes. D also wants another look after any edit, because the agent can't tell a small one from a big one.
- **B and E:** the agent in #200 already had a rule against rewriting files after review, and broke it. 3a helps by leaving no second version to write.

## Findings

Returns: `slots/signposts-A.md`, `signposts-B.md`, `signposts-C.md`, `signposts-d.md`, `signposts-E.md`.

- Look again until clean: A, B, C, E after a fix that changes what gets built; D after any edit.
- The door decides a standing disagreement: A, C, E. D: block unless the operator waives. B: escalate only on deadlock.
- Review the exact handed-off files from the start: A, B, C, E.
- Land #200 now: C, D, E.
- practitioner · Fagan 1976, https://www.ida.liu.se/~TDDC90/labs/lab-papers/fagan76.pdf, read by A, B and E 2026-12-11 · "If more than five percent of the material has been reworked, the team should reconvene and carry out a 100 percent reinspection."
- better-than-training · GitHub protected branches, https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches, read by C and E 2026-12-11 · the latest push can require another person's approval.
- better-than-training · Gerrit labels, https://gerrit-review.googlesource.com/Documentation/config-labels.html, read by E 2026-12-11 · a vote carries to a new version only when a stated condition matches.
- better-than-training · Google review speed, https://google.github.io/eng-practices/review/reviewer/speed.html, read by C and E 2026-12-11 · approval with edits outstanding only when they are minor.

## Taken

Operator, 2026-12-11, verbatim: "1a - but there has to be a limit | 2 - slot a charter decides, but it needs to be a fair and balanced decision, taken with care as a systems thinker, predicting the best path down the line from all angles | 3a | 4 - if 198 is nothing, delete it"

Account: consultants look again after every fix that changes what gets built, up to a limit. Slot A settles what is left with a fair, whole-system decision and the disagreement stays visible to the builder. Consultants read only the real files. The operator gave no number for the limit, so it is a fork A answers.

On 4 (A's reading of the condition): #198 is not nothing. `akrogon scoreboard --since 2026-12-07` run on 2026-12-11 shows B has already repaired 14 code-plus-proof pairs in 5 leaves across three repos, and the reading is the only planned look at whether that lets bugs through. So #198 stays open for 2026-12-21 and is not deleted.

Operator correction, 2026-12-11, verbatim: "Okay, I just don't want to be spending too many tokens because these consultants are very expensive, including you. We need to find the best ratio of quality and price as well." Account: price counts beside quality in every pick of this session.

Traps the taken routes were shown to avoid: 1a, builders getting text nobody checked (the limit accepts that the last fixes may go unread by consultants); 2a, a chart stuck while the operator is away; 3a, reviewing one text and handing off another; 4a, forgetting the report and ten more days of bad handoffs.

## Needs

none
