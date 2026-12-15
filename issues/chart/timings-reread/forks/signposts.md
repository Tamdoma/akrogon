Copy of issues/chart/tier-runtime/forks/signposts.md (original), verbatim.

# Signposts: tier-runtime

Original. Session charts: collect-wake, tier-runtime, timings-reread, usage-agy, seat-isolation. Copies in each other chart.

## Question

Decision record under Full autopilot (A answers). Research: slots/merged/signposts-research.md (returns c6, e0, j2, w4), read 2026-12-14.

### 1 · What ranks first when charts compete for time?

Research: better-than-training · slots/merged/signposts-research.md and issues/chart/collect-wake/INTAKE.md, 2026-12-14 · the observed harms are: every door exchange can stall on a consultant's finished turn (collect-wake), paid tier runs burn their whole bound (tier-runtime), ~90 ms per leaf inside the global lock on a path that is cold today (timings-reread), partial usage numbers that gate nothing (usage-agy), two voided trial runs with no production leak (seat-isolation) · it turned a size ranking into a harm ranking.
- 1a: rank by observed harm to running work per line of code. Reason: puts the door's own stall and paid waste first. Cost: none.
- 1b: rank by smallest diff first. Reason: earliest merges. Cost: the stall keeps hitting every exchange meanwhile.

### 2 · May a chart end with no code?

Research: better-than-training · c6, e0, j2 (seat-isolation: production cross-leaf reads are legitimate and some required, lifecycle-rules.md:7; systemd scopes reject ProtectHome, probed) · a closed report with its reason is a valid end, handoff.md lists closing at review · it added "close" as a real option for seat-isolation.
- 2a: yes, when the observed harm is outside production and a zero-code or setup-level route exists, or the premise is false at origin/main; A closes the report with the evidence. Cost: the reporter's ask stays unbuilt.
- 2b: every report gets a leaf. Cost: sandbox machinery against the operator's less-code value.

### 3 · How wide is each fix?

Research: better-than-training · Drain trace rule (SKILL.md `## Drain`), c6 T6/T8, e0 tier note, j2 R1 · fixing at the shared cause removes #210, #211, #213 together; sibling callers the trigger does not reach are adjacent cleanup · it set the line between in scope and off route.
- 3a: fix at the cause and every site the same trigger reaches; remove the problem class by construction where an existing pattern in the repo already does (short runtime under the real runtime dir, no harness shim); nothing the trigger does not reach. Cost: none beyond the trace.
- 3b: patch each reported symptom where reported. Cost: three guards and a shim stay, each a future fault.

### 4 · What proof is enough before a paid run?

Research: better-than-training · lifecycle-rules.md `## Grant reuse and paid sessions`, c6/e0/j2 probes (every tier fault reproduced free) · free probes reproduce all causes; paid runs cost sessions and up to 40 min · it set free-first.
- 4a: free reproduction and recorded evidence first; a paid tier run only for a criterion whose property no free run shows; paid launches use the standing grant (3b of 2026-11-23). Cost: end-to-end paid confirmation happens only where named.
- 4b: a paid tier run for every tier chart. Cost: sessions and time for properties already shown free.

### 5 · Production code or test code?

Research: better-than-training · c6 Q1, e0 tier note, j2 T2 · the tier faults live in tests/e2e; exchange.ts has its own production defects (unchecked exit code; the collect stall) · it separated test-only causes from product causes.
- 5a: fix each cause where it lives: test-only causes in test code, product defects in product code. Cost: none.
- 5b: harden product code against test-only environments too. Cost: code for a case production never sees.

### 6 · Chart order?

Research: better-than-training · answers 1a, 2a · collect-wake hurts every exchange in this session; tier-runtime blocks paid e2e; the rest are small or likely closes · it ordered the handed list.
- 6a: collect-wake, tier-runtime, timings-reread, usage-agy, seat-isolation.
- 6b: timings-reread first for the fastest merge. Cost: the stall keeps hitting.

### 7 · Depend on undocumented behaviour of tools akrogon does not own?

Research: better-than-training · c6 Q4 and T9, /usr/bin/omarchy-agent-account-exec:42 · the omarchy dispatcher, hc's caller rule and agy's transcript format are all third-party · it set a rule for routes.
- 7a: prefer the route that avoids the dependence; when none exists (agy's transcript format, hc's wait contract), depend only on behaviour observed by a recorded probe, and parse it strictly at the boundary. Cost: some routes need a probe first.
- 7b: rely on whatever works today. Cost: silent breakage on upstream change.

## Findings

Research returns: slots/merged/signposts-research.md. No standing consultant dissent on the signposts (they asked questions, not picks). Q1 in c6, Q2 in e0 and Q5 in j2 are covered by 2 and 3.

## Taken

A's picks (Full autopilot), 2026-12-14:
1. 1a. Rejected 1b: leaves the door stall live.
2. 2a. Rejected 2b: builds machinery for a harm production has not shown.
3. 3a. Rejected 3b: keeps the fragile parts.
4. 4a. Rejected 4b: pays for what free runs show.
5. 5a. Rejected 5b: code for cases production never sees.
6. 6a. Rejected 6b: same as 1b.
7. 7a. Rejected 7b: hides third-party drift.

Account: the session prioritizes removing causes with the least code, door reliability first, and gives up building isolation and coverage nobody has needed yet. Traps avoided by the picks: guarding symptoms (3a), paying for free-provable properties (4a), product code bent to test setups (5a), host-specific substring dependence (7a).

## Needs

- none (paid launches run under the standing grant; no keys, logins, live-change grants, fixtures or secret saves foreseen)
