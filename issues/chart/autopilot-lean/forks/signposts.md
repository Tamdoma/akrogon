# Signposts: autopilot-lean

Original. Session of 2026-12-12 (door t65r). Charts: autopilot-lean.

## Question

This round sets the direction for one chart, autopilot-lean: making Semi-autopilot and Full autopilot spend fewer tokens without losing quality. It settles what "no quality lost" protects, which cost goes first, which earlier promises may be reopened, what a round looks like when nobody reads it live, how we prove nothing got worse, and whether No autopilot may change. One finding first, because it challenges the starting idea: the files are not where the tokens go. On the last three autopilot charts the main assistant (A, the session that runs the door and writes every record) re-read its whole conversation on every step, 52 to 83 steps at 174,000 to 231,000 tokens each, while everything it wrote was 46,000 to 89,000 tokens. What stays in force: your values (simplest wins, removing beats adding, price beside quality), the standing money rule (paid runs need no approval), and this chart writes only in akrogon. The needs sheet has 0 rows.

### 1 · When you say "no quality lost", what must stay?

Quality could mean the thinking (independent consultant opinions, the challenge round, the fresh review of the finished contracts, the proofs, and each pick written with its reason and what it rejected) or every file and format the door writes today. On the last four autopilot charts the fresh contract review found 43 real problems and all 43 were fixed before handoff, and an earlier count showed 78 of 81 challenge rounds raised a real disagreement, so the consultant steps are doing work (slots/merged/signposts-research.md P7).

Research: practitioner · Walden Yan, Cognition, "Multi-Agents: What's Actually Working", https://cognition.ai/blog/multi-agents-working, read 2026-12-12 · what works is one writer plus reviewers in a clean context; the reviewer catches what the writer cannot see · made the consultant steps the part this option keeps.

- **1a (recommended)** Keep the thinking, free the paperwork. Every consultant read, challenge and fresh review stays, every proof stays, and every pick keeps its reason, rejected options and dissent. Text written only for an operator who is not there, and mechanical steps, may shrink or move into scripts. Later, autopilot charts read like today's charts minus formatting nobody read.
- **1b** Keep every step and every file as it is, and only make each one cheaper to run. Safe, but leaves the largest costs (P2, P3) mostly in place.
- **1c** Also allow merging or dropping consultant steps when a paid replay of a past chart shows the same problems still get caught. Bigger savings possible. Cost: paid replays, and a step dropped on one replay can miss a problem the replay did not contain. Undoing it later means putting the steps back in the skill.

```
affects 5 decisions in 1 chart
            1a          1b          1c
map+challenge  keep     keep        may merge
fork notes     keep     keep        may merge
fresh review   keep     keep        may merge
pick+reason    keep     keep        keep
round format   shrink   keep        shrink
plumbing       script   script      script
```

How to choose: 1a is the safe pick. Pick 1c only if you accept paying for replays and a small chance of a missed catch.

Pitfalls avoided:
- 1a: losing a catch the fresh review makes today.
- 1b: keeping tokens spent on text nobody reads.
- 1c: keeping steps that a replay shows add nothing.

Steers: autopilot-lean: round shape under autopilot, Full autopilot signposts round, consultant passes, which chart records stay, plumbing scripts.

### 2 · Which cost do we cut first?

You named the files. The measurements point elsewhere. The biggest line is A carrying a large conversation into every step: when you hand a new chart to an A session that already ran one, it starts on the old chart's whole history (codex-worktree-guard started at 302,000 tokens and spent about 11 million of its 17.9 million on that), and the skill's own 167 KB of rules make up about half of what a fresh A reads before doing any work. Next come small mechanical steps (waiting for each consultant, writing near-identical brief files, looking up transcripts), each one a full re-read. Written rounds and files are the smallest layer.

Research: better-than-training · issues/chart/codex-worktree-guard/USAGE.md and deferred-triggers/USAGE.md line 10 (same A transcript in both), read 2026-12-12 · the second chart inherited the first chart's context · put carried context first.

- **2a (recommended)** Carried context first, then fewer steps, then written text. A starts each new autopilot chart from a clean conversation, loads only the rules autopilot uses, and a script does the waiting and brief writing in one step. Biggest saving for the same quality.
- **2b** Written text first, the files and rounds you named. Quick to do. Cost: the measured share is small, because the fork rounds are already mostly not written in practice (P5).

```
affects 5 decisions in 1 chart
2a  clean start ─► smaller rule load ─► script plumbing ─► text
     (~11M)          (~half of reads)     (25-45% of steps)
2b  text ─► files ─► (stop)
     (signposts ~5k out, copies)
```

