# Brief: handoff leaf review (solo-leaf-implement)

The door drafted five leaves at /tmp/claude-1000/s/536786591203/scratchpad/drafts/v2/solo-leaf-implement/ (ISSUE.md; each leaf has brief.md, design.md, readiness.yaml, state.yaml.draft). Operator decisions are in the chart's forks (/home/ivan/Work/infra/akrogon/issues/chart/solo-leaf-implement/forks/: wipe.md, lifecycle-speed.md, test-stacking.md, test-step-fit.md, plan.md, signposts.md). Code at /home/ivan/Work/infra/akrogon (src/, tests/, skills/).

Read the drafts as the implementer and as the shapes audit (~/.claude/skills/chart-issues/assets/shapes.md, `## Leaf files` and `## Preflight and validation`). Report only blocking defects: a criterion that cannot be met inside the leaf's ownership or dependencies; a criterion naming a test file, assertion or count; a binding decision with no home or exclusion; a cross-leaf promise with no owner; a fact in a design that the code contradicts (cite path:line); a missing blocked-by. No style notes.

Write slots/handoff-review-<your letter>.md, under 400 words, each finding with the draft line and the fix. Write "none" if none. Change no other file. Report back with its path.
