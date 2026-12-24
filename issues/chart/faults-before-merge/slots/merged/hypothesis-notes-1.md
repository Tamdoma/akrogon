# Hypothesis notes 1, merged

One return: D (`slots/hypothesis-notes-1-D.md`), beside A's own view (`hypothesis-notes-1-A.md`). One return, so no relabelling and no rebuttal round.

- H1 (D). The review text buries bug hunting under proof checking. Half carried: `akrogon phase` does enforce the `Test-Change` lines (`src/phase.ts` `citationRefusal`), so some of that text repeats the command. That a shorter text finds more is not shown: `short` found 3 of 17 at medium against 1 and 2.
- H2 (D). Reading `plan.md` first anchors B. Not carried: today's text already reads it only after B's own view.
- H3 (D). Try every changed rule from both sides in the review. Not carried: `use`, `challenge` and `short` are close forms of it and did not pass (`forks/use-the-result.md`).
- H4 (D). Try the opposite side after each repair. Not carried: tested 2026-12-24, 18 runs, mark missed (`forks/live-test.md`).
- H5 (D). Repair only Fixes, never Nits. Carried in the operator's form: only what does real harm, the rest written down. Effect not measured.
- H6 (D). Drop the keep reason for added tests. Not carried: it guards against test growth, an earlier decision.
- H7 (D). Zero missed faults is not reachable, about half is. Carried as a limit.
- H8 (A, operator). The last leaf uses the finished feature once, the way its real user will. Carried, to be tested on finished Frelm issues. `requireNonEmpty` in `src/phase.ts` refuses a leaf without changes, so a normal leaf goes last and carries it, no extra leaf.
