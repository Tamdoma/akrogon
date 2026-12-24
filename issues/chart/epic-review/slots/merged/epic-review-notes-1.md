# Merged notes: epic-review-notes-1, 2026-12-24

Three notes: g6, h3, l2. No rebuttal round yet, because the operator asked for views and not for a decision round.

## Carried

- Do not build it yet. Count first (g6, l2). h3 also wants a look before a build
- Never for an owner with one leaf: 75 of 99 closed Frelm issues (g6, h3, l2)
- Only faults between leaves justify it, and nobody has counted them (g6, h3, l2)
- The end of a long epic is too late: initial-build is still open with 63 of 76 leaves merged, and a fix for its merged work already exists (g6, h3, l2)
- Not a second charting process (g6, h3, l2)
- It never reviews its own follow-up fixes (g6, h3, l2)
- First step: sort findings already on record, no new review run (g6: the about 180 serious ones, l2: the 60 traced ones)

## Positions that differ

- When: after the owner closes, once per finished issue inside an epic (g6). After closure, on the exact final commit, never on both the epic and its child issues (l2). As the last leaf of the owner (h3)
- What it does with a fault: one report per fault, the existing chart makes the fix (g6, l2). It repairs in its own leaf (h3)

## Not carried

- h3 last leaf that repairs: a leaf without a change cannot merge, `requireNonEmpty` in `src/phase.ts`, so a clean look would be stuck without new code
- h3 paid look by hand as the first step: the records answer the first question without one
- l2 a separate record keyed by owner and commit: extra moving parts, only worth weighing after the count

## Open questions

- Would a tighter plan contract remove more than any later reader? 41 of 60 traced faults start in handoff files, plan or build (g6)
- Strongest objection to waiting: about half of the watcher's faults still land with the attacker, and nobody looks after merge (g6)
