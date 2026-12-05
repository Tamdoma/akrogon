# Map rebuttal, slot B

- R1. Records verdict, line 1: "in every size band" overstates B. Clean first review at 400-1000 lines is 15% alone against 17% delegated, and akrogon alone is mixed (map-B R1, R4). Change to "equal or slightly better; akrogon alone inconclusive".
- R2. Records verdict, line 2: "open at once" is not B's measure. B counted worker sessions per leaf across the implement window (median 3, max 23, `units.py`). worker-protocol.md caps a wave at 3. Tag the at-once figure to C only.
- R3. Anthropic line: add its limit. It covers enterprise agents and gives no rule for coding agents (map-B P1).
- R4. Trial machinery: `akrogon run-check` budgets is not B's. B runs the real lifecycle with configured logins.
- R5. Trial, missing: how a wiped arm exists before the wipe code lands. B: hold dispatch, end idle A with `hc kill` and `hc rm`; the lost-seat branch restarts it. Low confidence on the hold.
- R6. Trial harness line contradicts signpost 7a. The wipe must run on all four: claude, codex, pi, agy (map-B T2).
- R7. Trial arms: one frozen plan allows only one warm arm, because a warm arm continues its own planning session. Name that arm, or use two plans.
- R8. Fork 7 is not new with the wipe. Fresh starts already write null sessions: 15 of 172 `plan.synthesis` prompt rows in `issues/timings.jsonl` (`jq 'select(.kind=="prompt" and .session==null)'`).- R9. Forks, missing: leaves in flight at release (N3), slot A effort held fixed during proof (N2), and whether the helpers kept by 3a still trip the pi limit.
- R10. "Where slots differ", line 2: B does not say settled. B says tie or better, which 1a resolves to A alone, and agrees it is not causal.
