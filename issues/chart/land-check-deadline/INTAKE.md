# Intake: land-check-deadline

## Source: operator 2026-12-06 (akrogon door t57w), decisions

Context the operator answered: A asked "D1: Open an akrogon chart for K2 and K1? (I recommend yes.) D2: Full autopilot like last night, or should I bring each decision to you? D3: ... technical-seo-spine ...".

Operator words, verbatim:

> d1 - yes | d2 full autopilot, make the best decisions (fastest, cheapest, fastest, no quality loss - or quality loss where just a little bit is acceptable for the greater good | d3 - tell it what to do there.

## Source: framework door t4vv 2026-12-06 (hc message, relayed in the operator's terminal)

> Information from the framework door (t4vv), chart issues/chart/framework-speed-wins (map: slots/map-merged.md 'For the akrogon door', and forks/speed-set.md). B, C, D measured the biggest remaining speed items as akrogon's own: K1 a land holds the repo, so seat checks wait behind it (37 h in 8.4 days; src/admission.ts:341). Use CPU weights or admit cheap/setup beside a land. K2 no deadline on land checks: the 12-06 test:satellite-network hang ran 282 min (run c482e54e) and stalled seats 17.6 h that day. K3 skip the second verify when main moved only under issues/ or learnings/ (7 of 123 attempts). K4 merge batching: 0 of 794 framework attempts since 11-01 batched more than one leaf. K5 separate idle elapsed time from verify process time in slow-merge reports. Your call on all of them; nothing here waits on you.

## Agent findings (A, 2026-12-06)

- K1 is held, not charted here: the open chart issues/chart/land-light-runs (door t126, Semi-autopilot, latest A t126) has the same outcome ("light runs stop waiting out another leaf's land run, heavy runs still wait"). The CPU-weight half already landed through chart lane-first: `systemctl --user show akrogon-land.slice -p CPUWeight` reads `CPUWeight=1000`. K1's numbers and last night's failed V1 cap trial were sent to t126 as information.
- K3, K4, K5 are recorded only. The operator's d1 named K2 and K1.
- K2: the land's verify pass has no wall deadline. `waitPass` (src/verify.ts, `async function waitPass`) loops until the pass record is not live, with no time bound. The framework run named in the source is `b940066b` (290 min, framework-speed-wins/slots/speed-set-C.md), inside land 9f130608 (2026-12-05T20:50Z to 2026-12-06T01:54Z, merged). A second long attempt: 1698f34a, satellite-content-test-audit, 07:41Z to 19:30Z 2026-12-05, red (framework issues/merge-attempts.jsonl). B's average: about 3.5 h of seat wait a week (framework-speed-wins/slots/map-B.md).
- Framework already sets a per-test bun limit for some tests. A hang in a script that is not a bun test, or between tests, is not covered by it.
