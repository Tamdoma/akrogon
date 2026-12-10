# What does a first review start from?

## Question

### Q1 What should the first review start from, and what does passing mean?

- 1a (recommended) The brief, the design and the diff first, the builder's plan and report after, as claims to check. Passing means every promise seen kept. Two lines change in `skills/check-issue/SKILL.md`.
- 1b Keep the order and add one rule per missed bug.
- 1c Bring back the builder's own review as a second review.
- 1d Keep it as it is.

### Carries

- The operator: surgical, with what we already have, very elegant, not blaming the model.
- `implement: inline` (2026-12-05): the builder plans, tests and codes, B reviews alone.
- `issues/chart/realistic-fix-bar`: the Fix bar stays.

## Findings

- (A,B,C) Three of the four missed bugs (F7, F11, F2) were written openly in the builder's own plan, and the reviewer approved the reasoning. F10 breaks design decision 4, and the review rule never says to check the design's decisions, only its exclusions.
- (A, disproved below: the reviewer already read the brief, design and diff first) Cause in the system: `skills/check-issue/SKILL.md:16` has the reviewer read the plan and report before the diff, and line 41 judges the diff first against the builder's plan. The inline plan stopped restating the design on 2026-12-05 and line 41 was not updated.
- (A) Both builder models wrote F7 and F11 from the same handoff and the same reviewer missed both again, so the model is not the cause.
- (A,B,C) The handoff files held enough to stop all four.
- 1b grows the skill (5 KB to 38 KB since September) and catches only the bugs already seen. 1c costs a full review per leaf and found about 3 of 29 fixes.

## Charting proofs

Blind replays of `check.review` in sealed boxes, production reviewer unless named, each build under its own base's rules, findings judged blind (slots/judge/). Budget grew from n=12 to about 330 runs on the operator's order to test every viable version. Reason: only running the reviewer shows what an instruction changes. Tool: direct/replay/. Judge E's count below. Its second judge, C, counts nearly all minor findings on the fresh builds as real.

Real problems blocked on, per round over the ten older builds (13 known) and nine fresh ones (4 known), and true but minor findings blocked on:

| Version | older, per round | fresh | total of 17 | minor |
|---|---|---|---|---|
| today | 9, 6, 8, 11 | 3, 3 | 11.5 | 3.75 |
| lean (landed) | 9, 9, 11, 10 | 4, 3 | 13.25 | 4 |
| lean + wide Fix bar | 11, 11 | 4, 4 | 15 | 11.5 |
| lean + wide bar, normal inputs only | 10, 10 | 4, 4 | 14 | 8 |
| the same, proof clause out | 9, 8 | 4, 4 | 12.5 | 6.5 |
| 4 KB rulebook | 10, 7, 8, 9 | not run | 8.5 of 13 | 2.5 |
| xhigh effort | 9, 8 | not run | 8.5 of 13 | 2 |
| lean, two live reviewers | 7, 11 | not run | 9 of 13 | 1.5 |
| gpt-6.2-astra | 12, 12 | not run | 12 of 13 | about 38 |

No version but astra made a false claim. Astra blocked both clean older builds in every run, and did so as the helper of a live pair too. Old tests on new code and the old command on both versions did not catch F7.

Limits: rounds differ by up to 5 for the same version, so the lean gain is about 1.75 of 17 and could be partly luck. The first rounds ran without a working `akrogon config` in the box for the first 30 base runs, which were thrown out and rerun. F7 stays uncaught by every version but the 4 KB one, once in 8 tries.

Why problems are missed (slots/misses/): B, C and E read 31 misses and called 17, 17 and 23 of them seen and then waived, mostly by "a handcrafted reproduction alone is a Nit" and by accepting a gap the report admits.

## Taken

A's pick, full autopilot, 2026-12-10: the lean version. It caught the most without adding complaints, which the operator set as the limit ("we don't want to be using the system upgrade to increase the number of false positives"). Rejected: the wide bar versions for their minor findings, two reviewers and more effort for no gain, astra for blocking good builds. Landed as 3e954936.
