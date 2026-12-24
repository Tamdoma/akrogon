# Does a finished epic or issue get one review as a whole?

## Question

Q1. Should Akrogon review a whole epic, or a single issue, as one thing?
Q2. If yes, when does it run and what starts it?
Q3. What does it do with what it finds, and how do the fixes land?
Q4. Which form fits Akrogon best: "a secondary charting process with just one reviewer model or something similar" (operator), or something else?

## Findings

- 2026-12-24: consultants' and door's notes merged in [epic-review-notes-1](../slots/merged/epic-review-notes-1.md). All say: not yet, count the faults between leaves on the existing records first.

## Charting proofs

### Catch-all fixer, set 2026-12-24T08:57:06Z before any run

- Question: after a leaf went through B and the attacker and merged, does one more agent that finds and fixes in one go help?
- Start: the ten landed copies of the fifth live run's attacker version (`faults-before-merge/direct/live/graded5`). 24 faults worth a repair are left in them by that run's grading, 29 with the contrived ones.
- Run: one session per leaf, claude-sonnet-5-6 high, sealed copy with the code and the contract only. It sees no grade, no known fault and no later Frelm code. Brief: `faults-before-merge/direct/live/fixer/BRIEF.md`. Limit 45 minutes. Claude plan only, no Codex.
- Graded by fresh agents of another model: each of the 29 gone, partly there or present, every other fix it claims real or not, and every serious fault its changes brought in.
- It helps when all three hold: at least 8 of the 24 gone, faults brought in at most a quarter of the real faults removed (known and newly found together), and fewer faults worth a repair on at least 5 of 10 leaves.
- Limits: ten leaves picked because they had faults, one run each. Each copy is one leaf, so faults between leaves are not measured. The same model family attacked these leaves before. A miss on the known list can still be a find outside it, which is why new finds are counted too.
