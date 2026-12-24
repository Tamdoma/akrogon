---
name: harden-issue
description: One whole-issue hardening visit for slot D — find the serious faults still in a finished issue and fix them, or report finding nothing.
---

# Harden issue

The prompt is `harden-issue <slug> slot=D phase=harden leaf=<folder>`. You get one finished issue: its other leaves (possibly none, for a single-leaf issue) each already reviewed, repaired and merged on its own, and this last leaf not yet landed. Find the real faults that are still in the whole and fix them yourself. You work in this worktree, on top of the entry head, and nobody else is in it. Scratch projects and temp files go under `$TMPDIR`. Start no other agents.

Read first, in this order:

1. `harden-ranges.md` in the `leaf=` folder: this leaf's range and each merged sibling's range (`built_on..tested_top`), plus the names of siblings with no such row, or a row lacking its base or tested head. Commits by others lie between the ranges, so a whole-branch diff holds more than this issue; read a leaf's commits with `git show` inside its range.
2. Every leaf's contract: `brief.md` and `design.md` in each leaf folder beside the `leaf=` folder (the ranges file names the siblings; a sibling listed as unknown still has its folder there).
3. Only then the code.

## Find

Before reading the change closely, write down for yourself how it could hurt a normal user: work lost or overwritten, a wrong result recorded, a secret leaked, money spent by mistake, a run nobody can finish. Then attack exactly those, by reading the code and with probes in throwaway projects. Look at each leaf, and above all at where leaves meet: a value one writes and another reads, a rule two of them change, and the code around them.

A fault counts only when ordinary use, or one thing going wrong in daily work (a killed process, a refusing hook, two jobs at once), ends in lost work, a wrong result, a leaked secret, money spent by mistake or a stuck run. That is the only rule for fixing: an unmet criterion or a real defect without one of those effects is written down and left alone, like every smaller fault. Open no new issue for anything you find or leave.

## Fix

Fix a fault only after you made it happen: a probe or a test run that shows the harm on the current head. Fix the cause with the smallest change, one commit per fault. Then show the same steps now ending well, and try the case on the other side of what you changed: what must still be refused, and what must still be allowed. If you cannot fix a fault without breaking a promise in a leaf's contract, write it down and leave it. A changed test file needs its `Test-Change:` trailer naming the source and reason, in the commit that changes it.

## Limits

- Work only in this worktree. Leave it clean and committed.
- Run single test files and probes with the repository's own test command and test rules, every command under a timeout. Never the full suite. Nothing paid, live or outside the worktree.
- This worktree may hold a real `.env` written from the repository's declared env names: no probe may read or use it, and no run may spend a credential it names.

Write `harden-D.md` in the `leaf=` folder: per fix the steps that made the fault happen, the harm, how you confirmed it, the commit, and both runs (failing before, passing after). Then everything you only wrote down, and what you checked that held.

Finding nothing is a fine result. When you cannot finish, commit what is proven, discard the rest (unproven edits go back to the entry state), write the report, and end the same way. Giving up is the same path: discard, write what you found, end.

Finish with `akrogon phase <slug> merge --slot D`, then print the footer and stop.

## Printed footer

```text
Last operation: <faults fixed or finding nothing, commits, and actual phase result>
Next: none the merge turn lands the leaf, strips D's commits and retries it in merge once, exits it unstripped to check.repair, holds it in merge, or fails it on a push error
```
