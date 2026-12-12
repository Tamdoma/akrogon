# Per-leaf timings.jsonl re-reads inside reconcileHost (2026-12-08)

## Case

Leaf `state-home-scratch/scratch-sweep` (`src/reconcile.ts:1440-1452`). When `scratch-*` candidates exist under `homePath()`, `reconcileHost` iterates `for (const repo of repos)` and `for (const leaf of inventoryOf(repo).leaves)` and calls `readTimings(repo.root)` inside the inner per-leaf loop.

## Evidence

- On `/home/ivan/Work/infra/akrogon/issues/timings.jsonl` (7.3 MB, 26,683 lines), `readTimings(root)` measured ~95 ms per call vs `wakeRows(root)` ~25 ms first call / 0 ms cached (which already skips non-`visit_start`/`prompt`/`wait` rows without Zod parsing).
- Re-reading per unfinished leaf scales O(unfinished leaves × timings file size) inside `reconcileRepos`'s global lock whenever a kept `scratch-*` folder is present.

## Abstract learning

`issues/timings.jsonl` grows to megabytes and `readTimings` JSON-parses and Zod-validates every line. Never call `readTimings(repo.root)` inside a per-leaf loop; read once per repo outside the inner loop or use `wakeRows(repo.root)` when only `visit_start`, `prompt` or `wait` rows are needed.

Report: https://github.com/Tamdoma/akrogon/issues/209
