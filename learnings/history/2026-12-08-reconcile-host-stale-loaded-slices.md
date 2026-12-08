# Stale loaded-slice set after stopSlice in reconcileHost (2026-12-08)

## Case

Leaf `state-home-scratch/scratch-sweep` (`src/reconcile.ts:1339-1373` vs `1432-1436`). `reconcileHost` fetches `loaded = await loadedLeafSlices()` once, stops eligible leaf slices via `await stopSlice(slice)` at line 1369, and later queries `loaded !== null && loaded.has(slice) && (await sliceHasProcess(slice))` inside the scratch sweep's `seatLive` check without recording which slices were stopped.

## Evidence

- Unlike `reconcile()` (`src/reconcile.ts:602,617,989,1250`), which maintains `stoppedSlices` and checks `!stoppedSlices.has(slice)`, `reconcileHost` leaves stopped slices in `loaded`.
- For a slice stopped earlier in the same pass, `sliceControlGroup(slice)` reads an empty `ControlGroup` and returns `null`, which `sliceHasProcess(slice)` (`src/reconcile.ts:196-200`) conservatively maps to `true`. The scratch sweep therefore sees the dead-tabbed leaf as still live for that pass and defers cleanup by one pass.

## Abstract learning

Because `sliceHasProcess` treats a missing `ControlGroup` as occupied (fail-safe), any multi-step pass that calls `stopSlice` and later queries `loaded.has(slice) && sliceHasProcess(slice)` must exclude slices stopped earlier in the same pass via a `stoppedSlices` set, just as `reconcile()` already does.
