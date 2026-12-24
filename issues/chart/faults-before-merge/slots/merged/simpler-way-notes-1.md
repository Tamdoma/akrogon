# Merged: simpler-way-notes-1

One consultant return, relabelling skipped: C, t9vg. A's own note (`slots/simpler-way-notes-1-A.md`) was written before the return was opened.

- Both: no second reviewer, one review and one repair. Cases that run replace opinions, and a repair must keep every earlier case green (A, C).
- C: each changed rule that lets through or refuses has one case on each side. Carried.
- C: when no change makes both sides pass, two promises disagree, and the operator decides. Not carried, see the correction below.
- C: the cases join the permanent suite. Not carried for now: the operator's 2026-12-07 words on test bloat (test-keep-reason INTAKE). A's position: the list lives in the leaf folder until the leaf closes, and the existing keep rule stays for the few that must last. Cost: a later leaf can flip the rule again.
- C: "no test file is in those diffs" does not hold for one version of writing-check-repairs (2 test files) and both of hook-and-units (1 each).
- A: a fault found by reading after merge becomes a leaf only when somebody hit it, or it loses work, leaks a secret or spends money. Support: 37 of 40 sampled Frelm fix leaves came from reading or probing code, 1 from use, 2 unclear (Haiku count, not spot-checked). Frelm has no real client site yet, so few hits were possible.
- History: "throwaway" came from test-keep-reason `forks/recorded-run.md` (A's pick, 2026-12-07) against suite growth, and "rebuilt per seat, never carried between seats" from commit 637d8c1d (2026-12-05). No note weighed keeping the script until merge.

## Correction, operator 2026-12-24

"I won't decide anything in one line. I'm not a part of the lifecycle process." C's rule that two disagreeing promises go to the operator is dropped. The reviewing seat settles it: the side the brief promises wins, otherwise the side that does less harm, with one line of reason in its review file, and the leaf goes on.

## General form, after operator message 20 of 2026-12-24

One list of cases per leaf, kept in the leaf folder until the leaf closes: what must now work and what must still work as before. Builder, reviewer and repair use the same list, run with the repo's own tools. A repair is done when the whole list passes. A leaf with nothing to run has no list, and the reviewer's reading stands as today. "Lets through or refuses" is dropped from the rule text as too close to Frelm. The Frelm check of the lists can sink the idea and cannot prove it for other repos, so a second repo's finished leaves are checked before anything ships.
