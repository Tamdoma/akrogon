# Chart: slot-a-bench

## Destination

A paired measurement of slot A = pi devin/swe-2-1-max (effort high) against pi meta/muse-ember-1.1 (effort max) on 20 fresh tasks, each run once by each arm through the full lifecycle (40 leaves) in a throwaway tier, the run held to 120 minutes, written to REPORT.md in this chart with correctness (hidden tests), speed and slot A tokens and a correctness-first verdict that may be "inconclusive"; the operator decides the switch.

Route: lifecycle (direct not offered under autopilot); delivered as a charting measurement, no leaf

## Forks taken

- [signposts](forks/signposts.md): A's picks 1a 2a 3a 4a 5a 6a; needs none
- [bench-design](forks/bench-design.md): A's picks Q1a Q2a Q3a+blind audit Q4 10/arm 40-min cap Q5 A-active, conditional switch Q6a Q7a (B dissent on concurrency)

## Open forks


## Fog

## Off route

- Switching slot A in ~/.akrogon/config.yaml: the operator's call after the report (signposts 6a).
- A third arm (SWE at max effort): does not fit 120 minutes (signposts 3a); the report names the effort asymmetry.
- Public benchmark tasks and replayed akrogon leaves (signposts 4a).
- Running bench leaves in the akrogon repo or its origin (signposts 5a).

## Map findings

- Agree (A,B,C): paired tasks, hidden tests outside the repos, final merged pass primary with A-only pass reported, separate tier, door-only measurement, interleaved start order, timeouts count as fails, 20 pairs show only large gaps.
- Tier defaults differ from production (C): tests/e2e/tier.ts writes `checks: {test: 'true'}` and no implement route (default subagents, src/config.ts:81); bench must set inline and a real check.
- Codex trust dialog in new repos (B): tests/e2e/kinds.e2e.ts:35-40; answer once per bench repo root, prove in pilot.
- No seat kill timeout (B): STALL_MS notice only (src/next.ts:228,285-294); fix_rounds 12 (issues/config.yaml:4); driver must enforce a per-leaf cap.
- worktreeStore ignores AKROGON_HOME (B): src/config.ts:390-399; set worktree_root.
- Broadcast schedules a B turn after merge (B): issues/config.yaml:17-20; bench repos carry none.
- chart-usage.ts requires `usage.reasoning` on pi records (B): devin/swe-2-1-max never emits it (0/4,177 local records); bench extractor treats it as optional. Recorded only for chart-usage.ts itself.
- Topology differs: per-arm repo (A,B) vs per-attempt repo (C).

## Pending steps

none

## Mode record

- mode 2026-12-09T11:08:20Z t57w /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/882441f6-4a3a-49a3-bce7-efa83a6c185d.jsonl: on full autopilot; handed slot-a-bench (operator note 2026-12-09); consultants B door-created agy gemini-4-neon high, C door-created pi openai/gpt-6.2-astra high
- mode 2026-12-09T12:42:27Z t57w /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/882441f6-4a3a-49a3-bce7-efa83a6c185d.jsonl: off: every handed chart's last marker is Closed

## Autopilot

- breach: bench-design `## Taken` was written before the final-shape check of A's added mechanisms; the check was sent right after and its result is appended under `## Taken`.
- switch-on: INTAKE.md `## Source: operator 2026-12-09 message 2`
- signposts: A, forks/signposts.md in this chart
- route: lifecycle (direct not offered under autopilot)
- recorded only: 21 flaky tests from `akrogon flaky` (2026-10-17 to 2026-10-24) and seed #198, outside the handed list
- consultant: B door-created agy gemini-4-neon high (t5z6), C door-created pi openai/gpt-6.2-astra high (t5z7); no loss
- handed off: none (delivered as a charting measurement, bench-design Q7)
- friction: codex folder-trust prompt stalled the first B seat in each bench repo (~5 min each); the $HOME trust hypothesis failed; operator confirmed the trust answer
- friction: an `hc ls` on the stopped bench session restarted an empty core; stopped and its state removed
- usage: chart slot-a-bench - operator wait 48.9 min, operator turns 20; A=114843, C=10178, B=unmeasured output (agy unsupported by chart-usage.ts); outcome partial
- recorded only: chart-usage.ts treats every devin/swe-2-1-max pi session as unmeasured (no `usage.reasoning`); not filed

## Result

REPORT.md: switch slot A to meta/muse-ember-1.1 max, correctness unproven (final 20/20 vs 16/20, all 4 gaps SWE timeouts, McNemar p=0.125); Ember faster on 16/16 joint tasks (median A 2.2 vs 12.8 min); 38% fewer output tokens.

## Left open

- none

Closed 2026-12-09
