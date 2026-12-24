# What to build

## Question

Decision record under Full autopilot (A answers). Evidence: slots/merged/map.md, read 2026-12-17.

### 1 · What happens when the merge turn's rebase fails?

Research: better-than-training · direct/base-probe.log, src/batch.ts:97-102, 2026-12-17 · git's words are dropped, and a refusal before the start throws and blocks the repo's queue · it added the queue block, which the intake did not know.
- 1a: every failed rebase exits to check.repair as `conflict` with git's output in `refusal`; no abort call. Cost: a non-conflict failure still goes through the repair seat.
- 1b: sort conflicts from errors by unmerged files. Cost: wrong on remembered conflicts.
- 1c: throw the error. Cost: the queue stays blocked.

### 2 · Who decides between `conflict` and `dirty`?

Research: better-than-training · src/land.ts `dirtyOrConflict`, src/next.ts `mergeTurn`, src/phase.ts `restack` · the answer is known at the failing step and then guessed again · it turned a fix into a deletion.
- 2a: the failing step. Cost: one kept race test moves its trigger.
- 2b: keep the later status reads. Cost: the land run and the turn can disagree.

### 3 · What happens to an applied batch record with no top?

Research: better-than-training · writers of `applied: true`, `batchGuards` in src/phase.ts · no writer makes one, and two gates are skipped without a top · it ruled out relaunching land.
- 3a: delete its own exit; it gets a fresh build like any unapplied record. Cost: one condition.
- 3b: keep it through the shared exit helper. Cost: code for a record nothing writes.

### 4 · How does the repair seat redo the rebase?

Research: better-than-training · git 2.56.1 probes, link-heal review-B.md · the written order fails on uncommitted work, and remembered text can be staged unseen · it added the flag and the read.
- 4a: commit first, rebase onto the current remote default branch, `--no-rerere-autoupdate`, read remembered text before staging; the same flag in implement-issue. Cost: the target can differ from the recorded base.
- 4b: the same with the recorded base. Cost: two rules for two seats, and an older target.

### 5 · Does the lesson clean-up command stay in repair.md?

Research: better-than-training · src/lessons.ts, src/phase.ts `batchGuards`, git log of 13 repos · the land gate refuses the same lines, the six conflicts all printed `none`, and one such commit exists · it made the command removable.
- 5a: one clause replaces the command, its paragraphs and its test. Cost: a missed line costs one gate exit after a full verify.
- 5b: keep it. Cost: the longest line in the rules for a rare case that is caught anyway.

## Findings

slots/merged/map.md, with rebuttals. Standing dissent, batch map-rebuttal, label n2: keep the recorded base (4b), and keep git's output out of the prompt (against 1a's carrier).

## Charting proofs

- 2026-12-17, git 2.56.1, scratch repos, no identity, removed or left in the session's temp folder: a remembered conflict and a failing signer both leave no unmerged file; `git rebase --abort` with nothing in progress exits 128; forced worktree removal cleans a stopped rebase; `-q -c advice.mergeConflict=false` leaves two stdout and three stderr lines; `--no-rerere-autoupdate` keeps the file unmerged and `--continue` refuses until it is staged.
- 2026-12-17, main 4ee72b8a, `bun test --timeout=120000 <direct/base-probe.test.ts>`, fixture repos only, cleaned by the fixture: results in slots/merged/map.md `## Base probe`. Limit: shows the turn start, not the land restack.

## Taken

A's picks (Full autopilot), 2026-12-17:
1. 1a, signposts 4a and 1a. Rejected 1b (reproduced wrong) and 1c (reproduced blocking).
2. 2a, signpost 1a. Rejected 2b: more code for a worse answer.
3. 3a, signpost 2a. Rejected 3b: code for a record nothing writes.
4. 4a, signpost 2a, one rule for both seats. Rejected 4b on the checked property in the rebuttal record.
5. 5a, signpost 2a and "Less code is always better". Rejected 5b: the gate already catches it.

One leaf: the code changes touch the same functions and the text describes the result.

Correction at leaf review, A's, 2026-12-17: pick 1 covers the merge turn and the land run, not the operator's `phase <slug> merged`. Pick 4 gains one clause: a cause outside the leaf takes the existing `failed` stop, and a hook or signer is never bypassed.
