# Other ways

## Question

Is there a better way to keep serious faults out of the landed code than a paragraph in B's repair text, one that is still fast, cheap and elegant? Any part may change: who reviews, with which model, when it runs, how work is cut or built, what runs at the same time. The operator reopened this on 2026-12-23 ("I'm open on anything", INTAKE.md message 3), so A's own signpost "no new phase or seat" no longer closes an option by itself. Quality, speed and nothing crammed on top still hold.

## Findings

- 2026-12-23, from the replay scores (`direct/replay/score/`): every read of the ten reviewed heads by slot B's or slot A's model, 12 sets over all texts and efforts, together found 8 of the 17 known faults. All six medium reads together found 4, today's text twice at medium 2, today's text twice at high 6. BV-F1, FL-F2, GB-F1, MR-F1, RJ-F3, RJ-F4, SJ-F1, WR-F2 and WR-F3 were never found. For eight of those nine some review named the same code with another trigger.
- The after-merge helpers that found the 17 were Claude agents. The session that reviewed most of these leaves launched 142 of them, and the one checked (batch-verdicts) ran 90 of 91 turns on `claude-sonnet-5-6`. They had a short brief: attack one merged leaf, probe in a throwaway worktree, no full suite, report only confirmed defects, sort by five harms, plus one leaf-specific `Attack:` line. Median 6.9 minutes, 45 tool calls. Limit: the key is what they found, so it favours them.
- Production, 249 merged Frelm leaves since 2026-12-08, median minutes: implement 21.0, check.review 1.8, check.repair 14.4, merge 1.1. Of these the full check (`cheap`) takes 8.8 in implement and 7.4 in check.repair, and nothing else happens while it runs.

## Charting proofs

Marks set 2026-12-23, before any result was read:

- P4, another model and another brief on the first review. The ten fault leaves at their reviewed heads, one run each: `attack` with claude-sonnet-5-6 high, today's text with claude-sonnet-5-6 high, `attack` with gpt-6.3-astra high. `attack` is the after-merge helpers' brief made general: no leaf-specific line, no known fault named. Compared with today's text on gpt at medium (1 and 2 of 17) and high (5 and 5). Budget 30 sessions of 20 minutes, 10 at a time (`direct/replay/jobs-models-1.txt`, `run4.sh`). Reason: the smallest set that tells the model apart from the brief.
- Scored blind like the earlier rounds. What decides is the known faults found, the ones no gpt run ever found, how many leaves they sit on, minutes, and whether Fixes outside the key are real.
- A combination goes on only when it finds clearly more than today's text at high effort (5 of 17) on several leaves. Then it gets a second run, because one run per cell is chance.
- Limit: the key was found by Claude helpers, so a Claude reader starts with an advantage on it. Serious Fixes outside the key are compared too.
- P5, added before any P4 result was scored: `fact`, one consultant's paragraph in the shared `ponytail.md` with today's review text, gpt-6.3-astra medium, ten heads, one run. Budget 10 sessions of 20 minutes. It goes on only when it finds more than both earlier medium runs of today's text (1 and 2 of 17) and at least one of the nine faults no gpt or builder run ever found. Then it gets a second run.
- For every arm that goes on: its serious Fixes outside the key are checked on the code by another agent, and it is compared with the serious Fixes production's own review raised on the same heads. This keeps the key's Claude origin from choosing the winner.

Notes and positions: `slots/merged/other-ways-notes-1.md`.

### Marks tightened after the rebuttals, 2026-12-23T19:19Z

Two Sonnet reviews had been skimmed by A by then, none was scored. The changes make every mark harder, none easier.

- Every arm of P4 and P5 gets a second run now, 40 more sessions of 20 minutes. Reason: one run per cell moves by up to 2 finds by chance. Total for P4 and P5: 80 sessions.
- An arm wins when its two runs together find clearly more of the 34 than today's text at high (10), by at least 5, on at least five leaves. Quality decides first. The cheaper arm wins only when two arms are within 4 of each other.
- Beside the key: all serious Fixes are pooled per leaf, each is checked on the code by an agent that does not know who raised it, and each arm's real and wrong ones are counted. An arm that wins on the key and not on the pool has not won.
- `fact` was written with the nine never-found faults in view, so its score here may be too high.
- The winner is run once more on merged leaves outside these ten that had serious after-merge findings, against today's text. That is the fair test, because nobody tuned anything on them.
- A replay shows finding. Before anything ships, the winner also goes through the real lifecycle against today's.

