# Signposts: merge-conflicts

Original. Session charts: merge-conflicts.

## Question

Decision record under Full autopilot (A answers). Research: slots/merged/signposts-research.md, read 2026-12-17. Earlier record on this repo: issues/chart/leftover-core/forks/signposts.md (proof bar 4a carried here as 5a).

### 1 · What ranks first?

Research: better-than-training · src/batch.ts:97-102, src/land.ts:327-355, src/next.ts:1589-1612, 2026-12-17 · the conflict path guesses a cause in three places and drops what git said · it put removing guesses ahead of adding handling.
- 1a: make the existing path simpler and truthful, then avoid repeated work. Cost: no drop in the number of conflicts.
- 1b: prevent conflicts (ordering, early detection). Cost: new mechanism for about 3 in 100 attempts, and the operator ruled out big changes.

### 2 · Does a failure nobody has seen earn a change?

Research: better-than-training · merge-attempts.jsonl of 13 repos since 2026-12-05 · six conflicts, all real, all landed on the next attempt · it set a price limit on fixing unseen failures.
- 2a: only when the change removes code, adds next to none, or corrects a wrong instruction. Cost: some possible failures stay.
- 2b: fix every possible failure. Cost: code for cases that may never come.
- 2c: only recorded failures. Cost: keeps known-wrong text and dead code.

### 3 · What stays as it is?

Research: operator · INTAKE.md charting order · "fix and improve what's already there", no revolutionary ideas · it locks the design.
- 3a: rebase as the method, one merge turn per repo, B as the repair seat, the phases, and no second reader. Cost: B still approves its own resolution, tested by the full merge checks.
- 3b: open the second reader (I3). Cost: one more agent pass on every conflict with no known escaped bug.

### 4 · Who works out why a rebase failed?

Research: better-than-training · scratch-repo run, git 2.56.1, 2026-12-17 · a remembered conflict and a failing signer both leave no unmerged file, while git's own output names each cause · it ruled out sorting by unmerged files.
- 4a: the command passes on what git said and the repair agent reads it. Cost: a non-conflict failure still goes through B.
- 4b: the command sorts failures into kinds. Cost: more code and a wrong answer on remembered conflicts.

### 5 · What proof is enough?

Research: better-than-training · tests/merge-red-exit.test.ts, tests/batch.test.ts · both conflict entry paths already have kept tests · it made new test files unnecessary.
- 5a: free recorded runs, red before and green after, and the kept tests; a new step only under the keep rule. Cost: wording changes are read, not run.
- 5b: new tests per change. Cost: more code than the fixes.

## Findings

slots/merged/signposts-research.md. No standing dissent: B and C both raised S1 and S2 against the I1 fix A had offered the operator.

## Taken

A's picks (Full autopilot), 2026-12-17:
1. 1a. Rejected 1b: new mechanism for a rare, quickly fixed event.
2. 2a, from the operator's "Less code is always better". Rejected 2b (adds code) and 2c (keeps wrong text).
3. 3a, from the operator's "fix and improve what's already there". Rejected 3b: no escaped bug known, a pass added to every conflict.
4. 4a. Rejected 4b: reproduced giving a wrong answer.
5. 5a. Rejected 5b: tests would outweigh the fixes.

Account: the session makes the conflict path shorter and truthful and gives up on preventing conflicts. Traps avoided: a real conflict taken for an error (4a), a blocked merge queue from a thrown error (4a), code for imagined failures (2a).

## Needs

- none (free local proofs only)
