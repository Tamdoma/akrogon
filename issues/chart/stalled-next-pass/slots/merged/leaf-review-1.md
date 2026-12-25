# Leaf review 1

Return: slots/leaf-review-1-B.md, seat B in a fresh context, 2026-12-24.

- B-F1, the folder check walks `issues/closed` again: fixed. The one listing covers both lookups, src/state.ts helpers are owned, criterion 7 uses a mixed check. Counted: 10 listings before, 1 after.
- B-F2, a selected leaf can merge before the lock: fixed. Phase is read under the lock and every completed leaf adds its dependents. New criterion 6, and the wrong design line is gone.
- B-F3, "merged leaves of all repos first" has two readings: fixed. The design says it means the roots, as today, and `sweepAll` does not change.
- B-F4, state reads do not count dispatches: fixed. The run counts calls of `dispatchLeaf` per slug and shows every leaf was reached.
- B-F5, a later phase in the same command is an owed dispatch: fixed. Criterion 1 covers the sweep and the refill with no phase change, and the design bars deduplication across the command.