### Why today's reviewer missed the nine, traced 2026-12-23T19:22Z

A separate agent traced four runs of today's text (medium twice, high twice) on the nine never-found faults, 36 cells, by targeted search in the transcripts. The reviewer's own reasoning is not in them.

- Never read the faulty lines: 0. Read them and never tried the case that breaks them: 28. Thought of the case or a close one and dropped it: 4. Had the wrong result on screen and did not call it a fault: 2. Cannot tell: 2.
- High effort made about 1.9 times the tool calls and has the same 14 of 18 "never tried" as medium.
- Three times something pointed away from the fault: the brief asked for the faulty form (FL-F2), the builder's report said the case was proven (MR-F1), the brief left out a finding the chart knew (SJ-F1).
- So the gap is which case the reviewer thinks of. More reading time alone does not close it on these nine.

### Reviews that hit the 20-minute limit, rule set 2026-12-23T19:48Z before any score was matched to a reviewer

Sonnet with today's text wrote its report and then did not end its session in some runs, so the 20-minute limit stopped it. Such a report is scored as it stands, its time counts as 20 minutes, and the number of stopped runs is shown in the table. No other kind of reviewer was stopped so far.

### The final on fresh leaves, set 2026-12-23T19:52Z before any reviewer's score was known

- Leaves: the ten of `leaves2.txt`, 21 known faults at the reviewed head (`KEY2.md`). Nobody used them to write a brief or a sentence.
- Today's text runs there once at medium (production) and once at high. The best reviewer of the first ten leaves, and any other within reach of it by the marks above, runs there once.
- Same nameless scoring, same check of every other serious Fix in the code.
- 2026-12-23T20:01Z: started-jobs, Sonnet with today's text, second run: stopped at 20 minutes with no report at all. It counts as a review that found nothing (its file in the run folder is a one-line note by A). Sonnet with today's text was stopped in 6 of 20 runs.

### Reviewer result on the first ten leaves, 2026-12-23T20:04Z

current.high is today's text on the seat model at high effort. Ten nameless reviews per leaf, two per reviewer:

    reviewer               key(run1+run2) as-nit serious-outside minor not-real unsure distinct-serious min/review stopped better-leaves key|pool
    attack.gpt-high        7+8=15  0+0  35+35=70  33+34  0+0  0+0  50  4.2  0  4up 1down | 1up 6down
    attack.sonnet-high     10+12=22  2+0  23+22=45  6+5  0+1  0+0  42  4.0  0  7up 1down | 0up 8down
    current.high           5+5=10  0+0  43+41=84  58+61  1+2  0+0  51  5.2  0  0up 0down | 0up 0down
    current.sonnet-high    7+9=16  1+1  23+28=51  33+30  0+0  0+0  42  8.2  6  5up 1down | 0up 8down
    fact.gpt-medium        1+2=3  0+0  23+23=46  40+37  0+0  1+0  28  2.5  0  1up 4down | 0up 8down

Distinct serious faults known on these leaves after the scoring: 70 (17 of the key, 53 outside it). Found by one run, both runs, and by one run together with one run of another reviewer (mean of the four pairings):

- today's text, high: 48 and 46, both 51
- attack brief on the seat model, high: 42 and 43, both 50
- attack brief on Sonnet, high: 33 and 34, both 42
- today's text on Sonnet, high: 30 and 37, both 42, stopped at 20 minutes in 6 of 20
- the `fact` paragraph at medium: 24 and 25, both 28
- today's text high and attack brief on Sonnet together: 58.5. No other pair passes 54.75.

By the marks: the attack brief on Sonnet wins on the key (22 against 10, seven leaves up, one down) and loses outside it (45 against 84), so it has not won as a replacement. The key was largely made by helpers with a brief of this kind, one of them checked as Sonnet, so the key favours it. `fact` at medium fails (3 on the key).

