# Uncommitted handoff

2026-09-11. Leaves init-issues and seed-issue reached merged with HEAD still at the main tip: B never committed, both reviewers said ready, and merge recovery saw an ancestor of main. The forced worktree removal then deleted the work.

Fixes: `akrogon phase` refuses the move to check.review on a dirty worktree, merge recovery refuses a dirty worktree, worktree removal is no longer forced. Reviewers should still confirm the reviewed commit is ahead of base and the tree is clean.

Applied 2026-12-01 by src/phase.ts:425 and src/phase.ts:512: requireClean refuses a dirty worktree on every phase move and requireNonEmpty refuses an empty branch before check.review; src/reconcile.ts:684 with src/reconcile.ts:266 refuses to remove a leaf worktree with uncommitted changes.
