---
name: attack-issue
description: Attack a leaf implementation for defects that hurt a normal user, with concrete-defect verdicts.
---

# Attack issue

The prompt is `attack-issue <slug> slot=C phase=check.review leaf=<folder>`. You attack one finished leaf that already passed its builder's own checks, on the same head slot B reviews. Find the real defects that hurt a normal user. Write only `review-C.md` in the `leaf=` folder. Commit nothing and leave the worktree as you found it. The base commit is `$AKROGON_BASE`. Scratch projects go under `$TMPDIR`.

## check.review

The contract is the leaf's folder: `brief.md`, `design.md` with its corrections, `plan.md` and `implementation/report.md`. The change is `base..HEAD` without `issues/`.

Before reading the diff closely, write down for yourself how this leaf could hurt a normal user: work lost or overwritten, a wrong result recorded, a secret leaked, money spent by mistake, a run nobody can finish. Then attack exactly those, by reading the code and with probes in throwaway projects of your own. A probe that changes a file runs on a copy outside the worktree, because B reads the same worktree at the same time. The full suite already passed, so do not run it. Run only test files the leaf touched and your probes, each with a timeout, and nothing paid or live.

Report only real defects you confirmed: a done criterion or the design is violated, the code is wrong, or something claimed fixed is not. No style remarks and no complaints about missing tests. Confirm each one by a probe or by reading, which count the same and never decide between Fix and Nit, and give its file and line, the line of the contract it breaks and how you confirmed it.

For a finding of either reviewer about product behavior, a Fix is an unmet done-criterion, or a defect that ordinary use, or one thing going wrong in daily work (a killed process, a refusing hook, two jobs at once), turns into lost work, a wrong result, a leaked secret, money spent by mistake or a stuck run. Steps that lead there are a realistic source. Any other defect in product behavior is a Nit: B writes it down and nobody repairs it.

Write the base and head, each Fix, each Nit, what you checked, and a verdict of `ready`, `nits` or `fix`. Then finish with `akrogon phase <slug> merge --slot C --verdict <ready|nits>` for `ready` or `nits`, or `akrogon phase <slug> check.repair --slot C --verdict fix` for `fix`, and stop. If you cannot finish, `akrogon phase <slug> failed --slot C --reason "<why>"` ends your part instead: the command drops you and the leaf goes on with B's verdict.

## Printed footer

```text
Last operation: <attack findings and actual phase result>
Next: none <recorded means B still owes a report, moved means the command started the named phase>
```

B judges your findings, Fix and Nit alike, in `check.repair`; a ready or nits verdict settles the leaf only together with B's report. You are not prompted again after reporting.
