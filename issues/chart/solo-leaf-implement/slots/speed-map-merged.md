# Lifecycle speed map, merged (A from speed-map-A, B, C, D)

Outside sources are as each slot cited them; A did not open them.

## Where it goes

- M1. Planning is the bottleneck: median 25–27 min of 37–40 to first review end, 52–56% of A's cache-weighted cost, on pi and in the same direction on Claude run 1 (C, D: fresh tally 6.1 min plan against 1.5 implement). (A,B,C,D)
- M2. Planning time is model time; tool runs take under 1% (89 s to 4.7 min over ten leaves). Cuts must reduce model output or turns. (A,B,C,D)
- M3. Plan output is about 45k tokens; plan.md itself is under a tenth of it (B T3). Thinking is the largest block (A A3, B T3). So plan-prose cuts are a smaller time lever than A first put it (A A4 corrected by B T3). (A,B)
- M4. The violation proof inside planning (plan-issue `## plan.synthesis`: build product code, break it, revert, discard) is the largest single ceremony: 9–10 run-checks per plan, 4.5–7.5 of them violation or red runs, 3–4.5 throwaway product-source writes (B T6); 201 turns and 11–13% of plan cost (C); 18% of planning thought by keyword (B T5). It also provoked a forbidden `git stash` (C). (B,C,D)
- M5. Long turns lose the prompt cache: 53 of 54 turns following a turn of 290 s or more read nothing from cache; 3–4 misses per plan re-bill 106–136k input, 13–25% of plan cost (B T4). Cache lifetime is a provider setting, so the trend holds wherever the cache is short. (B)
- M6. A's own review costs 18–20% of A's cost and about 15% of wall time; A trails B on 10 of 10 fresh leaves (6.7 against 2.7 min). It found 0 Fixes on fresh (C) and 3 in 29 leaves overall, all warm, against 30 from B (B C2). (B,C)
- M7. Reading and searching take about a quarter of plan time (C: 23.8%), part of it locating config and skill paths A could be given (D A3). (A,C,D)
- M8. About one minute of dead time before each of the implement and review prompts (B T7).

## The docs misses

- M9. Warm and fresh failed different docs hidden tests (warm: default path from another cwd; fresh: mixed line endings), neither from the planned skill text. Shared pattern: the planner fills a gap in the brief, writes the test that encodes its reading, and B checks code against plan and tests; nothing marks which decisions fill a gap (B §3). (A,B,C,D)

## Proposed changes (ranked by agreement, then size)

- P1. Take the violation proof out of planning. Plan writes the criterion tests and shows them red once (free: the code is missing). Options for the break: (a) at implement on real code, one edit and one revert (B); (b) only when a test adds cases to behavior that already works (C); (c) one distinct plausible-wrong-result probe where a red could mask the defect (D). Risk all name: a test that cannot fail. (B,C,D)
- P2. Drop A's own review on solo leaves; B reviews alone, with a fallback reviewer only on B error (C), or with plan.md listing each gap-filling decision under one heading for B to judge against the brief (B). Risk: loses about 3 in 29 A-only Fixes; one provider block left no second reviewer (trial anomalies). (B,C)
- P3. Terse plan.md: decisions that change behavior with their reason, criterion → test map, ordered steps with files; no restating design, no rejected-alternative essays unless choosing differently changes behavior, no pasted logs. Must still let a fresh A implement alone. (A,B,C,D)
- P4. Keep turns under the cache lifetime: write plan.md early and in parts. (B)
- P5. Give A the known read paths (config, skill, brief, design) in the phase prompt; batch independent reads. (A,C,D)
- P6. Probe planning at one effort level lower, accepted only if first-review Fixes and hidden tests hold, on two models. (A,B)

## Open between slots

- O1. Where the deliberate break goes (P1 a/b/c).
- O2. Whether A's review is dropped (P2) with or without the gap list, and what covers a blocked B. D and A did not take a side.
- O3. How much P3 saves: A expected about half of plan output; B measures plan.md under a tenth of it.

## Corrections after rebuttals (speed-rebuttal-B, C, D)

- M1: 52–56% holds for warm and fresh; sub's plan is 36–39% of its cost (B R6).
- M2: the rest of the time is inference plus provider queues, retries and transport, not pure model time; tool wait is 89 s over ten fresh leaves (D) and 4.7 min over all 30 (C).
- M4: test design is 41% of planning thought by keyword, the violation proof 18% (B R1, low confidence); P1 removes the smaller block.
- M5 disputed: on Claude run 1 no turn passed 37 s, and 75% of pi's ≥290 s turns end in a bash call, so it is a pi/provider effect, not a model-neutral one (C). Source added: Anthropic caching docs say generation time counts against the cache lifetime and price newer cache reads at 0.025–0.05× (B R5).
- M6: A was the sole `fix` verdict on 1 of 30 leaves (C); D: count distinct confirmed defects, not findings.
- M9: B and D do not hold "neither from the skill text": both texts have the planner write the tests that encode its reading, and B is told to check the brief independently but confirmed the plan (D: check-issue/SKILL.md:39,53). Sub passed the path case by its planner's choice, not through workers (B R3).
- P1 adds: batch the missing-behavior red run into one command (C: 10.7 plan checks per leaf).
- P3 is (A,C,D), not B.
- Added M10: `## plan.synthesis` (1,380 words) and lifecycle-rules (12 KB) ride along all 37 plan turns (B T8).
- Sides: O1 B (a place, b trigger), C (b), D (c). O2 B and C drop A's review with the gap list; D keeps B independent and wants a B-only trial first, assumptions beside their decision, and an unreviewed leaf held on a B block. O3 B, C, D: P3 saves little time; keep it for clarity.
