# Intake: timings-reread

## Scope

reconcileHost reads issues/timings.jsonl once per unfinished leaf inside the scratch sweep (#209), in Tamdoma/akrogon.

## Provenance

- GitHub: Tamdoma/akrogon#209
- Operator: door session 2026-12-14, switch-on words below

## Source: Tamdoma/akrogon#209

# reconcileHost re-reads the whole timings.jsonl once per unfinished leaf in the scratch sweep

Source: Tamdoma/akrogon#209
URL: https://github.com/Tamdoma/akrogon/issues/209

Origin repo: Tamdoma/akrogon
Lesson history: learnings/history/2026-12-08-per-leaf-timings-reread.md

Unverified intake.

## Observation

Lesson "Per-leaf timings.jsonl re-reads" (2026-12-08) is still reachable. In `reconcileHost`'s scratch sweep, `src/reconcile.ts:1516` calls `readTimings(repo.root)` inside `for (const leaf of inventoryOf(repo).leaves)`, once per unfinished non-direct leaf. Each call reads and schema-validates the whole `issues/timings.jsonl` (the lesson measured about 95 ms per call on akrogon's 7.3 MB file) while the reconcile lock is held. Nothing in the suite or checks flags a `readTimings` call inside a per-leaf loop.

## Location

`src/reconcile.ts` `reconcileHost`, scratch-sweep guard rows (lines 1509-1520).

## Reproduction

Not provided (found by reading the code; the cost scales with unfinished leaves times the timings file size).

## Expected behavior

Not provided.

## Urgency

Slows each reconcile pass that has scratch candidates, holding the lock longer. No workaround known.

## Suspected cause

Agent view: the per-leaf `visit_start` lookup re-reads the repo's timings file inside the loop instead of reusing one read per repo. Files read: src/reconcile.ts 1505-1522, the lesson history file. Not inspected: other `readTimings` callers in loops. Related reports: none found (searched Tamdoma/akrogon, query "readTimings reconcile", all states, limit 8; own reports in the last two days: #208 and earlier, unrelated).

## Source: operator 2026-12-14 switch-on

Okay, I want you to chart all six. Slot B consultant will be GPT-6.3 Astra inside of the Pi harness with high effort, and slot C will be Claude Fable 5.2 high effort in Claude code. Slot D should be AGY Neon X High. Full autopilot mode. Think about it from the system's perspective. Do not overcomplicate the system. Do not increase the amount of code if not needed, only if it's needed. I always prefer less, more elegant code than more bloat stacked on top of it. When you're done with each chart, run Akrogon next and notify the watcher, which is w-akrogon tab agent

## Agent findings


Shared opening map (2026-12-14, all five session charts, consultants B C D plus A): issues/chart/collect-wake/slots/merged/map.md, this chart's section plus `## Rebuttal: map-rebuttal`, whose outcomes supersede the first pass where they differ. Signposts research: issues/chart/tier-runtime/slots/merged/signposts-research.md.
