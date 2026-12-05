# Merged map: solo-leaf-implement

Sources: map-A.md, map-B.md, map-C.md, map-D.md. Tags name the slots whose own map holds the line.

## Records verdict

- Since 2026-10, leaves A implemented alone needed fewer repairs than delegated leaves at matched size, in every size band or level (A,B,C,D). Examples: framework mean fix_rounds 0.80 solo vs 1.19 delegated (A); 1000+ diff lines, 2.30 vs 3.30 repair passes and 16% vs 24% failed exits (B); multi-unit plans, 0.83 vs 1.08 fix_rounds (C); 0.80 vs 1.15 A fix visits per leaf (D).
- Delegated leaves cost about 2x the tokens and 3x the requests in the implement window, and take longer (B, C). B: 150-400 lines, 2.58M vs 5.33M tokens, 22 vs 82 requests, 3 vs 10 minutes. C: Claude large leaves 20.45M vs 38.19M tokens. A delegated leaf holds a median 3 to 4 extra sessions open at once, up to 14 (B, C). This matches the operator's subscription-limit report.
- Workers do not keep A's memory small. Main A compacted on 48% of delegated leaves vs 20% solo (B), 88% vs 72% on large Claude leaves (C).
- A enters implement already holding the planning session: median 96k to 125k tokens on pi (B), 170k on Claude with 14.5% already compacted during planning (C). This is the case for the wipe (A,B,C).
- Bias: mode was not assigned. Solo leaves were chains or single units, delegated ones broader (A,B,C,D). Token data is mostly pi on Devin models (B). Fix counts are regex and low confidence (A,B,C). No leaf ever ran `inline` and none was wiped (B,C). The cost gap is too large for the bias to explain. The quality gap is not proven causal (B,C,D).

## Practitioners (2026-09 to 2026-12)

- Anthropic Applied AI, Diane Sarkis, 2026-10-22: fold subagents into the main loop, keep one only if an eval shows the folded version is worse (B). A saw it only second-hand.
- Lyu, Yin, Zhang (UIUC), arXiv 2611.33893, 2026-11-25: +1 to 5 points at 2.6 to 3.8x cost, a single agent matches or beats at equal cost, a fresh-context single agent was ahead in the first hour in all six comparisons (A,B).
- Li et al., arXiv 2610.10263, 2026-10-07: tokens 1.4 to 3.3x, runtime up in 14 of 15 pairs, Claude Code SWE-bench Verified 83.0 to 59.0 with subagents on, top failure shared state and merge (B).
- Yuan et al., arXiv 2609.19759, 2026-09-17: code is coupled, generic multi-agent scored below single agent and cost more (B).
- VS Code docs, 2026-12-02: save the plan to a file, implement in a clean context; nested subagents multiply tokens (B).
- Polylane 2026-09, cost per PR $111 to about $18 after dropping sub-agents, other changes confounded (D). Nik van der Ploeg 2026-11: delegated summaries drop evidence; a wipe after an incomplete plan recreates the same failure (D).
- Counter voices: Mario Zechner 2026-11 says models orchestrate subagents better now (B, weak); Cursor Projects 2026-09 delegates whole tasks across a project, which matches leaves rather than splitting a leaf (D).
- Older anchors: Cognition 2026-04 "writes stay single-threaded" (B); Codex PR 17499 "clear context and implement", plan verbatim, vague plans start weaker (B).
- What flips the advice: very large from-scratch modular builds, reading-heavy work (kept by 3a), independent clean-context review (already slot B) (B,D).

## Trial (signpost 2: a fake case)

- One throwaway bun/TypeScript repo with existing code, a leaf of 2 to 3 independent parts plus one cross-part rule, hidden tests no seat sees (A,B,C,D).
- Arms: delegated, A alone warm, A alone wiped (A,B,C,D). C and B: from one frozen plan, so plan quality is held fixed (C) or two plans crossed (B).
- Measured: first-review Fixes, repair passes, parent plus child tokens and requests, wall time, peak sessions, hidden tests, plan gaps the wiped A had to fill (A,B,C,D).
- Machinery: a disposable registered repo with an isolated `AKROGON_HOME` or a local bare remote, existing logins, `akrogon run-check` budgets (B,C,D). Low confidence: whether init accepts a repo with no GitHub origin (B).
- Cannot prove: quality at n=1 (UIUC measured about 7 points run-to-run noise), large leaves, multi-leaf subscription bursts (A,B,C,D). Can prove: the cost multiple on this machine, that the wipe works on each harness, that plan.md suffices (B).
- Harness: claude opus 5.5 (current slot A) plus pi, where the limit pain is (A,B,C).

