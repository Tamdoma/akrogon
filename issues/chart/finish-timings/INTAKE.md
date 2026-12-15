# Intake: finish-timings

## Scope

`next` reads the whole timings.jsonl once per reset-finishing leaf, in Tamdoma/akrogon.

## Provenance

- GitHub: Tamdoma/akrogon#215
- Operator: door session 2026-12-15, switch-on words below

## Source: Tamdoma/akrogon#215

# next re-reads the whole timings.jsonl once per reset-finishing leaf in dispatchSlot's finish

Source: Tamdoma/akrogon#215
URL: https://github.com/Tamdoma/akrogon/issues/215

Origin repo: Tamdoma/akrogon
Lesson history: learnings/history/2026-12-08-per-leaf-timings-reread.md

Unverified intake.

## Observation

`src/next.ts` `dispatchSlot`'s closure `finish` (origin/main 31464a4c, line 868) calls `readTimings(repo.root).some(...)` to look for this visit's `prompt` row. `finish` runs once per leaf whose slot A reset finishes in a `next` pass, reached from `sweep` (`for (const leaf of ordered)`, :1456) or `refill` (`for (const { repo, leaf } of queue)`, :1435) through `dispatchLeaf` → `dispatchSlot` → `deliver` / `reopen` / the confirmed-mark branch → `finish`, under the global lock. Each call reads and schema-validates the whole `issues/timings.jsonl` (about 95 ms per call on akrogon's 7.3 MB file, per the lesson history). This is the pattern of the lesson "Per-leaf timings.jsonl re-reads"; the `reconcileHost` scratch-sweep site is handled under #209, this site is not. Nothing in the suite or checks flags a `readTimings` call under a per-leaf loop.

## Location

`src/next.ts` `dispatchSlot`, closure `finish`.

## Reproduction

Not provided (found by reading the code while charting #209, leaf review 1, 2026-12-14; the cost scales with reset-finishing leaves in one pass times the timings file size).

## Expected behavior

Not provided.

## Urgency

Adds one full timings read per reset-finishing leaf to a `next` pass while the global lock is held. Bounded by how many leaves carry a slot A reset mark (set on a non-direct leaf's move from `plan.synthesis` to `implement`). No workaround known.

## Suspected cause

Agent view: the per-leaf `prompt` row lookup reads the repo's whole timings file inside the leaf dispatch path instead of reusing one read or a narrower reader. Files read: src/next.ts 855-995 and the sweep/refill loops at :1435 and :1456, src/timing.ts `readTimings` and `wakeRows`, the lesson history file. Not inspected: whether `wakeRows` (cached, wake kinds only) gives the same answer for `prompt` rows in this lookup under read errors and unterminated rows. Related reports: Tamdoma/akrogon#209 (same pattern at the `reconcileHost` scratch-sweep site, different trigger). Searched Tamdoma/akrogon, query "readTimings next", all states, limit 8; own reports in the last two days.

## Source: operator 2026-12-15 switch-on

We need to fix the 2 Issues that just came in use the same consultants and do it on full autopilot mode. Run Akrogon next when you're done with every chart.

## Agent findings

