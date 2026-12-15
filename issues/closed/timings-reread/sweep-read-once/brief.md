# Brief: sweep-read-once

## What

In `src/reconcile.ts` `reconcileHost`'s scratch sweep (the guard-row loop over `inventoryOf(repo).leaves`), call `readTimings(repo.root)` at most once per repo per pass, and only when that repo has a leaf that passes the existing exclusions (not `finished`, not `direct`). Each leaf's `startMs` stays the earliest `ts` of its own `visit_start` rows in its own repo's file, computed as today.

## Why

Today the loop calls `readTimings(repo.root)` once per unfinished non-direct leaf. Each call reads and schema-validates the whole multi-MB `issues/timings.jsonl` (about 95 ms per call on akrogon's 7.3 MB file) while the reconcile lock is held, so a pass with any scratch candidate holds the lock for leaves × file-size work (Tamdoma/akrogon#209, learnings/history/2026-12-08-per-leaf-timings-reread.md).

## Done-criteria

1. In one pass with at least one `scratch-*` candidate under the state home and two or more unfinished non-direct leaves in one registered repo, the scratch sweep calls `readTimings` for that repo once. On the base the same setup calls it once per such leaf (red before, quoted from a recorded run).
2. The scratch sweep calls `readTimings` for a repo zero times in a pass with no `scratch-*` candidate (the repo holding eligible leaves), and in a pass with a `scratch-*` candidate whose repo holds only finished or direct leaves (as on the base).
3. For the same timings files, the scratch sweep keeps and removes the same `scratch-*` paths as the base, including when the result depends on a second leaf's own start in the same repo and on a leaf's start in a second registered repo.
