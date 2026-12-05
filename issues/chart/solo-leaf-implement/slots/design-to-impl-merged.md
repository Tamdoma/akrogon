# Design to implementation, merged (A, B, C, D)

## Findings

- F1. The plan does not copy the design's words (4-word overlap 1–2%); it writes the implementation in prose: fresh plans 2,822 words against brief 443 and design 308, about 8.5 decisions of about 106 words each (B F1). Designs already name files, interfaces, owners and criteria, and the plan maps them again (D, logagg design.md:5–19 against plan.md:28–81). (B,D)
- F2. 16 minutes pass before the first test file is written; three long turns take 12.8–14.2 of them and half the plan output, mostly deciding the implementation that the fresh session decides again in code (B F2). (B)
- F3. All ten designs fix the test boundary (`D-tests`) and the briefs state literal output, so the criterion tests need only brief and design (B F3, C). (B,C)
- F4. The reset costs about 2.5 minutes and 9 turns of re-reading before the first edit (B F4; C: 29.5 min over ten leaves). (B,C)

## Options

- W1. Test phase instead of plan phase. Session 1 writes the criterion tests at the design's boundary, runs them red once (Q7), commits, and writes a short note holding only what the tests and design cannot show: gap-filling choices with reasons (Q8), ordering or dependencies the design does not show, criteria whose evidence is not in the tests (live checks, reviewer judgment). No implementation steps, no criterion-to-test table, no restated design. Fresh session 2 decides the implementation once, in code. (A A1, B W1, C #3, D D1) D keeps the note as plan.md and requires "no such choice" to be stated; B and C would name it a gaps list.
- W2. Parallel independent tests. B writes the criterion tests from brief and design while A implements without seeing them; a red afterwards is a defect or a brief gap. Takes planning off the critical path (median 25 min) and works the way the hidden suite caught both docs misses. Risks: false reds on loose designs, new orchestration, A without its own red-first loop, a blocked B stalls the leaf. (B W3, C #1) B: try after W1 holds; C: build first, gated on a rerun.
- W3. One session, reset only before fix. Measured as warm: not faster to review end, fewer clean passes. Rejected by B; C offers it as a fallback. (C #2; rejected B W2, A A4)
- W4. akrogon does the commit and phase move itself (C measured git plus phase at 14.6% of plan time, 12–13% of plan cost), committing only the paths the phase declares. (A A2)
- W5. Brief, design and the phase's skill section go into the prompt; they are frozen at dispatch and small. Source code stays a read. (A A3; D earlier warned against pasted files that go stale)
- Not better: the chart door writing the tests (A, B, D).
