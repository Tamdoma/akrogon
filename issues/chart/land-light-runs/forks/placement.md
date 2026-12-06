# Fork: placement

## Question

Where does a run that passed a hold run, and what does the land test decide?

## Options

- 1a Today's placement (the leaf slice, weight 100 against the land's 1000, RAM TMPDIR), if the load test's today-placement arm passes; a light slice only if it fails (B).
- 1b New `akrogon-light.slice` from the start (CPUWeight 10 or idle, group MemoryMax, disk TMPDIR) (C, D).
- 1c Per-scope CPUQuota and memory caps inside the leaf slice (C S2, A S2).

## Taken

A's pick under Semi-autopilot, 2026-12-06: 1a, decided by the test.

Reason: removing over adding. If light runs at today's placement do not hurt the land under the worst case (3 loops of the full `cheap` stage), the light slice, its install and rollback code and the slice-reader reach problem never exist. If that arm fails, the test runs the light-slice arm (CPUWeight=10, a group MemoryMax from the measured peaks, TMPDIR unchanged) and 1b is taken only if that passes; if both fail the chart is cut and today's rule stays. Rejected 1c: CPUQuota keeps a run throttled after the land ends (B), and per-scope caps have no group bound (C). Disk TMPDIR rejected: it moves load to io, which no controller here places (B, D). Standing dissent: C prefers 1b.

Correction 2026-12-06 (A's, after the final-shape check):
- A check-out run (`--holder` outside a leaf) lands directly in akrogon.slice at weight 100, so 3 load scopes give 300 against the land's 1000, the same share as 3 leaf slices (B C6).
- If 1b is taken, the leaf owns: the slice chosen at promotion returned on the admission and written to the record that guard, `end`, sweep and stop read (C); the unit file in install and rollback lists (C); reconcile's leaf-temp cleanup checking live runs of the leaf before deleting (C). The group MemoryMax comes from each load scope's `memory.peak` sampled while live in the U arm, times 3 (B C9).
