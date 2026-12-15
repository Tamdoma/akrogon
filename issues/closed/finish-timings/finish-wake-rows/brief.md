# Brief: finish-wake-rows

## What

In `src/next.ts`, `dispatchSlot`'s closure `finish` looks for this visit's `prompt` row with `wakeRows(repo.root)` in place of `readTimings(repo.root)`. The condition and the place of the call stay. The `readTimings` import in that file is then unused and goes.

## Why

`finish` runs once per leaf whose slot A reset finishes in a `next` pass, under the global lock. Each call reads and checks the whole `issues/timings.jsonl` (about 95 ms on a 7.3 MB file), so the cost grows with leaves times file size (Tamdoma/akrogon#215). `wakeRows` already holds prompt rows and parses each line once per process.

## Done-criteria

1. When two leaves' slot A resets finish in one `next` pass, `finish` does no full read of `issues/timings.jsonl`. Shown, in a pass with no `scratch-*` folder under the state home, by the skipped-line warnings for two lines added to the ledger: a line of unknown kind warns 0 times and a malformed `wait` line warns once. Red on the base: 2 and 3.
2. `finish` still adds no second `prompt` row to a visit that has one. After that pass each leaf has one implement prompt row for slot A, and a second pass that finds the reset mark again drops the mark, keeps the seat that the first pass started and adds no row.
