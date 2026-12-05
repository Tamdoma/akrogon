# Lifecycle bottlenecks map, slot B

Source: the 30 run-3 slot A sessions in `~/.pi/agent/sessions/--home-ivan-.akrogon-worktrees-tally-<arm>-<slug>--/`. Medians over 10 cases per arm, A's main session only. Cost = input + 0.1-0.25 × cache read + 4-8 × output. Scripts: `/tmp/claude-1000/s/637162472956/scratchpad/speed.py`, `/tmp/claude-1000/s/637162472956/scratchpad/agg.py`.

## 1. Where time and cost go

- T1. Per phase, warm / fresh: plan 27.1 / 25.2 min, implement 3.0 / 5.4, A's own review 5.3 / 5.6. Share of A's cost: plan 53-56%, implement 22-26%, A's review 18-20%.
- T2. Planning is model time: tools take 0.1 of 25 minutes. Of 37 turns, the 3 to 3.5 longer than two minutes take 15-18 minutes and 60-70% of plan output.
- T3. Plan output is 45k tokens; `plan.md` (about 2,400 words) is under a tenth of it. Plan cost: output 38-46%, cache reads 24-40%, uncached input 18-36%.
- T4. Long turns lose the cache. 53 of 54 turns that followed a turn of 290 s or more read nothing from cache. A plan has 3-4 such misses, re-billing 106-136k input tokens: about 70% of its uncached input, 13-25% of plan cost. Warm docs (`2026-12-05T10-03-39-260Z_06bf274f-...jsonl`): the turn ending 10:17:28 ran 545 s, and the next two (10:24:37, 10:32:30) show cache read 0, input 33k and 37k.
- T5. Planning thought by keyword share (low confidence): test design 41%, red-by-violation proofs 18%, process rules 10%, plan form 8%. The 10:17:28 turn says "violation" 42 times.
- T6. A plan runs 9-10 `akrogon run-check` commands, 4.5-7.5 of them named as violation or red runs, and writes or restores product source 3-4.5 times. Warm docs: 10:35:12 `cat > .../del.ts`, 10:37:27 `rm`.
- T7. Dead time: 59 s before the implement prompt, 56 s before A's review prompt.
- T8. Standing text: `## plan.synthesis` is 1,380 words and `lifecycle-rules.md` 12 KB, carried through all 37 turns.

## 2. Needed, and ceremony

- N1. Needed: reading the code (about 5 min), decisions with reasons (fresh A implemented from them in 5.4 min), criterion tests shown red before product code. That red is free: the code is missing.
- C1. Ceremony: the violation-proof paragraph in plan-issue `## plan.synthesis` ("Before writing the criterion tests..." to "discarded before the test commit"). The planner builds product code, breaks it, and throws it away. Cutting it invites a test that cannot fail. Guard: make the break at implement, against the real code, one edit and one revert.
- C2. Ceremony: A's own review. It found 3 Fixes in 29 leaves, all warm (`grep -c '^### F' review-A.md`), against 30 from B (`forks/trial.md`, run-3 table). Cutting it loses those 3.

## 3. The docs miss

The lead is wrong on one point: on copies of both results, the hidden suite fails a different test per arm.

- Warm fails "without KV_README, docs targets the case README". `tally-warm/.../kv-del-rename-docs/plan.md:36` (D7) chose a path relative to the working directory and "Rejected resolving relative to the source file". `brief.md:17` names the path, not its base. The planner's test ran from the worktree root, so it agreed. B passed it (`review-B.md:7` "ready", `:15`).
- Fresh fails "docs replaces only the lines between the markers". `tally-fresh/.../plan.md:7` (D3) joins rows with `\n`, but the planned CRLF test expected otherwise. The implementer changed the code to fit the test (`docs.ts`: `crlf ? '\r\n' : '\n'`), and B accepted that as "an unlocked means" (`review-B.md:59`).
- Sub passed the path case by its planner's choice, not through workers: `tally-sub/.../plan.md:23` (D4) uses `import.meta.dir`, as does fresh `plan.md:10` (D6).

Pattern: the planner fills a gap in the brief and writes the test that encodes its reading, and B checks code against plan and tests. Nothing marks which decisions fill a gap.

## 4. Sources

- Anthropic prompt caching docs (no date): 5-minute default; "Time spent generating a response counts against the lifetime". This matches T4.
- Sion and April, arXiv 2610.28667, 2026-10-16: a fresh-context verifier found more of 46 seeded faults than the builder's own tests (p = 0.006).
- Böckeler, martinfowler.com (older, about 2026-08): test-first in the agent loop cost 3-8.5x tokens, "no clearly discernable difference".
- Read by my helper, not by me: Sepidband et al., arXiv 2611.13241, 2026-11-09, plans without code cut tokens to 0.32-0.76x with no significant change. Egashira et al., arXiv 2610.13065, 2026-10-09, agent-written test suites score below 60% on mutation, which argues for the C1 guard.
- Nothing found: plan length measured against success, planning's share of wall time, batching tool calls.

## 5. Top 3 changes

1. Move the violation proof out of planning (C1). The planner writes `plan.md` and the criterion tests, shown red once. A deliberate break happens at implement on real code. Effect: removes about half the proof runs and the throwaway product code, and shortens the long turns. Evidence: T5, T6. Size is low confidence until rerun.
2. Replace A's own review with a gap list for B. `plan.md` lists under one heading each decision the brief does not settle, and B judges those against the brief, not the plan. Effect: aims at both docs misses, saves 18-20% of A's cost. Evidence: section 3, C2, Sion and April.
3. Keep every planning turn under the cache lifetime: write `plan.md` early and in parts, and rerun the 10 cases with planning one effort level lower under the same pass line. Effect: removes 13-25% of plan cost on any provider with a short cache life. Quality unknown until the rerun. Evidence: T2-T4.
