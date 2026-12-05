# Speed map rebuttal, slot B

- R1. M4 drops the larger half of B T5. Test design is 41% of planning thought, the violation proof 18% (keyword share, low confidence). P1 removes the smaller block. Say so.
- R2. M9, "neither from the planned skill text", is not B's claim. Today's text and the planned text both have the planner write the criterion tests, so the pattern is in both. Untag B.
- R3. M9 is missing B's third line: sub passed the path case by its planner's choice (`tally-sub/.../kv-del-rename-docs/plan.md:23`, `import.meta.dir`), not through workers. `forks/trial.md` still reads it as a point for workers.
- R4. P3 is mis-tagged: B did not propose a terse plan.md.
- R5. M5 is missing the source: Anthropic's caching docs say the lifetime runs from request start and generation time counts. Also missing: the same docs price cache reads at 0.025-0.05x on newer models, below the fork's 0.1-0.25 range. Output then weighs more.
- R6. M1: 52-56% holds for warm and fresh only. Sub is 36-39% (`agg.py`).
- R7. Missing B T8: `## plan.synthesis` (1,380 words) and `lifecycle-rules.md` (12 KB) are carried through all 37 turns.

## Sides

- O1: (a) for the place, (b) for the trigger. At implement the code is real, so a break is one edit and one revert. Break only tests that were never red, because a test that went red to green has shown both states.
- O2: drop A's review, with the gap list. A blocked B is covered by restarting B, which the trial did (sub http, 12:06). A's review found nothing on fresh.
- O3: P3 saves little time. plan.md is under a tenth of plan output. Keep P3 for clarity and rank it below P1, P2 and P4.
