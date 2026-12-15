# How the scratch sweep reads timings

## Question

Decision record under Full autopilot. Notes batch: the shared map (issues/chart/collect-wake/slots/merged/map.md `## timings-reread`, returns h0, l6, x2, z8) and its rebuttal (map-rebuttal, h7, q4, v5), both taken blind before this fork was written; they answered exactly this question, so no second notes batch was run (recorded under Autopilot friction).

### Q1 · How does the scratch sweep get each unfinished leaf's earliest visit_start without re-reading timings.jsonl per leaf?

Research: better-than-training · src/reconcile.ts:1509-1520 and src/timing.ts:138-160 and :217 at origin/main 31464a4c (read 2026-12-14); learnings/history/2026-12-08-per-leaf-timings-reread.md (~95 ms per readTimings call on the 7.3 MB file); h7 in-memory probe (map-rebuttal) · the loop calls `readTimings(repo.root)` once per unfinished non-direct leaf inside the reconcile lock; the other `readTimings` callers (status.ts:118, timing-report.ts:244/:349, next.ts:868, deadline.ts:48) read once per call, not per leaf; `wakeRows` differs from `readTimings` on an unterminated earlier row (dropped) and on a read error (keeps cached rows), and h7 showed that can move a leaf's start later and allow a wrong delete · it removed the wakeRows swap as a safe option.
- Q1a: read `readTimings(repo.root)` at most once per repo per pass, lazily, only when the first eligible leaf of that repo (unfinished, not direct) needs it; keep today's per-leaf filter and earliest-`ts` calculation unchanged. Reason: the start each leaf gets is the same value from the same parser, so keep/delete decisions cannot change; zero reads when no candidate or no eligible leaf. Cost: a few lines in one function.
- Q1b: swap to `wakeRows(repo.root)` (cached). Reason: one existing call. Cost: different unreadable-file behaviour can move a start later and allow a wrong delete (h7 probe).
- Q1c: build a local earliest-visit map per repo before the loop. Reason: one pass over the rows. Cost: more code than Q1a and an eager read for repos with no eligible leaf.

### Carries

- Signposts (forks/signposts.md copy): 1a, 3a, 4a, 5a.
- Operator (switch-on, every handed chart): "Do not increase the amount of code if not needed, only if it's needed. I always prefer less, more elegant code than more bloat stacked on top of it."

## Findings

Merged notes and rebuttal outcomes: issues/chart/collect-wake/slots/merged/map.md (`## timings-reread`, `## Rebuttal: map-rebuttal`). The map's first leaning (wakeRows swap, h0 x2 l6) was disproven at rebuttal by h7's probe; the carried point is z8's in the smaller lazy-snapshot form. Red-before proof carried from v5 and h7: a recorded run with a scratch candidate and two or more eligible leaves shows N reads before and one after, zero with no candidate or no eligible leaf; keep/delete decisions unchanged.

No external operation: the change and its proof are local code and a local recorded run, so no charting proof applies.

Standing dissent: none left after rebuttal.

## Taken

A's pick (Full autopilot), 2026-12-14: Q1a. Decided by signpost 3a (fix at the cause, nothing the trigger does not reach) and the operator's less-code value. Rejected Q1b: h7's probe shows it can allow a wrong delete. Rejected Q1c: more code and an eager read for the same result.
