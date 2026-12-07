# Signposts: pair-repair

Original, door session opened 2026-12-06T22:47Z by A t126 under No autopilot. This session has one chart: pair-repair.

## Question

This round sets the direction for one chart, pair-repair: should the reviewer (slot B, the model that checks a leaf's work) fix a problem itself and retest it, instead of sending it back to the builder (slot A, the model that wrote the leaf)? Your answers decide what "better" means, how much proof we need, how far we trust B with its own fix, and how wide the change may reach. Nothing earlier stays in force for this chart except the standing grant for paid runs (2026-11-23). The needs sheet has no rows that need an answer. Proposed answers come from your last signposts (2026-12-05) where they fit.

### 1 · When the results disagree, what counts as better?

Today, when B finds a problem that needs both a code change and a new test to prove it (a "code-plus-proof pair"), B hands it to A. Each trip to A took a median 15 to 18 minutes since 2026-11-23, and about half of those trips came back to B with another problem (framework 113 of 216). Letting B fix it saves the trip but risks a bug getting through.

Research: better-than-training · `issues/log.jsonl` in framework and akrogon, counted 2026-12-06 by A, B, C, D · median trip to A and back 15-18 min, about half bounce again · showed the time cost is real but the size of the pair share is disputed (B counts 1 in 8 review files, C counts up to 3 in 4 hand-backs), so time alone cannot rank first yet.

- **1a (recommended, your last answer)** Fewer bugs getting through comes first, time second. B gets the fix only where it does not let more bugs reach merge or later fixes. You keep today's safety, and the time saved may be smaller.
- **1b** Time comes first, as long as bugs do not clearly rise. More fixes move to B sooner. If the evidence is thin, the change still ships, so a small rise in bugs could hide for weeks.

```
affects 3 decisions in 1 chart
1a: pair found -> measure bugs both ways
      fewer or same bugs? -> B fixes   else -> A fixes
1b: pair found -> measure time both ways
      faster and no clear bug rise? -> B fixes
```

How to choose: pick 1a if a bug reaching a client repo costs more than 15 minutes of waiting. Pick 1b if most pairs are small test-and-code fixes you would wave through yourself.

Pitfalls avoided: 1a avoids trading a 15-minute wait for a bug that costs hours after merge. 1b avoids keeping a slow loop forever because the evidence never gets strong enough.

Steers: who repairs pairs (pair-repair), how the trial result is judged (pair-repair), whether mixed hand-backs move too (pair-repair).

### 2 · How much proof before the rule changes?

There are only 13 days of data under the current pair rule, and one live case so far: framework heavy-out, where you told B "why not fix it yourself?" and B did, moving to merge at 22:50 UTC.

Research: practitioner · Anthropic, P. Rajasekaran, "Harness design for long-running application development", 2026-03-24, read 2026-12-06 · a separate evaluator that ran the app caught bugs the builder missed, but newer models needed it less on easy work · made a test on real cases worth more than the papers alone.

- **2a** Past records and papers only. Fastest answer, done this session. The pair rule is only 13 days old, so a rare bug pattern may not show yet.
- **2b (recommended)** Past records and papers, plus a trial: B fixes pairs on akrogon's next leaves (heavy-out counts as case 1), each one marked and checked a few days after merge. Takes days, costs nothing extra.
- **2c (your last answer was a fake test case)** Same as 2b, plus a paid replay: take a few past pairs, have B fix them alone and A fix them as today, and compare with hidden tests neither wrote. Strongest proof, about an hour of paid runs under the standing grant.

```
affects 2 decisions in 1 chart
2a: records + papers -> decide today
2b: records + papers -> trial on next leaves -> check
      after a few days -> decide
2c: records + papers -> paid replay of past pairs
      (hidden tests) -> trial -> decide
```

How to choose: pick 2b if you can wait a few days. Pick 2c if you want proof that does not depend on which leaves happen to come next.

Pitfalls avoided: 2a avoids days of waiting for a small rule. 2b avoids judging on 13 days of mixed data. 2c avoids a trial where B's tests and B's code share the same mistake and both look green.

Steers: the trial plan (pair-repair), the paid replay budget (pair-repair).

### 3 · When B fixes code and writes the test that proves it, who has to check that?

Today B's fix only counts if a test B did not write passes. A pair has no such test by definition, which is why it goes to A. Studies show a model that writes both the fix and its test often shares the same mistake in both: in one 2026 study, 28.5% of failed agent runs had tests sharing the code's error. Agents also judged their own work right only 53% of the time. Blind judging shows little self-preference, though, and a fresh session reduces it.

Research: better-than-training · Cuadron and Gupta, "BOBA", arXiv 2611.02207, 2026-11-01; Hamdi et al., arXiv 2611.21176, 2026-11-16; Chae et al., arXiv 2608.18091 v3, 2026-10-16; Khullar et al., arXiv 2603.04582, 2026-03-04; all read 2026-12-06 · the risk is shared mistakes between fix and test, not B liking its own work · made 3b the middle option.

- **3a** B alone, with machine checks: B must show its new test fails on the old code and passes on the fixed code, and the merge suite runs as today. Saves the whole trip. Nobody else reads the fix, so a test that checks the wrong thing passes.
- **3b (recommended)** B fixes it, then a fresh reader (a new B session, or A reading only that one fix) spends a few minutes checking the fix and its test. Saves most of the 15-18 minutes. Adds a short read step that the tools must support.
- **3c** Keep today's rule: pairs go to A. No risk change, no time saved.

```
affects 3 decisions in 1 chart
3a: B fix+test -> red/green check -> merge
3b: B fix+test -> red/green check -> fresh read
      (few min) -> merge
3c: B -> A fixes (15-18 min) -> B re-checks -> merge
```

How to choose: 3b is the safe middle. Pick 3a only if you accept that a wrong test can pass unseen.

Pitfalls avoided: 3a avoids any extra step. 3b avoids a same-session reviewer passing its own wrong test. 3c avoids any new risk. A rule you set on 2026-10-02 also said B must not become the builder. 3a and 3b relax that rule for pairs only.

Steers: who repairs pairs (pair-repair), what accepts B's fix (pair-repair), whether the commands need a new read step (pair-repair).

### 4 · How far may the change reach?

The change lives in two skills (check-issue's repair rules and implement-issue's fix rules). The akrogon command also counts each trip to A (`src/phase.ts` adds 1 to `fix_rounds`). In heavy-out, B also took over a model's recorded choice, which is a different exception.

Research: better-than-training · `src/phase.ts` (fix_rounds counting) and installed check-issue `## check.repair`, read 2026-12-06 by C and A · the command counts trips, so a skill-only change leaves the counts wrong · made 4b the default.

- **4a** Skills only. Smallest change. The trip counter and scoreboard stop matching what happened.
- **4b (recommended)** Skills, plus the command code that counts and routes the trip. Pairs only. The counts stay true.
- **4c** Same as 4b, plus mixed hand-backs (a pair plus a recorded model choice, like heavy-out). Saves more trips, and it reopens a rule meant to keep a model's own choice away from the reviewer.

```
affects 2 decisions in 1 chart
4a: skills
4b: skills + command counting        (pairs only)
4c: skills + command counting        (pairs + mixed)
```

Pitfalls avoided: 4a avoids touching code. 4b avoids wrong trip counts. 4c avoids a trip whenever a pair comes with another small item.

Steers: which files change (pair-repair), whether mixed hand-backs move (pair-repair).

### 5 · Which repos get it first, and what happens to leaves already in progress?

A skill change reaches every repo at the next release. Framework has 12 leaves in progress right now, and their reviews already list what goes to A.

Research: better-than-training · `akrogon status` in framework, read 2026-12-06 by C · 12 leaves mid-flight, one already overridden · made "in-progress leaves finish under the old rule" part of every option.

- **5a (recommended, matches your last "akrogon first")** Akrogon first as the trial, then every repo once the trial passes. In-progress leaves keep their written lists.
- **5b** Every repo at the next release. Fastest, and a bad rule hits framework's busy queue at once.

```
affects 1 decision in 1 chart
5a: akrogon trial -> passes -> all repos
5b: all repos at next release
```

Pitfalls avoided: 5a avoids a bad rule landing on 12 busy framework leaves. 5b avoids running two rules side by side for days.

Steers: the rollout (pair-repair).

Reply `1a 2b 3b 4b 5a`, or a numbered free-text answer.

Challenge check
- D: "self-bias" has two meanings, B preferring its own work and B making the same mistake twice. Only a test B did not shape catches the second. 3b addresses it with a fresh reader. 2c catches it with hidden tests.
- B: a quick read is much cheaper than a repair (B's re-check leg is a median 2 minutes, A's repair 15), so 3b keeps most of the saving. The October chart rejected this middle step as "needs a new route", and that cost is real.
- C: only hand-backs that hold just a pair skip the trip. Mixed ones still go to A unless 4c. The pair share is disputed (1 in 8 files against up to 3 in 4 blocks), and the first map step must count it by event.
- A: the October "revisit 2026-10-28 if B-repaired leaves show escaped defects" check has no record of running. The trial in 2b and 2c must have a named owner and date.

## Findings

Research returns: `slots/signposts-research-B.md`, `slots/signposts-research-C.md`, `slots/signposts-research-D.md`. A's counts: `issues/log.jsonl` across akrogon, framework, lens, blepsis, herdr-setup since 2026-09-06 (check.repair to check.fix: akrogon 127, framework 787; check.fix visit median 9 and 7 min). Pair rule date: dd61e865, 2026-11-23. Source check by a web-fetch agent 2026-12-06: arXiv 2611.21176, 2611.02207, 2603.04582, 2604.06996, 2609.28614, 2611.16289, 2608.18091, Anthropic harness-design and Cursor Bugbot Autofix all exist. 2611.21176 compares different configurations (77.1% vs 88.8% is not a controlled A/B). 2603.04582 reports a reduced rate, not removal. 2609.28614's 40.5% holds under detailed feedback only. 2611.16289 does not say the shortcuts pass checks.

## Revised round 2026-12-07

Operator 2026-12-07 widened the question (INTAKE.md `## Source: operator 2026-12-07`). Second research exchange: `slots/architecture-brief.md`, returns `slots/architecture-B.md`, `-C.md`, `-D.md`. A's own count: `issues/log.jsonl`, merged leaves implemented since 2026-11-23, framework 190 (check.fix 20.8% of implement-to-merged wall, review loop 40.5%), akrogon 42.

New question printed first, P (design): P1 keep today, B's hand-back carries a replayable failing input (D O1); P2 B repairs pairs too, recommended (B C1, C C1 part); P3 P2 plus review and repair merged into one step and a 2-round cap (C C1); P4 B writes the tests before A builds (C C2); P5 A makes every fix, B only reviews (D O2).
Changed recommendations: Q2 2c (B's replay design: past pairs, B repairs alone, A's shipped tests as the proof B did not write); Q3 3d added and recommended (the replay decides: no reader if B's replays pass as often as A's first repairs, else 3b).
Side findings, not this chart: A's blind review catches 1.8% (framework) and 0% (akrogon) and still runs in 10 repos on `implement: subagents` (C); a cheaper reviewer model loses 6-15 F1 points (B, Qodo) and cheap-model routing predictors reach AUC 0.55 or less (D, Azman).
Disagreements: C counts empty B repair wakes (57.7%) as waste; D measured the wake wait at a median 5-8 s, so merging review and repair saves little time (A agrees with D). B wants no reader on B's repairs; C and D want an independent look; B's own sample shows re-checks catch defects that repairs introduced (14 of 79 fw Fixes).

## Taken

Operator, 2026-12-07 (verbatim):

> P2 1a 2c 3d 4b 5a,

Account: design P2, B repairs every Fix except a locked brief or design change, a new or widened live action and a recorded model choice (about 70% of A trips removed by B's keyword count, low confidence). 1a: fewer escaped bugs ranks first, time second. 2c: before the rule changes, a paid replay of about 20 past pairs A repaired, B repairing alone from the same reviewed head, scored by the tests A's shipped repair carried (a proof B did not write), under the standing grant of 2026-11-23. 3d: the replay decides the reader: no added reader if B's replay repairs pass as often as A's first repairs passed re-check, else a fresh reader per B pair repair. 4b: skills plus the command code that counts and routes the trip; the recorded-model-choice exception stays with A. 5a: akrogon first as the trial, every repo once it passes; in-flight leaves keep their written lists. Foreclosed: P1, P3 (merged review and repair, round cap), P4 (B writes tests first), P5 (A makes every fix); 2a, 2b alone; 4a, 4c; 5b. The 2026-10-02 seat-role-swap lock is relaxed for this chart by the choice of P2.

Correction, operator 2026-12-07 after handoff: 5a is replaced by "We'll run it everywhere immediately" with the log kept for a two-week reading (verbatim and account in forks/trial.md).

## Needs

- none needing an answer. Paid replay runs (2c) are covered by the standing grant of 2026-11-23. Keys and accounts: none new.
