# Brief: fastest path from design to implementation (fork lifecycle-speed, Q9 follow-up)

## Operator, 2026-12-05, verbatim

"7 o1 | 8 o1 | 9 o1 - For question 9, you found that it is repeating the design. What is the fastest way to get from that particular design to implementation? Is O1 the recommended answer, or is there something even faster or better? Try being creative and ask the consultants. Is there a way to speed it up even more without sacrificing any quality?"

## Carries (taken, build on them)

- Solo A, context reset between plan and implement (trial winner: fresh).
- Q7: tests shown red once in one command during planning; deliberate break only for a never-red test, at implement on real code.
- Q8: no A self-review; B reviews alone and judges plan.md's listed gap-filling decisions against the brief.
- Q9 O1: terse plan.md (behaviour-changing decisions with reason, criterion → test map, ordered steps with files; no design restated) and known paths in A's prompt.
- Order: quality first; then elegance, simplicity, clarity; then cache-weighted cost; then speed. Model-neutral trends only.

## Evidence

slots/speed-map-merged.md (with its corrections), slots/speed-map-{A,B,C,D}.md, forks/trial.md, the 30 trial leaves under /home/ivan/Work/trials/tally-{sub,warm,fresh}/issues/, the slot A sessions in ~/.pi/agent/sessions/, and the design and plan skill text (/home/ivan/Work/trials/tally-warm/.pi/skills/, ~/.claude/skills/chart-issues for how design.md is written at handoff).

## Your task

Be creative, then be strict. Propose up to three ways to get from a leaf's brief and design to a merged-quality implementation faster than "Q9 O1 terse plan, reset, implement", for example (not a list to pick from): no plan.md at all with tests as the plan; the chart door writing the tests at handoff; plan and implement in one session with the reset moved elsewhere; design.md written to be directly executable. For each: what changes, which measured time or cost it removes (cite the trial numbers), what quality guard replaces what it removes, what it could break later, and how to prove it in a rerun. Then name the one you would build. Say plainly if O1 is already the best.

Write /home/ivan/Work/infra/akrogon/issues/chart/solo-leaf-implement/slots/design-to-impl-<your letter>.md, under 600 words, and report back with its path. Do not read the other slots' answers. Change no other file.