How to choose: 2a is the safe pick for savings. Pick 2b only if a quick visible change matters more than size of saving.

Pitfalls avoided:
- 2a: polishing the smallest cost while the biggest stays.
- 2b: a long chart before any saving lands.

Steers: autopilot-lean: A reset at chart start, which rules A loads, plumbing scripts, round shape under autopilot, leaf order.

### 3 · Which earlier promises may this chart reopen?

Earlier charts locked several rules: "every blind step stays" and "no prose caps" and a reset of A "never at session end" (door-cost, 2026-10-26), relabelling every consultant batch (blind-merge, 2026-12-12), "we should not omit any elements" of a round (round-rewrites), and autopilot "runs every step it runs today". Relabelling means hiding which consultant wrote which note, so A judges the notes and not their author. The reset lock is what lets a new autopilot chart start on the old one's history.

Research: better-than-training · issues/chart/door-cost/forks/carry-rules.md:21, read 2026-12-12 · the reset lock was written for attended doors and says "never at session end" · made reopening it a separate option part.

- **3a (recommended)** Reopen only two: the round-format lock for rounds A answers itself, and the reset timing so A starts clean when a new autopilot pass begins. Blind steps, relabelling and no prose caps stay locked.
- **3b** Also reopen relabelling and merged notes for autopilot batches. Saves a few thousand tokens per chart. Cost: the grading record locked two days ago goes away for autopilot charts.
- **3c** Every earlier lock is open when evidence supports a change. Widest room. Cost: settled questions come back as forks.

```
affects 4 decisions in 1 chart
lock                     3a      3b      3c
round format (A answers) open    open    open
reset at pass start      open    open    open
relabel + merged notes   locked  open    open
every blind step         locked  locked  open
no prose caps            locked  locked  open
```

How to choose: 3a is the safe pick. Pick 3b only if you no longer plan to grade autopilot consultants.

Pitfalls avoided:
- 3a: re-arguing two-day-old decisions.
- 3b: keeping a record only a grader reads.
- 3c: a cheap rule kept only because it was once locked.

Steers: autopilot-lean: round shape under autopilot, A reset at chart start, which chart records stay, consultant passes.

### 4 · When A answers a round itself, what does it write?

Today the rule says A writes every round in full, with drawings, the plain-words rewrite and the challenge check, then answers it. In practice A already skipped that for fork rounds on the last three charts, and nothing recorded the gap. The signposts round under Full autopilot is still written in full (about 12 KB, six drawings) and copied into every chart.

Research: practitioner · Anthropic Applied AI, "Effective context engineering for AI agents", https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents, read 2026-12-12 · keep the smallest set of high-signal tokens; everything written stays in context for every later step · made the decision record the kept part.

- **4a (recommended)** The round's format follows its reader. When A answers, it writes a decision record: the question, each option with its reason and cost, the evidence lines, the pick, the rejected options and any consultant dissent. No drawings, no rewrite, no challenge check. When you answer (No autopilot, and the signposts under Semi-autopilot), the full round stays. The rule then matches what A already does for forks, and the Full autopilot signposts shrink too.
- **4b** Keep the full format everywhere and record today's gap as a breach to fix. Costs more tokens than today.

```
affects 3 decisions in 1 chart
4a  fork, A answers:   question, options, evidence,
                       pick, rejected, dissent
    you answer:        full round with drawings
4b  every round:       full round with drawings
                       + breach line for past gap
```

How to choose: 4a is the safe pick. Pick 4b only if you plan to read full autopilot rounds after a pass.

Pitfalls avoided:
- 4a: a rule A already does not follow.
- 4b: a pick you cannot audit later.

Steers: autopilot-lean: round shape under autopilot, Full autopilot signposts round, autopilot handoff review record.

### 5 · How do we prove nothing got worse?

Checking "quality" needs a judgment, not a count: the skill forbids a number standing in for a model's judgment. Free checks can show every required part is still written. A paid replay would run a past chart under the new rules so a reviewer can compare picks and contracts. Earlier session pick (codex-worktree-guard 5a): free proofs at charting, plus a paid run only where the leaf's behavior needs one.

Research: practitioner · Prithvi Rajasekaran, Anthropic, "Harness design for long-running application development", https://www.anthropic.com/engineering/harness-design-long-running-apps, read 2026-12-12 · cutting many parts at once failed; they removed one part at a time and reviewed each · made one leaf per cut part of the recommended option.

