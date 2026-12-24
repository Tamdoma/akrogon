# Merged: signposts research (2026-12-17)

Points, with the labels that raised them. All checked by A in the code or a scratch repo unless marked.

- S1 [c9, k2] A conflict git has seen before leaves no unmerged file when `rerere.autoupdate` is on (this machine, ~/.config/git/config). Classifying by unmerged files, as src/self-update.ts:124-131 does, would call it a command failure. Reproduced.
- S2 [c9, k2] Throwing from `buildStack` leaves the unapplied batch in state, and `mergeQueue` sorts a batch holder first (src/turn.ts:122), so the same leaf retries every pass and blocks the repo's queue. Read, not run.
- S3 [c9] B's own rebase also uses remembered answers. link-heal's B had to forget two bad ones (review-B.md "Rebase and conflict resolutions").
- S4 [c9] repair.md tells B to rebase, then commit outstanding work. Git refuses to rebase a dirty tree. No `dirty` row on record.
- S5 [k2] On a land-side conflict the attempt row keeps the old `built_on` while `merge_exit.base` is the new tip.
- S6 [k2] A leaf returned unedited after a conflict can pass on its old receipt and conflict again. Not observed.
- S7 [c9] `git merge-tree` conflicts on all six recorded cases, so another merge method would have avoided none. Not rerun by A.
- S8 [k2] 6 conflicts in 196 attempts across all 13 registered repos. A had counted 195 in three.
- I1: [c9] shrink, [k2] keep first subject to S1. I2: [c9] keep as wording, [k2] shrink to an explanation. I3: [c9, k2] drop.

Not carried: nothing; S5 and S6 go to the map as candidates.
