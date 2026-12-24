# Brief: rebase-failure-truth

## What

When the command's merge turn or land run cannot rebase a leaf, the leaf always goes to `check.repair` with git's own words, and the next leaf in the queue gets its turn. The code that guesses the cause a second time goes, and the repair rules for a conflict become shorter and correct.

## Why

Today git's output is thrown away. If git refuses before the rebase starts, the clean-up command fails too, the leaf keeps the merge turn, and no other leaf in that repo can merge. If git stops for another reason, such as a commit signer that does not work, the repair agent is told "conflict" and finds none. The land run and the merge turn also work out `conflict` or `dirty` separately and can disagree.

## Done-criteria

1. When git stops a leaf's rebase, at the start of the merge turn or in the land run after a refused push, the leaf moves to `check.repair` with reason `conflict`, and the recorded exit holds what git printed. On a lifecycle leaf the repair agent's prompt holds it too; a direct leaf gets no prompt, as today. This is true for a real conflict and for another failure such as a commit signer that does not work.
2. When git refuses the rebase before it starts, such as a repo hook that says no, the leaf moves to `check.repair` with the hook's message in the same pass, and the same pass starts the next leaf in the queue whose own rebase works.
3. The exit reason comes from the step that failed: a failed rebase is `conflict` even when the worktree also holds uncommitted work, and an unapplied result because of uncommitted work is `dirty`, the same at the turn start and in the land run. Uncommitted work is kept as it was.
4. A batch record marked applied with no top, with no live land run and no push that landed, gets a fresh build on the next pass. It starts no land run of its own and is not reported as a conflict.
5. The check.repair rules for a `conflict` or `dirty` exit tell the agent to: commit outstanding work before the rebase; rebase onto the current remote default branch; keep remembered conflict answers unstaged and read them before staging; treat `refusal` as what git printed for the first commit that stopped, which may name a cause other than a conflict; when git refuses the agent's own rebase for a cause outside the leaf, take the existing `failed` stop with git's message and never bypass a hook or a signer; and keep deleted the lesson lines this branch deleted while main's new lines stay. The lesson clean-up command is gone from the rules. The implement-issue refresh also keeps remembered answers unstaged and reads them before staging.
6. The merge-issue skill, the merging guide and the state reference describe the exit as it now works: `refusal` is present on `gate` and `conflict`, the exit's fields are listed once, in the state reference (the guide keeps its operator table and repair.md keeps the prompt fields its agent reads), and the operator's `phase <slug> merged` call is described as restacking after a refused push and leaving the leaf in merge for the next pass, without failing the call.
