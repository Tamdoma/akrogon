# Intake: slot-a-bench

## Scope

Compare two slot A lifecycle models, devin/swe-2-1-max (current machine default, pi, effort high) and meta/muse-ember-1.1 at max effort, over at least 20 lifecycle tests, measuring speed, correctness and tokens, within one to two hours of run time, then compare. Destination repo: akrogon (registered root /home/ivan/Work/infra/akrogon). One chart.

## Provenance

- Operator: 2026-12-09 door message 1 (t57w, /chart-issues arguments)
- Operator: 2026-12-09 door message 2 (t57w, mode switch)

## Source: operator 2026-12-09 message 1

I want to do two comparative tests because I want to switch out the slot A lifecycle model. By default, this is now SWE 2.1 Max, but now there is a contender which is Muse Ember 1.1 Max effort. I want you to do 20 tests of the lifecycle and I want you to measure the speed and the correctness and the amount of tokens produced, and then I want to compare both of them. Use slot B AGY Neon High and slot C Astra 6.2 High to create the proper testing. I want at least 20 tests, and I don't want it to last for more than one or two hours max. Then we will do the comparison and see which one is better. So remember precision, speed, and the tokens it took to complete the result.

## Source: operator 2026-12-09 message 2

Okay, I forgot to tell you, this is supposed to be autopilot mode and also spawn the consultant sub agents. Full autopilot mode, no signposts.

## Agent findings

- F1 The lifecycle has seats A and B only (src/routing.ts:15, phase table :36-49). A runs plan.synthesis, implement, check.fix; B runs check.repair; check.review is B only from round 1 or under `implement: inline`, which akrogon's issues/config.yaml sets. No slot C. The operator's second message reads "slot B" and "slot C" as door consultants: B agy gemini-4-neon high, C pi openai/gpt-6.2-astra high.
- F2 Last 37 merged akrogon leaves, plan start to merged: median 62.3 min, p90 267.2, min 18.3, max 400.7 (issues/timings.jsonl visit_start rows, includes waits). Plan median 32.7, implement 18.1, check.review 3.2. Fix rounds: 0 in 27 of 40 leaves. Machine max_active 10 counts live leaves across repos (src/next.ts:681-742); leaves waiting in merge are not counted.
- F3 Merge pushes HEAD to `<remote>:<default_branch>` (src/phase.ts:990-992), per-repo `remote`/`default_branch` (src/config.ts:76-77). Tests build temp repos with a local bare remote (tests/helpers.ts:79-94). `AKROGON_HOME` overrides the state home (src/config.ts:120-122).
- F4 No per-leaf token record exists. timings.jsonl `prompt` rows carry the seat transcript path (`session`). chart-usage.ts parses claude, codex and pi `message.usage` but only for chart seats.yaml, and excludes subagents (chart-usage.ts:118-121, 609).
- F5 Machine slot A today: pi devin/swe-2-1-max effort high (`akrogon config`). Slot B: codex gpt-6.1-sol high.
- F6 Model IDs observed 2026-12-09: `pi --list-models` lists devin/swe-2-1-max, meta/muse-ember-1.1, openai/gpt-6.2-astra; pi `--thinking` accepts max; `agy models` lists gemini-4-neon-high.
- F7 Seat front matter `slots: {a, b}` in ISSUE.md/EPIC.md overrides per leaf (src/config.ts:47-116, shapes.md), so two issues can carry different slot A models in one run.
