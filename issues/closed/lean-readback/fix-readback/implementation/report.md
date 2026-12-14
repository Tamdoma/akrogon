# Implementation report: fix-readback

Base: d7f4151cfdbb2bd2646be9dac112dd7d4895a127 (origin/main, refresh found the branch already on it, no move).
Committed head: 7806575024bbf5a91ea91bccdd28a4ef7fc29067.

## Changed files

- skills/chart-issues/assets/handoff.md:13. The leaf-review fix sentence now has one clause (G1) between "in the same files" and the reruns. Before A records a finding fixed, it reads from disk every passage the fix targeted in every leaf file of the task that states the same rule, a no-change target included, and confirms the intended text is there and those passages agree. The sentence's other clauses (same files, the audit/collision/preflight/presence reruns, nothing sent back to the consultants) stay. No other line changed.
- docs/guide/08-hand-off.md:51. The mirror sentence names the read-back the same way. The alt text at line 20 stays unchanged (G2).

## Commands

- `akrogon verify` on 7806575: `verify leaf 7806575024bbf5a91ea91bccdd28a4ef7fc29067: green`, wall 166s.
  - setup 0, format 0, typecheck 0.
  - test 0: 1704 pass, 0 fail across 114 files. Log: implementation/check-test-1797242271833-970199.log.
  - The test run includes tests/docs-links.test.ts, tests/docs-em-dash.test.ts and tests/chart-shapes.test.ts.

## Criteria

1. handoff.md fix sentence requires the read-back. Evidence: the diff at handoff.md:13 on 7806575, plus the green `test` check above. The reviewing seat's reading is still pending.
2. Guide names the read-back. Evidence: the diff at 08-hand-off.md:51 on 7806575, plus the green `test` check above. The reviewing seat's reading is still pending.

## Limits

- No test added and no red run, per plan.md `## Red run`. Both criteria rest on B's reading.
- No paid launch and no live run.