That the two miss different faults was seen after the names were matched. It is an idea from this data and not a proof.

### Rule for the final, set 2026-12-23T20:04Z before any fresh leaf was scored

- Fresh leaves, reviewers: today's text medium once, today's text high twice, attack brief on Sonnet high twice.
- The pair (one today's text high, one attack on Sonnet, mean of the four pairings) wins when it finds at least 10% more distinct serious faults than today's text high run twice, and more faults of KEY2. Otherwise one review at high effort is the answer.
- Both reviews of a pair run at the same time, so its minutes are those of the slower one.

### One stopped review in the final, rule tightened 2026-12-23T20:34Z before any name was opened

- mockups, today's text high, second run: stopped at 20 minutes with no report. It ran the whole test suite itself (507 s) and never got to writing. By the rule above it counts as a review that found nothing, 20 minutes.
- That favours the pair, so the pair now has to win twice: on all ten leaves with this review as nothing found, and on the nine leaves without mockups.

### Result of the final, 2026-12-23T20:36Z

70 distinct serious faults known on the ten fresh leaves after the scoring (KEY2 faults plus confirmed serious ones outside it).

    review(s)                               all ten: key / all    without mockups: key / all   median minutes
    today's text, medium, once              3 / 29                2 / 20                       2.6
    today's text, high, once (two runs)     5, 5 / 45, 33         4, 5 / 33, 33                5.9, 6.0
    attack brief on Sonnet, once (two runs) 4, 9 / 27, 33         4, 8 / 21, 26                4.7, 4.4
    today's text, high, twice               7 / 49                6 / 37
    pair, mean of four                      9.5 / 50.25           8.75 / 40.75

- The pair finds 3% more than high twice on all ten and 10% more without mockups. It had to pass 10% on both, so it lost. It does find more of the key on both.
- By the rule set before the scoring, one review at high effort is the answer. On these fresh leaves one high review finds 39 on average against 29 for one medium review, and 33 against 20 without mockups.
- A second high review adds little to the first: 37 together against 33 alone, without mockups.

## Taken

A's pick, not operator words (Full autopilot, 2026-12-23): one review by the same seat at high effort. The final's rule decided it, set before any fresh leaf was scored, with signpost Q1a (harm on the landed head) and the operator's "nothing crammed on top".

- Rejected: GPT high and Sonnet side by side. 3% more serious faults than GPT high twice on ten fresh leaves, 10% needed.
- Rejected: Sonnet alone. Fewer serious faults overall.
- Rejected: the `fact` sentence at medium. 3 of the known faults in two runs.
- Not tried: running the review during the full check. It saves minutes and finds nothing by itself.

### Finding on the pick, 2026-12-24

The final's rule counted every serious fault. The operator asks about the faults the watcher found. Counted on those alone, from the same scores, over all 20 leaves (17 + 21 = 38 faults):

| Review | first ten (17) | fresh ten (21) | all (38) |
|---|---|---|---|
| GPT high once | 5, 5 | 5, 5 | 10 |
| GPT high twice | 6 | 7 | 13 |
| Sonnet attack once | 10, 12 | 4, 9 | 14, 21 |
| GPT high and Sonnet attack (run 1 with 1, run 2 with 2) | 12, 14 | 8, 12 | 20, 26 |

- The pair finds about twice as many of the watcher's faults as GPT high, once or twice. It was dropped on the total and never run live.
- The list favours Sonnet: it holds what a GPT review missed and mostly Sonnet helpers found. So it answers "does this replace the watcher", not "which reviewer is better".
- This reading was made after the scores were open. It needs its own live run with a mark set first.

### Operator decision, 2026-12-24: repair less after the second review

"Yes, I would add that rule, 100%". After the second review B repairs only what ends in lost work, a wrong result, a leaked secret, wasted money or a stuck run, and writes the rest down. It holds if the second review ships. Text: `direct/live/arms/final/repair.md`. The fourth live run measures the version without it (`arms/after/`), so its effect is not measured there.
