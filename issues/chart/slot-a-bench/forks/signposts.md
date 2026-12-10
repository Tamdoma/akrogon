# Signposts: slot-a-bench

Original: this chart (slot-a-bench), the only chart of the session.

## Question

This round sets what "better" means for the slot A switch test, how long it may run, what kind of test it is, where it runs and what the session delivers. It covers 1 chart (slot-a-bench). Nothing from earlier sessions stays in force. The needs sheet holds 0 operator rows.

### 1 · When the two models disagree, what wins: correctness, speed or tokens?

You listed "precision, speed, and the tokens". The verdict must order them when one model is more correct but slower or costlier.

Research: better-than-training · Anthropic "Demystifying evals for AI agents", read 2026-12-09 (B) · grade repo end-states, never self-reports · made correctness the first gate. practitioner · Aider leaderboard method, read 2026-12-09 (B, C) · reports pass rate and cost side by side · kept tokens as a reported column, not a tiebreak formula.

- **1a (recommended)** Correctness first, speed second, tokens third. A model that passes more hidden tests wins unless the gap is within noise. Then speed decides, then tokens. Leads to: a verdict you can act on for production. Undo cost: none, it only orders the report.
- **1b** All three weighed equally. Leads to: a combined judgment that can pick a faster model that breaks more often.
- **1c** Tokens (cost) first. Leads to: the cheapest model wins even if it fails more.

```
affects 2 decisions in 1 chart
1a  correct? -> faster? -> fewer tokens?  -> verdict
1b  correct + fast + tokens, weighed together -> verdict
1c  fewer tokens? -> correct? -> faster?  -> verdict
```

How to choose: 1a is safe for a production seat. Pick 1c only if spend is the binding limit.

Pitfalls avoided: 1a avoids shipping a model that is fast but wrong. 1b avoids one metric hiding the others. 1c avoids a cost blowout.

Steers: verdict rule (slot-a-bench), report layout (slot-a-bench).

### 2 · What does the 1–2 hour limit cover?

- **2a (recommended)** The test run itself: from the first test leaf starting to the last one ending, at most 2 hours, with a hard stop. Building the test setup is extra. Leads to: tasks sized so 40 leaves fit in 2 hours.
- **2b** The whole session, including building the setup. Leads to: far fewer or smaller tests.

```
affects 3 decisions in 1 chart
2a  [build setup ~?min] [pilot] [=== run <=120 min ===] [report]
2b  [====== everything <=120 min ======]
```

Pitfalls avoided: 2a avoids a test too small to show anything. 2b avoids an open-ended session.

Steers: task size (slot-a-bench), concurrency (slot-a-bench), per-leaf timeout (slot-a-bench).

### 3 · Which two setups are compared?

- **3a (recommended)** What you would actually run: SWE 2.1 Max at effort high (today's setting) against Muse Ember 1.1 at effort max. Leads to: a direct answer to "should I switch". Cost: if Ember wins, some of the gain may come from more thinking.
- **3b** Both at max effort. Leads to: a fair model-to-model test, but not today's setup.
- **3c** Three setups (SWE high, SWE max, Ember max). Leads to: 60 leaves, does not fit 2 hours.

```
affects 2 decisions in 1 chart
3a  SWE/high  vs  Ember/max
3b  SWE/max   vs  Ember/max
3c  SWE/high  vs  SWE/max  vs  Ember/max
```

Pitfalls avoided: 3a avoids testing a setup nobody runs. 3b avoids crediting effort to the model. 3c avoids both, at the cost of time.

Steers: arm configs (slot-a-bench), report labels (slot-a-bench).

### 4 · What kind of tasks?

- **4a (recommended)** 20 fresh, private, small-to-medium coding tasks written for this test, each with hidden tests and a reference solution, sized for 10–20 minute leaves. Leads to: a result about short leaves, labelled so. Cost: says little about 60-minute akrogon leaves.
- **4b** Replay 20 past akrogon leaves from their old commits. Leads to: realistic tasks, but median 62 min each and solutions visible in history; does not fit 2 hours.
- **4c** Public benchmark tasks. Leads to: possible memorized answers.

```
affects 3 decisions in 1 chart
4a  new repo + 20 new tasks + hidden tests  (short leaves)
4b  akrogon @ old commit + past brief        (long leaves)
4c  public task + public tests               (maybe memorized)
```

Pitfalls avoided: 4a avoids memorized answers and history leaks. 4b avoids unrealistic tasks. 4c avoids authoring time.

Steers: task set (slot-a-bench), hidden tests (slot-a-bench), report caveat (slot-a-bench).

### 5 · Where do the test leaves run?

- **5a (recommended)** A fully separate throwaway setup: its own hc session, own akrogon state home and repos with local remotes, built from the existing e2e tier code, removed after. Leads to: nothing touches akrogon's main, your machine config or your listener.
- **5b** Register the test repos in your normal akrogon home for the run, remove after. Leads to: simpler start, but your real listener and capacity limit share the run.

```
affects 2 decisions in 1 chart
5a  tier hc session -> tier home -> bench repos -> local bare remotes
5b  your hc + ~/.akrogon -> bench repos -> local bare remotes
```

Pitfalls avoided: 5a avoids touching your real setup. 5b avoids building the tier wiring.

Steers: setup (slot-a-bench), charting proof pilot (slot-a-bench).

### 6 · What does this session deliver?

- **6a (recommended)** A comparison report with the measured numbers and a recommendation. You decide the switch. Leads to: no config change by the door.
- **6b** The report, and the door switches slot A if the winner is clear. Leads to: a machine config change you did not review.

```
affects 1 decision in 1 chart
6a  run -> report -> you switch (or not)
6b  run -> report -> door edits ~/.akrogon/config.yaml
```

Pitfalls avoided: 6a avoids an unreviewed production change. 6b avoids a manual step.

Steers: deliverable (slot-a-bench).

Reply `1a 2a 3a 4a 5a 6a`, or a numbered free-text answer.

Challenge check: a practitioner would challenge 4a: short tasks may rank the models differently than long akrogon leaves (METR, B and C). And 20 pairs only reveal large correctness gaps (C: 4–0 exclusive wins gives p=.125, 6–0 gives p=.031), so the report must allow "inconclusive".

## Findings

- Research returns: slots/research-B.md, slots/research-C.md (2026-12-09).

## Taken

A's picks under Full autopilot (operator words: "Full autopilot mode, no signposts"), not operator answers:

- 1a: the operator listed "precision, speed, and the tokens" in that order. Avoids shipping a fast but wrong model.
- 2a: the operator's limit is about the tests ("I don't want it to last for more than one or two hours max"). Avoids a test too small to show anything.
- 3a: the operator named "SWE 2.1 Max" as today's default and "Muse Ember 1.1 Max effort" as the contender. Avoids testing a setup nobody runs.
- 4a: only option that fits 2a. Avoids memorized answers and history leaks.
- 5a: removing over adding: no machine change, existing tier code. Avoids touching the real setup.
- 6a: operator: "Then we will do the comparison and see which one is better." Avoids an unreviewed production change.

Account: the session prioritizes a correctness-first paired comparison of the deployed setups inside a 2-hour run, and gives up realism on long leaves and power to separate close models.

## Needs

none (paid seat sessions run under the standing 3b grant on the logged-in pi and codex accounts; no keys, accounts or outside writes)
