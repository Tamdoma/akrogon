# Brief: blocked-leaf-timer

## What

In `akrogon status`, a leaf whose `blocked-by` names an unmerged leaf shows `-` in TIME and no `busy` note while it waits. Owned file: `src/status.ts` (the table rows). Once the blocker merges, both show as today.

## Why

Operator 2026-12-07: "The blocked leaves shouldn't have their timer start if they're not working ... not while it's waiting for the blocked leaf ... because pair-repair-rule isn't active." `pair-repair-rule` showed `0h 28m` and `busy A 0h 28m` while it waited on `pair-repair-switch` with no terminal.

## Done-criteria

1. On the live akrogon repo, `akrogon status` prints `-` in TIME and no `busy` note for `pair-repair-rule` while `pair-repair-switch` is unmerged, and the switch leaf's row keeps its TIME and busy note. A recorded run on the head before the change shows `0h <n>m` and `busy A` for `pair-repair-rule`; the same run after shows `-` and no busy.
2. A leaf whose blockers are all merged, or that has none, shows TIME and busy exactly as before (same run: every other leaf's row is unchanged).
