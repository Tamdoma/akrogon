# How finish looks up this visit's prompt row

## Question

Q1. What replaces the full `readTimings` call in `dispatchSlot`'s `finish`?

Research: tier 3 (better-than-training), own code and a free probe, src/next.ts `finish`, src/timing.ts `readTimings` and `wakeRows`, tests/seat-reset.test.ts at 6a0adadb, read 2026-12-15. `wakeRows` already holds prompt rows, parses each line once per process, and next.ts already calls it. It removed a new cache as an option.

- R1. Call `wakeRows(repo.root)` at the same point and drop the unused import. Reason: an existing reader, no new code. Cost: a valid last line with no newline is not seen.
- R2. Read once per repo and pass, and share the result. Cost: the copy goes stale after this loop's own appends, and it has to be passed down.
- R3. Make `readTimings` incremental. Cost: a larger change that reaches its other callers.
- R4. Drop the lookup. Cost: breaks the one-row-per-visit guarantee (signpost 3a).

Q2. Does this leaf retire the lesson "Per-leaf timings.jsonl re-reads"?

Research: tier 3, skills/chart-issues/lesson-rule.md `Retire`, learnings/LESSONS.md, read 2026-12-15. A line retires only when the mechanism is removed, refused loudly, or guarded.

- N1. The line stays. Cost: none.
- N2. Retire it. Cost: `readTimings` stays exported and uncached, so a new loop can repeat the mistake.
- N3. Retire it with a kept import guard. Cost: a test that guards one file of many.

### Carries

Session signposts (signposts.md `## Taken`): 2a fix at the shared cause, 3a keep recorded guarantees, 4a free proofs.

## Findings

- All four map returns picked R1 (d6, p6, v5, w1; ../../tier-no-github/slots/merged/map.md `## finish-timings`).
- No other reachable per-leaf `readTimings` call is left (map d6, v5, w1). src/reconcile.ts reads once per repo since 94fd58a9.
- The two readers differ only on a valid last line with no newline and on a read error. `appendTiming` always writes the newline. On a read error `readTimings` returns nothing, while `wakeRows` keeps the rows it holds, so the swap cannot add a duplicate there that the base avoids.
- `wakeRows` reads lines added since the last call, so it sees this pass's own appends. `akrogon prune` replaces the file by rename, and `wakeRows` then reads the new file from the start.
- Lesson line: a5 P3 and l9 2.1 defended N1 over N2 (map-rebuttal, same file). No standing dissent.

## Charting proofs

- 2026-12-15, free probe, two copies of 6a0adadb, the second with R1 applied. A throwaway bun test on the tests/seat-reset.test.ts helpers: two leaves, each with a planning claude stand-in A, then one unknown-kind line and one malformed wait line added to the ledger, then both leaves marked `reset` at stage `fallback`, then one bare `next`. Both leaves finish in that one process. Decisive lines, from the base and then from R1:
  - `RECORDED pass=0 unknownKind=2 badWait=3 rows=1,1 marks=true,true`
  - `RECORDED pass=0 unknownKind=0 badWait=1 rows=1,1 marks=true,true`
  - The same marks (planning A address) written again and `next` run again, rerun after leaf review: the same counts on each copy, still one implement prompt row per leaf, and `sameSeat=true,true` (each replacement seat kept). The first replay used the new address, which restarts the seat and proved nothing about recovery.
  `readTimings` warns for both bad lines at every call. `wakeRows` ignores the unknown kind and parses the malformed line once per process. Run through `akrogon run-check --holder <chart>/direct`. `tsc --noEmit` exits 0 with R1. Cleanup: the fixture's core and folders are removed by its own `clean`. The first two runs of the probe failed on a `zod` import and prove nothing. Limits: stand-in harness, only the `fallback` way into `finish`, no time measured.
- 2026-12-15, tests/seat-reset.test.ts and tests/timing.test.ts on the R1 copy: `32 pass, 0 fail`.

## Taken

A's picks (Full autopilot), 2026-12-15:

Q1: R1. Reason: it uses the reader that already exists for these rows and keeps the one-row guarantee (signposts 2a and 3a, standing value: less code). Rejected R2: more code and a stale copy. Rejected R3: changes callers the trigger does not reach. Rejected R4: signpost 3a.

Q2: N1. Reason: the lesson rule's stop conditions are not met, because the uncached reader can still be called in a new loop. Rejected N2 for the same reason. Rejected N3: it fails the keep rule.

No kept test: the fix is proven by a recorded run, and the one-row guarantee already has a kept test.
