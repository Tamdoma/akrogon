Copy of issues/chart/tier-no-github/forks/signposts.md (original), verbatim.

# Signposts: tier-no-github

Original. Session charts: tier-no-github, finish-timings, docs-refresh. Copies in each other chart.

## Question

Decision record under Full autopilot (A answers). Research: slots/merged/signposts-research.md (returns n6, s8, u9), read 2026-12-15. Proposed answers: issues/chart/tier-runtime/forks/signposts.md.

### 1 · What ranks first, and in what order do the charts run?

Research: practitioner · transcript 09e74ce5 lines 290-326 and src/next.ts:868 · one chart caused a real write outside the test, one costs about 0.1 s on a rare path, one brings text up to date · it replaced the earlier order, which named other charts.
- 1a: outside harm first, then running cost, then text: tier-no-github, finish-timings, docs-refresh. Cost: the one-name fix waits for one chart.
- 1b: smallest diff first. Cost: live tiers can keep writing to the real tracker meanwhile.

### 2 · How far does a fix reach?

Research: better-than-training · tests/e2e/tier.ts, tests/e2e/watch-tier.ts, commits 421e91f0 and d01e7e20 · the trigger reaches two shared core environments, and a per-test fix was lost with its test · it put both environments in scope and left other logins as a separate choice.
- 2a: fix at the shared cause and every site the same trigger reaches, for agents following normal instructions. No sandbox against an agent that works around it. Cost: ssh, connectors and a deliberate unset stay open.
- 2b: close every operator login for tier agents. Cost: home plumbing for four harnesses, deleted once already, for channels with no observed write.

### 3 · May a fix drop a recorded guarantee to save code?

Research: better-than-training · src/next.ts:856-874, tests/seat-reset.test.ts, src/AREA.md · the prompt row is stated and tested as written once per visit · it made deletion a separate option from a reader swap.
- 3a: keep recorded guarantees; take the smallest existing mechanism that holds them. Cost: a lookup stays.
- 3b: delete the guarantee when every reader tolerates its absence. Cost: reverses a reviewed decision and a kept test for no visible gain.

### 4 · What proof is enough?

Research: better-than-training · free probes reproduce both failures; tier-runtime forks/runtime.md P1 shows core environment reaching terminals · it kept free-first.
- 4a: free recorded runs, red before and green after; no paid run; a kept test only under the keep rule. Cost: a real door's behaviour after a refusal is not observed.
- 4b: a paid door run. Cost: sessions and time for a property a free run shows.

### 5 · What may the refreshed documentation say?

Research: operator · docs-refresh/INTAKE.md · "Do not mention the cost cuts or updates themselves, just update the documentation where needed" · it fixed the voice and the writer.
- 5a: current behaviour only, checked against code and skills at head, changed only where wrong or missing; agy writes the text. Cost: pages that are already right stay as they are.
- 5b: rewrite every page. Cost: churn in correct pages and new mistakes.

## Findings

Consultants returned questions, not picks; no standing dissent. n6, s8 and u9 each asked whether the block must hold against an agent that works around it; 2 answers it.

## Taken

A's picks (Full autopilot), 2026-12-15:
1. 1a. Rejected 1b: leaves a live outside write open.
2. 2a. Rejected 2b: machinery against harm not observed, and the operator prefers less code.
3. 3a. Rejected 3b: reverses a reviewed decision for nothing a person would notice.
4. 4a. Rejected 4b: pays for what free runs show.
5. 5a. The voice and the writer are the operator's words, not A's pick. Rejected 5b: "update the documentation where needed".

Standing from the earlier record, unchanged: a test fault is fixed in test code (5a there), and undocumented tool behaviour is used only as observed by a probe (7a there). The direct route for docs-refresh is the operator's words.

Account: the session stops the outside write at its shared cause, removes a repeated read with an existing reader, and makes the text true again. Traps avoided: a fix that lives in one test (2a), a block that only looks closed (4a), text that narrates history (5a).

## Needs

- none (free proofs only; no keys, live-change grants, fixtures or secret saves foreseen; agy runs on its logged-in account under the standing grant)
