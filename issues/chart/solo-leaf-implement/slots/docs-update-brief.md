# Brief: update docs made stale by solo-leaf-implement

Repo: /home/ivan/Work/infra/akrogon (main at 61a934e7). The chart solo-leaf-implement merged five leaves between 080fa0ff and 61a934e7. Their briefs, plans and reports are in issues/closed/solo-leaf-implement/<leaf>/. What changed:

1. implement-seat-restart: in an `implement: inline` repo, slot A's session is reset in place (/clear for claude and agy, /new for codex and pi) between plan.synthesis and implement, with a same-pane restart as the fallback.
2. b-only-review: on inline leaves, the initial check.review prompts and waits on B only. A B terminal in hc `error` is restarted once per phase visit, and a second error fails the leaf.
3. added-test-gate: an added test file needs a `Test-Change` trailer naming it. Fixtures, goldens and snapshots are exempt from that new rule. A cut-ledger glob excuses only deletions it lists.
4. test-step: on inline repos, plan.synthesis is a test step with a short plan.md (gap decisions, proof form per criterion, red command). There is no violation proof and no A review. Proof order (#187): recorded run, then a kept e2e test, then a step in a kept e2e test, and a new test file last.
5. test-brake-e2e: a paid e2e case proving the planner reuses a test.

Task: find every human and agent doc the change made stale and update it to state the current behavior: docs/README.md, docs/guide/, docs/reference/, docs/reference-index.md, README.md, src/AREA.md, tests/AREA.md and skill reference files under skills/ that the leaves did not already edit. Use `git diff 080fa0ff 61a934e7` to see what the leaves already updated. Describe current state only, not history. Change no code, no tests and no file under issues/. Make no wording edits beyond what is stale.

When done, commit only the doc files you changed on main, in one commit with the message `docs: describe the inline seat reset, B-only review, added-test gate and test step`. Do not push and do not add a co-author. Then report back to the address that sent this task: the commit SHA, each file changed with one line on why, and each doc you checked and left unchanged.
