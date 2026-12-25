# Merged notes: fixer-notes-1, 2026-12-24

Notes: b9 (the door's own), f2, l2. No rebuttal yet.

## Carried

- The fixer is worth having: f2 after one more test, l2 and b9 now. Both peers changed their earlier no
- It runs before the merge, inside an ordinary leaf, not as an extra leaf and not after the issue closed (f2, l2)
- Never again for the epic (b9, f2, l2)
- Each fix needs a test that fails before and passes after, and a try on the other side. No second reviewer (f2, l2)
- Nothing found, broken off or checks red: the fixer's changes are dropped and the reviewed leaf merges as it was. It never holds a leaf (f2, l2 except for red checks)
- The attacker stays until a test shows the fixer does as well alone (b9, f2, l2)
- Test on finished multi-leaf issues with the mark set first (b9, f2, l2)

## Positions that differ

- Which leaves: every leaf (l2), or only the last leaf of an issue with several leaves (f2)
- Red checks: drop the fixer's changes (f2), or back to repair by B (l2)
- The door's leaning after reading both: the last leaf of every issue, single-leaf issues included. One rule, one run per issue, and for a single-leaf issue it is the case that was measured. No peer has checked this mix yet

## Not carried

- b9 an extra closing leaf the command adds: an empty branch is refused, a stuck one keeps the issue open for good, and dependents start before it runs (f2, l2, read in the code)
- f2 skipping single-leaf issues: drops 75 of 99 issues and the only measured case

## Open

- Minutes: median 9.2 on the leaf that gets it, above the operator's 2 to 5. Average over a leaf, or on the leaf that waits? (f2, l2)
- Two siblings that reach the merge together: the choice of the last one has to be made under the lock (f2)
- l2: the ten test leaves were picked for their faults, an ordinary leaf has fewer, so the gain there is unknown
