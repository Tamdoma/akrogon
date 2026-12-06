# Chart: merge-speed

## Destination

To be set after the operator round. Working aim: framework leaves land faster through the test-trim wave without weakening "every landed leaf passes the full merge suite on its landing base".

## Forks taken

- 2026-12-05 operator: cut leaves by function, no size or time cap, slot A alone with compaction, dependencies kept (INTAKE messages 3-7). Consultants B, C, D (slots/nocap-*, scope-*): the cap is local to framework lean-tests cut-rule 4a; chart-issues SKILL.md:55 already cuts by function; no akrogon chart needed; serial merging is not a bottleneck once leaves are cut by function. Operator: "Okay, you can send it".

## Open forks

1. E1 emergency: run `verify-lane-split` first (pause, named next when a slot frees, unpause) — asked 2026-12-05
2. Q2 land hold: light runs pass beside a land behind a static heavy fence — asked 2026-12-05; moved 2026-12-06 by the operator (door t126, reply "2a") to chart issues/chart/land-light-runs, charted there under Semi-autopilot; not asked here again
3. Q3 test-trim re-cut into family leaves — asked 2026-12-05, A recommends drop (C: `implement: inline`, jumbo audits ran 8-18 h and were retired)

## Fog

- Later multi-leaf merging (stack or speculative depth-2): recorded triggers only (B: turn wait above one land for 2 days and red at or below 10%; D: full receipt for A and A+B; B: slice memory below MemoryHigh during the two-suite probe).
- Reporting leaves: queue time vs land time (D), per-lane wall time in the slow notice (C), land cost at the cut (B).

## Verify load (asked 2026-12-05, slots/verify-load-B/C/D.md)

- One full framework verify: 2.5-2.7 CPU-hours, 11-12 min, 32-35 GiB peak; 14-16 a day (B,C,D). Land slice CPUWeight 1000 vs 20, no cpuset or quota (B,C,D).
- V1 pin the land slice to one CCD (`AllowedCPUs=8-15,24-31`) and cap lanes with the existing `TAMDOMA_VERIFY_JOBS=6`, emdash lane first (B,C; D: trial, floors only).
- V2 build each Astro/EmDash fixture once per run (57 builds in one log) (B,C,D).
- V3 per-lane cache on declared inputs, behind the approved shadow trial (B,C; D: strict inputs, benchmark first).
- V4 run framework merge verify on a second machine (D pick, C once-and-for-all, B fallback).
- Not picked: affected-only with post-merge full and auto-revert; nightly only (B,C,D).

## Off route

- Raising `max_active`; affected-only merge suite; dropping the land hold.

## Pending steps

- Sent to the framework door t4vv 2026-12-05 (slots/to-framework-door.md): re-cut test-trim by area, correct 4a in lean-tests and three lean-* charts, start deploy-cause-fixes and verify-lane-split by name. Waiting on its reply.
- Recorded, not built: land hold letting light runs pass (B: route to chart lane-first if ever done); implement-issue re-read after compaction in leaf mode (C). Revisit merging only if merge wait exceeds one land run for 2 days.

## Mode record

- 2026-12-05 No autopilot, A t57w; consultants B t5fn, C t5fp, D t5fq (restarted for this chart).

## Left open

- see Open forks
