# Design: finish-wake-rows

## Binding decisions, verbatim

### How finish looks up this visit's prompt row (issues/chart/finish-timings/forks/reader.md)

A's picks (Full autopilot), 2026-12-15:

Q1: R1. Reason: it uses the reader that already exists for these rows and keeps the one-row guarantee (signposts 2a and 3a, standing value: less code). Rejected R2: more code and a stale copy. Rejected R3: changes callers the trigger does not reach. Rejected R4: signpost 3a.

Q2: N1. Reason: the lesson rule's stop conditions are not met, because the uncached reader can still be called in a new loop. Rejected N2 for the same reason. Rejected N3: it fails the keep rule.

No kept test: the fix is proven by a recorded run, and the one-row guarantee already has a kept test.

The options the picks name:

- R1: call `wakeRows(repo.root)` at the same point and drop the unused import.
- R2: read once per repo and pass, and share the result.
- R3: make `readTimings` incremental.
- R4: drop the lookup.
- N1: the lesson line stays. N2: retire it. N3: retire it with a kept import guard.

### Session signposts (A, issues/chart/tier-no-github/forks/signposts.md), the picks that bind this leaf

- 2a: fix at the shared cause and every site the same trigger reaches.
- 3a: keep recorded guarantees and take the smallest existing mechanism that holds them.
- 4a: free recorded runs, red before and green after. No paid run. A kept test only under the keep rule.
- Standing from the earlier record: a test fault is fixed in test code, and undocumented tool behaviour is used only as observed by a probe.
- 1a (chart order) and 5a (documentation) do not bind this leaf.

### Exclusions

- `learnings/` is not touched. The line "Per-leaf timings.jsonl re-reads (2026-12-08)" stays (N1).
- The other `readTimings` callers (`src/reconcile.ts`, `src/status.ts`, `src/verify.ts`, `src/deadline.ts`, `src/timing-report.ts`) do not read once per leaf and stay as they are.
- `src/timing.ts` is not changed.
- `finish` also calls `readLog` for the visit number. That is another file, and it stays.

## Standing design

Installed path: /home/ivan/.akrogon/releases/6a0adadb51586c622efaa8e855f0ed77b4c4bde3/skills/chart-issues/assets/standing-design.md

How its rules apply here:

- This is a fixed bug, so the proof is a recorded run, red on the base and green on the head: a throwaway `bun test` file kept outside the worktree, run from the worktree through `akrogon run-check`, never committed. No new kept test.
- The throwaway file is a `*.test.ts` file passed by its absolute path, since `tests/isolation.ts` refuses a `../` path and other names. It imports `tests/helpers.ts`, `tests/hc-fixture.ts`, `tests/setup-fixture.ts` and `src/` by the worktree's absolute path, and names `tests/seat-reset.sh` the same way.
- The helpers of tests/seat-reset.test.ts (`seatKind`, `lines`, `turnEnded`, `seatsA`, `implementPrompts`) are copied, because that file exports none. Its `raw`, `seed` and `lines` use `zod`, and a package import fails from outside the worktree. Use `readState` and `saveState` from `src/state.ts` and a plain `JSON.parse` instead. Its `isPlan` matches the slug `build` only, so the plan matcher takes each leaf's own slug.
- Setup that worked at charting: start two leaves at `plan.synthesis` with a `claude` stand-in in mode `switch`, wait until each A's planning turn ends and A is idle, and append `{"kind":"probe"}` and `{"kind":"wait"}` to `issues/timings.jsonl`, each ending in a newline. Then give each leaf `phase: implement`, `prompted: {}` and `reset: {address: <its planning A>, stage: fallback, retired: <its plan transcript>}`. One bare `next` then finishes both in one process.
- For criterion 2, write the same `reset` again on each leaf, with the planning A's address, and run `next` once more. That is what a pass stopped between the row and the mark leaves behind. A mark with the new A's address would make `reopen` end that seat and start another.
- Count the warnings on the stderr of the `next` process only. The test's own `readTimings` calls print the same warnings in the test process. The unknown-kind error text lists every valid kind, so count by the `line` field.
- The scratch sweep in `src/reconcile.ts` does one full read per repo when a `scratch-*` folder is under the state home. The fixture's home has none, and none is added.
- Why the numbers: `readTimings` warns for both lines at every call, while `wakeRows` ignores an unknown kind and parses the malformed line once per process. Other code in the pass calls `wakeRows` already, which is the base's third `wait` warning.
- The existing one-row assertions in tests/seat-reset.test.ts run in `checks` and stay green.

## Leaf architecture

Owned surface: src/next.ts, the lookup in `finish` and the import list.

States this change alters, and who relies on them:

- The rows `finish` searches. `wakeRows` returns `visit_start`, `prompt` and `wait` rows, and the condition reads only `prompt` rows, so nothing it needs is missing. The callback's `TimingEvent` parameter type still fits.
- Freshness. `wakeRows` reads the lines added since its last call, so rows appended earlier in the same pass are seen. A file replaced by `akrogon prune` is read from the start.
- A read error. `readTimings` returned no rows, so the base could write a second row. `wakeRows` keeps the rows it already holds, or returns none if it holds none.
- A valid last line with no newline is not seen by `wakeRows`. `appendTiming` always writes the newline, so no supported writer makes one.

Dependencies: none.
