# What survives the deletion

## Question

Worker mode is deleted (signpost 2a). These four questions settle what is left standing next to the one mode.

Q1. Standalone implement-issue (a run with no leaf, started by a person with a prompt) delegates every task through worker-protocol.md and brief-template.md today (skills/implement-issue/SKILL.md `## Standalone`). Does standalone build alone too, deleting both files, or keep delegation?

Q2. Inline A may use read-only helper agents (search, reading logs) and never hands an edit or commit to another agent (implement-issue `## implement`, decided 2026-12-05 in issues/chart/solo-leaf-implement/forks/plan.md). Keep that permission under the one mode, or remove it so A does all reading itself?

Q3. Code that recognizes worker worktrees named `<slug>-u<N>` is mode-independent: the move refusal (src/phase.ts:483-506), run-check worker scope (src/run-check.ts:236-244), reconcile keep/cleanup rules (src/reconcile.ts:1045-1057), leftovers label (src/leftovers.ts:13). After the deletion nothing creates such worktrees, and none exists today. Delete this recognition, or keep it to catch leftovers? (History schemas that read old `worker` rows, src/timing.ts:26 and src/verify-pass.ts:19, stay either way.)

Q4. timing-report decides who was required at round-0 check.review from the repo's current `implement` setting (src/timing-report.ts:261,397; src/routing.ts:80), and the log does not record the mode. After the deletion every old round-0 review reads as B-only. Accept that reading and state it, or derive the required seats for old visits from what the log shows (both verdicts or both prompts)?

### Carries

- Locks: signposts 2a (delete worker mode now; one mode, today's inline; key retired and ignored), 3b narrowed (other repos: remove the `implement:` line only), 4a (same code path fixed here; a different mechanism gets its own report). Original: issues/chart/blind-merge/forks/signposts.md.
- Operator, 2026-12-12 message 1, whole session: "We need to come to the best conclusion by thinking like systems thinkers. Simplicity, clarity, and elegance above all, function over form. Less code is better than more code. Removing code is better than cramming if there's a defect that's causing the problem in the first place."
- blind-merge leaf tie-test (open) adds one sentence to implement-issue `## implement`: A builds tie slices itself, never a worker. This chart's leaf keeps it and takes `blocked-by: tie-test` while it is open.
- Territory map: issues/chart/inline-everywhere/slots/map-merged.md.

## Findings

Notes: slots/survivors-A.md, -B.md, -C.md, -D.md; merged slots/survivors-merged.md; rebuttals slots/survivors-rebuttal-B.md, -C.md, -D.md (2026-12-12).

- Research: better-than-training · implement-issue `## Standalone`, worker-protocol.md `## Launch and return` (standalone workers run serially in the current checkout), brief-template.md, read 2026-12-12 (A,B,C,D). Practitioner · Walden Yan, Cognition, "Don't Build Multi-Agents" (2025-06) and Anthropic, "How we built our multi-agent research system" (2025-06): one writer by default, parallel agents for broad reading (A); solo-leaf-implement forks/verdict.md, 2026-12-05: delegated leaves about 2x tokens in records, 7x in trial, quality no worse (A,C,D) — leaf evidence, not a standalone measurement (B rebuttal).
- Helper rule decided 2026-12-05: solo-leaf-implement forks/signposts.md 3a, forks/plan.md Taken and Correction (B,C,D).
- No `-u<N>` registered worktree in any of 13 repos, `git worktree list --porcelain`, 2026-12-12 (B). Reconcile keeps unrecognised worktrees as "unmanaged" (src/reconcile.ts:1052; tests/keep-rule.test.ts:41-67, tests/reconcile.test.ts:448-458) (C,D). A `verify-…-u1` name still matches the verify scratch prefix, an existing rule this chart does not change (B rebuttal).
- Only timing-report reads history routes (`historicalSlots`, src/timing-report.ts:182; grep of src 2026-12-12, A). The route feeds only `visitGaps` gap lines (C,D). B's scan: 1,253 closed visits with both verdicts, 1 with only B's prompt (2026-10-25). D: verdicts (log) and prompts (timings) lose rows independently, so deriving pairs can add false gaps.
- Standing dissent: B holds Q4 derive. C holds that standalone should carry no helper rule (no checker reads it; a new restriction). D holds that "ask for parallel agents in the prompt" is no mitigation.

## Taken

A's pick (semi-autopilot), 2026-12-12: 1a 2a 3a 4a. Decided by signpost 2a (one mode, today's inline) and the operator's standing words "Removing code is better than cramming".

- Q1 (1a): standalone builds alone. Delete skills/implement-issue/worker-protocol.md and brief-template.md and every reference to them. `## Standalone` keeps: plan briefly in `implementation/brief.md`, targeted test commands from the checkout, tests from the brief committed first, then code, self-repair, report with evidence and limits; no config, leaf or lifecycle reads. Standalone may use read-only helpers under the Q2 boundary. Cost: a very large hand-started task runs in one context; the person splits it into separate prompts. Rejected: keep delegation (a second contract; "worker" stays live in lifecycle-rules `## Unattended commands`); a short in-text delegation rule (delegation without discipline). C's dissent (no helper rule in standalone) overruled: signpost 2a left standalone helpers to this chart, and one boundary everywhere is simpler than two.
- Q2 (2a): keep the read-only helper rule in implement, check.fix and standalone, stated by action: A alone writes and commits; no other agent implements a unit, patches for A or builds a tie slice; helpers may search and read code, logs and transcripts. No count cap (no source). Rejected: remove helpers (reopens 2026-12-05 without new evidence).
- Q3 (3a): delete worker-worktree recognition: the phase move refusal (src/phase.ts refuseWorkerWorktrees and its call), run-check worker scope, reconcile's `-u<N>` worker rule and prune's matching report exception, the leftovers label, with their tests. Keep `worker` in history read schemas (src/timing.ts, src/verify-pass.ts). The reconcile deletion is scoped to the `-u<N>` branch; verify and batch scratch cleanup and lock rules stay unchanged. No new test naming `-u<N>`: the kept unmanaged-worktree tests cover the fallback (C). Rejected: keep for leftovers; keep reconcile only; delete one release later (a parked trigger).
- Q4 (4a): old round-0 reviews read as B-required in timing-report; `LeafRoute` collapses to direct versus lifecycle; retired phases plan.positions and plan.rebuttal keep A+B in `historicalSlots`. The leaf states the reading once beside `historicalSlots`, and the chart records the cutover date at land. Rejected: derive from verdicts or prompts (B): permanent code for 1 closed visit, and false gaps where log and timing rows were lost independently (D).

## Charting proofs

- Observation (free), 2026-12-12, A: `bun test tests/retired-debate.test.ts tests/review-seats.test.ts tests/keep-rule.test.ts` and `bun test --timeout=120000 tests/seat-reset.test.ts` in /home/ivan/Work/infra/akrogon at c0af2745 (main), local user, no outside identity. Result: 13 + 19 pass, 0 fail (seat-reset's criterion 3 case exceeds bun's default 5 s timeout and passes under the repo's 120 s `checks.test` timeout). Cleanup: none needed (tests use temp dirs). Limits: proves the kept tests for the retired-key strip (`rebuttal`), inline B-only round-0 review, the inline reset and the unmanaged-worktree keep rule run green on today's base; does not prove the same behavior under a `subagents` config, which is the leaf's own criteria 1 to 4.