## Wipe

- Restart the seat, not /clear in place (A,B,C,D). `dispatchSlot` already ends a seat and calls `startSeat` with the phase prompt; it uses only hc kill, rm and run, and behaves the same on all four harnesses (A,B,C,D).
- Change: the plan.synthesis to implement move records a wipe due; dispatch ends an idle or done A and starts a fresh seat; the restart clears the mark and charges no attempt or lost seat (B,C,D).
- Guards: never end a working seat (B,D); never on direct leaves (A,B,C,D); a redelivery inside implement does not wipe again (B,D); crash between end and start resumes (B,C); Claude `prompt` rows may carry `session: null` right after start, fix or accept (C).
- In-place /clear rejected: per-harness keys, the prompt can land in the old conversation, pi transcript lookup keeps the old file (B,D).

## plan.md and the cut

- Under 4a the flip is one line: `implement: inline` in akrogon's issues/config.yaml; no code reads the key (B,C,D). inline already makes A repair alone in check.fix (A,B).
- plan.md must add what only planning learned: ordered steps with files, criterion and targeted test; one pattern to copy; signatures found; do-nots with reasons; branch state at plan end; a progress mark (B,C,D). No pasted code (C). Each D-decision states its reason (A).
- worker-protocol.md, brief-template.md and the delegated text stay while 11 repos run subagents (B,C,D).

## Forks

1. trial: the fake leaf, arms, harnesses, budget and the pass line set before runs (A,B,C,D).
2. verdict rule: what flips akrogon to inline given 1a (B,D).
3. wipe: mechanism, trigger record, switch per repo or always on (A,B,C,D).
4. plan: what plan-issue adds for a wiped A, for every leaf or only inline (A,B,C).
5. leaf size at charting under 5a: a chart-issues rule or none (B,C,D).
6. pilot and deletion trigger: how many real akrogon leaves, what opens the deletion chart (B,C).
7. Claude transcript tracking after restart (C).

## Where slots differ

- Trial plan: one frozen plan for all arms (C) vs two plans crossed (B) vs same inputs, independent plans (D).
- B says the records already settle quality under 1a's tie rule; D says it is a direction, not a causal estimate.
- Leaf splitting: B and C propose a charting rule; D warns extra leaves can bring back the overhead removed.

## Corrections after rebuttals (2026-12-05)

- Records line 1 becomes: solo leaves were equal or better on repairs in most bands; clean first review at 400-1000 lines was 15% solo vs 17% delegated; akrogon alone is inconclusive (B). D's figures are unmatched by size and count A fix visits; D's 4 vs 8 blocking Fixes come from reading six newest reviews per mode (D).
- Sessions: a delegated leaf spawns a median 3 to 4 worker sessions across the implement window (up to 14 C, 23 B), at most 3 at once per wave (worker-protocol.md) (B,C).
- Cost gap and compaction lines are observations, not proven causes (D). Kept as observations.
- Anthropic Sarkis 2026-10-22 covers enterprise agents and gives no coding rule (B). Added counter or neighbouring voices: Factory 2026-09-24 structured compaction, Amp 2026-05-06 compaction-first, OpenAI Agents API 2026-09-10 native Codex subagents (C).
- Trial: one planning conversation forked gives two warm arms with the same memory; copying plan.md does not copy warm memory (B,D). The wipe needs four separate disposable-seat continuity checks, one per harness, before it counts as proven (B,D). "Can prove" becomes "observes, for this run" (D).
- Wipe: agy sends its task after readiness and pi's transcript label can supersede its argv, so harness sameness is unverified until the four checks (D); check herdr-app tab re-adoption after `end()` removes the tab's only terminal and that `hc rm` finishes before `seatName` is reused (C). Null `session` rows already happen on fresh starts today, 15 of 172 plan.synthesis rows (B).
- The cut: `src/config.ts` parses `implement`, but no dispatch code branches on it (C,D). plan-issue `## plan.synthesis` still demands waves under inline, and implement-issue needs explicit text keeping read-only helpers (C,D).
- Forks added: leaves in flight at release (N3), slot A effort held fixed during proof (N2), whether kept helpers still trip the pi limit (B).
