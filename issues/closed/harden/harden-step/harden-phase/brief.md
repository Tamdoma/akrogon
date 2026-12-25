# Brief: harden-phase

## What

A new phase `harden` with one optional seat, slot D. When the last leaf of an issue is about to land, a fresh agent gets the whole issue on current main, finds the serious faults still in it and fixes them itself. Then the leaf lands through the normal merge checks. It happens by itself, once per issue. When D itself goes wrong, the leaf is neither held nor failed: D's work is dropped and the leaf lands as it was reviewed. D runs only when a config names a recipe for it.

## Why

Leaves are reviewed one by one, and nobody looks at the finished issue. In a test on five finished issues of 2 to 30 leaves, one such run took the serious faults from 17 to 10 and all faults from 44 to 24, and brought in one, a serious one. No issue got worse. It took 10 to 20 minutes and 2.56 to 4.86 dollars list price per issue. Four of the 21 removed faults needed several leaves together. The operator decided to build it with that one fault known (`issues/chart/epic-review/forks/epic-review.md`).

## Done-criteria

1. With a slot D recipe, the leaf whose turn it is to land goes to `harden` and not to its land run when every other leaf of its own issue is merged and none of them had `harden` before. A single-leaf issue gets it too. In an epic each child issue gets its own, whatever state the other children are in, and the epic none. Without a recipe, and for direct leaves, everything runs as today.
2. D starts without any command by a person and without waiting for a free place, in the leaf's worktree, which holds the merge turn's base plus the leaf. Other leaves of the repo can land while it works. In the leaf's tab D's terminal opens at the bottom of the right column, below B and C, with A on the left.
3. D's report sends the leaf back to `merge` when the worktree is clean, the leaf's branch is checked out and its head is the entry or descends from it. The merge checks judge D's work, no extra test run is asked of D.
4. D is dropped when its terminal is lost, its start or its worktree setup fails, its prompt is not delivered, the harness reports an error, three turns end without a report, or it has run for 45 minutes. The time limit works on a quiet machine where nothing else happens. After a drop nothing D started still runs, A, B and C still do, branch and worktree are as Git saw them at entry, the leaf is back in `merge` and its turn to land comes with no further command.
5. When the landing would send a leaf with D's commits to `check.repair` because of a conflict, a red check or a refused gate, D's commits are taken off once and the leaf is tried again as it was reviewed, with no further command. If that is refused too, it goes to `check.repair` as today. A commit that anyone but D made after the entry is never taken off, whichever way the leaf came back to `merge`. Uncommitted files found in the worktree at the landing keep today's exit.
6. No issue gets a second `harden`, whether the first one fixed something, found nothing or was dropped, also when the leaf was sent back to repair or a leaf was added later. No leaf gets a second D session, also when a pass was killed while it started the first.
7. The skill `harden-issue` tells D to read all leaves of the issue, to fix only a fault that ends in lost work, a wrong result, a leaked secret, wasted money or a stuck run and that it made happen first, to show each fix failing before and passing after, to write every smaller fault down and leave it, and to open no new issue. It names no model and fits every registered repo.
8. Harness, model and effort of D are set like those of C: machine config, repo config, the front matter of an epic or an issue, the nearest wins. A change of the recipe while D runs changes nothing for that leaf.
9. Status, the watch's observe line, log and timing show the phase, seat D and why it was dropped. A healthy `harden` counts neither as a failed landing nor as a return to `merge`, so a later first repair keeps its queue place. Leaf states and logs written before this change still read.