- **5a (recommended)** Free proofs at charting, each leaf's own tests, one leaf per cut so each can be judged alone, and a waiting step after landing: the next autopilot chart's usage compared with the 2026-12-12 charts, and a reviewer reads its picks and fresh-review findings for anything dropped. No paid replay.
- **5b** 5a plus one paid replay of a 2026-12-12 chart under the new rules, compared by a reviewer before handoff. Stronger evidence. Cost: a paid multi-seat run and about an hour.

```
affects 2 decisions in 1 chart
5a  charting ─► leaves (free tests) ─► land ─► next
    autopilot chart: usage + reviewer read
5b  charting ─► paid replay ─► reviewer compare
    ─► leaves ─► land ─► next chart reading
```

How to choose: 5a is the safe pick when every consultant step stays (1a). Pick 5b if you pick 1c.

Pitfalls avoided:
- 5a: paying to prove a change that removes no thinking step.
- 5b: a dropped step found only after it missed something.

Steers: autopilot-lean: proof per leaf, waiting step after landing.

### 6 · May No autopilot change along the way?

You asked only about autopilot. Some savings need shared files: for A to load less, the rules only No autopilot uses (direct route, round drawings, plain-words rewrite) would move into their own file. No autopilot would then read the same rules from a different place.

Research: better-than-training · skills/chart-issues/assets/questions.md, round-shape paragraph, read 2026-12-12 · "the same rule holds in autopilot rounds" ties both modes to one text · made a file split the only way to slim autopilot's load.

- **6a (recommended)** No autopilot keeps its exact behavior. Shared files may be split so autopilot loads less, as long as No autopilot still reads every rule it reads today.
- **6b** Touch only autopilot.md and scripts. No autopilot is untouched. Cost: A keeps loading most of the 167 KB on every autopilot chart.

```
affects 3 decisions in 1 chart
6a  SKILL.md ─┬─ autopilot.md        (autopilot loads)
              └─ attended-rounds.md  (No autopilot loads)
6b  SKILL.md + questions.md + autopilot.md
              (every mode loads all)
```

How to choose: 6a is the safe pick for savings. Pick 6b if you want No autopilot's files to stay byte-for-byte.

Pitfalls avoided:
- 6a: autopilot paying to read rules it never uses.
- 6b: a No autopilot change hidden inside a cost chart.

Steers: autopilot-lean: which rules A loads, round shape under autopilot, Full autopilot signposts round.

Reply `1a 2a 3a 4a 5a 6a`, or a numbered free-text answer.

Challenge check
A practitioner could say 4a weakens the audit trail: a full round shows how the choice looked, a decision record shows only the result. The record keeps options, reasons, evidence and dissent, which is what an audit reads. One consultant ranked the mechanical steps (2a's third part) as the biggest safe lever, another ranked the carried context first; both put written text last. One consultant proposed dropping relabelling under autopilot (3b), not carried because it was locked two days ago for grading. Scaling consultant depth by chart size was proposed and not carried because it breaks "every blind step stays", unless you reopen that under 3c.

## Findings

Research exchange: slots/merged/signposts-research.md (batch signposts-research, relabelled, key slots/keys/signposts-research.b64).

## Taken

Operator reply, 2026-12-12, verbatim: "Before I even start answering, is it possible to cut the costs down even for manual mode where I'm fully involved? Are any of the things we want to implement also applicable to reducting the costs and context for all modes, and not just autopilot and semi-autopilot? Consult the consultants and challenge all of yourselves to think about this deeply so we can get the biggest gains without sacrificing the quality of the results and merges so far. I like how the system works, I just think we can trim the useless fat in token spend, context bloat and even speed if possible. We HAVE to test everything out e2e | 1a | 2a | 3a | 4a | 5a - do multiple tests, to make sure we have some statistical significance at least | 6a |"

Picks: 1a 2a 3a 4a 5a 6a, with 5a amended by the operator: everything is tested end to end, with multiple runs for at least some statistical significance (the operator's words are the source for a repeated-run count; the run count is a later fork). The round was reprinted in simpler words at the operator's request (elid) with the same questions and options.

Door's reading, open to correction: the destination widens to every mode. 6a stays binding as "No autopilot keeps what the operator sees and decides"; savings that change no operator-facing output apply to No autopilot too.

Account: the session prioritizes the history A carries and the rules it loads, then scripted mechanical steps, then autopilot-only text; it keeps every consultant step, relabelling and the full round when the operator answers, and gives up cheap proofs in favour of repeated end-to-end runs. Traps the taken routes avoid: 1a losing a catch the fresh review makes; 2a polishing the smallest cost first; 3a re-arguing new locks; 4a a rule A does not follow; 5a (amended) a saving shown on one lucky run; 6a autopilot paying for rules it never uses.

## Needs

- none (0 rows: all work is in akrogon, free proofs, paid launches under the standing grant)
