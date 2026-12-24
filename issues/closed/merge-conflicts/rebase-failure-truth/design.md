# Design: rebase-failure-truth

## Binding decisions, verbatim

### Operator's words (issues/chart/merge-conflicts/INTAKE.md, 2026-12-17)

"I don't want any crazy revolutionary ideas; I just want to fix and improve what's already there, just like the fix you had given me." "Less code is always better. Elegance, simplicity, and clarity beats everything."

### What to build (issues/chart/merge-conflicts/forks/what-to-build.md)

A's picks (Full autopilot), 2026-12-17:
1. 1a: every failed rebase exits to check.repair as `conflict` with git's output in `refusal`; no abort call. Cost: a non-conflict failure still goes through the repair seat. Rejected 1b, sort conflicts from errors by unmerged files: reproduced wrong, a conflict git remembers leaves no unmerged file. Rejected 1c, throw the error: the queue stays blocked.
2. 2a: the failing step decides between `conflict` and `dirty`. Rejected 2b, keep the later status reads: more code for a worse answer.
3. 3a: the topless record's own exit is deleted; it gets a fresh build like any unapplied record. Rejected 3b, keep it through the shared exit helper: code for a record nothing writes.
4. 4a: commit first, rebase onto the current remote default branch, `--no-rerere-autoupdate`, read remembered text before staging; the same flag in implement-issue. Rejected 4b, the recorded base: two rules for two seats, and an older target.
5. 5a: one clause replaces the lesson clean-up command, its paragraphs and its test. Cost: a missed line costs one gate exit after a full verify. Rejected 5b, keep it: the land gate already refuses the same lines.

### Signposts (issues/chart/merge-conflicts/forks/signposts.md)

A's picks (Full autopilot), 2026-12-17: 2a, change an unseen failure only when the change removes code, adds next to none, or corrects a wrong instruction. 3a, these stay: rebase as the method, one merge turn per repo, B as the repair seat, the phases, no second reader. 4a, the command passes on what git said and the repair agent reads it. 5a, free recorded runs, red before and green after, and the kept tests; a new step only under the keep rule.

### Standing design

/home/ivan/.claude/skills/chart-issues/assets/standing-design.md. For this leaf: criteria 1 and 2 and the land-run half of criterion 3 are fixed bugs, each shown by a recorded run red on the base and green after. issues/chart/merge-conflicts/direct/base-probe.test.ts in the registered checkout reproduces both at the turn start and can be copied as the throwaway script. Its import paths point at the registered checkout and must point at the leaf worktree. Its signer case breaks signing for both leaves, so only its hook case needs a next leaf that merges; a hook that refuses every rebase also refuses the next leaf's, so the hook must refuse the first leaf only, or the next leaf must need no rebase. The probe prints state, not the prompt: the proof of criterion 1 must read the whole task text the repair agent got, at both entry points, because git's output has several lines and the probe's `prompts` helper keeps only the first. Two kept tests gain one assertion each, that `merge_exit.refusal` is there. Keep reason: a later change could drop git's text again, the repair agent would be told "conflict" with no cause, and no kept test reads that field on a conflict. Do not pin git's wording. Criteria 5 and 6 are read in the diff by the reviewing seat, with no test on document text.

## Held disagreements

- Not a decision, the decision stands. Against what-to-build 4a (rebase onto the current remote default branch). Fact: all six recorded conflicts were repaired and landed on the recorded base. Consequence named: a newer target can hide the first failure or bring another. Raised in chart merge-conflicts, batch map-rebuttal, label n2. Dropped by A under autopilot on 2026-12-17: every later turn and land run rebases onto the fetched remote tip anyway, and implement-issue already uses it.
- Not a decision, the decision stands. Against carrying git's output in the prompt (what-to-build 1a). Fact: a hook controls its own output, and a new seat gets its prompt as one argument. Consequence named: a very large output could stop the repair agent from starting. Raised in chart merge-conflicts, batch map-rebuttal, label n2. Dropped by A under autopilot on 2026-12-17: gate refusals already travel this way with no bound, and the rebase prints about five lines.

- Not a decision, the decision stands. Against describing the relaunch of a lost land run in the merge-issue skill and the guide without saying it needs a top. Fact: a record with no top is rebuilt instead. Raised in chart merge-conflicts, batch leaf-review-1, label q3. Overruled by A at leaf review on 2026-12-17: nothing writes such a record, so the sentence would describe a case no reader can meet.

## Leaf architecture

Owned surfaces:

- src/batch.ts `buildStack`: the failed result carries git's output, both streams, since conflict lines are on stdout and other errors on stderr. The rebase runs with `-q` and `-c advice.mergeConflict=false`, so the text holds no progress characters and no advice to continue a rebase that is gone. The `git rebase --abort` call goes: the forced worktree removal in `finally` already clears a stopped rebase, and abort fails when no rebase started. Accepted: without the abort git can leave one unresolved entry in its shared conflict memory; it holds no answer, and no clean-up code is added.
- src/phase.ts `restack` and `Restacked`: the failed result says `conflict` (with git's output) when `buildStack` failed, else `dirty`. The other caller, the operator's `phase <slug> merged` in `phaseCommand`, ignores the result and keeps its behavior and its `rerun rebase …` line: the leaf stays in merge and the next pass rebuilds it. `restack` itself makes no exit.
- src/land.ts `landAttempt`: uses that reason and output for the exit and the attempt row's cause. `dirtyOrConflict` goes. The exit keeps the rejected `top` and the new `base`.
- src/next.ts `mergeTurn` and `mergeTurnExit`: a failed build exits `conflict` with git's output, an unapplied top exits `dirty`, with no second status read. `mergeTurnExit` needs no `base` parameter, since it is always the record's `built_on`. The block for an applied record with no top goes. Such a record must then reach the fresh build: the locked guard that returns on an applied record must let it through. The checks before it stay: `reconcileBatch` first settles a record whose push landed, and a live land run keeps its record. `batchGuards` in src/phase.ts skips the issue-file and citation gates without a top, so land must never start on it.
- `mergeExitContext` in src/next.ts already prints `refusal` and needs no change. `mergeExitSchema` in src/state.ts needs no new field.
- tests/merge-red-exit.test.ts: "a legacy applied batch with no top exits in the turn with cause conflict" goes, its expectation being the removed behavior. "a wake cannot replace the conflict exit of a live land restack" fires its wake through the removed `--abort` and `status` calls; the trigger moves to the failed rebase, after it fails and before the wrapper returns, and the race assertions stay. The wrapper must find `rebase` anywhere in its arguments, because `-c` comes first. "a refused push whose restack conflicts exits to check.repair" and "an unrebaseable holder exits to check.repair without a land run" gain the `refusal` assertion. "a conflict after the second push refusal belongs to a fresh turn" matches the exit exactly and changes to allow the new field.
- tests/batch.test.ts "a holder conflict reports failure and leaves the branch unchanged" matches `{ ok: false }` exactly and changes the same way.
- tests/lessons.test.ts "solo cleanup command retires a union-resurrected lesson in a consumer repository" runs the command out of repair.md and goes with it. The survivors for the same bug are "buildStack re-removes a retired lesson line the union merge resurrects" in tests/batch.test.ts and the tests of `retiredLessonsPresent` in tests/lessons.test.ts, which call the gate's function directly. The functions in src/lessons.ts stay, since `buildStack` and the gate use them.
- skills/check-issue/repair.md `## check.repair`: the `conflict` and `dirty` sentence, the `bun -e` block and the paragraph after it. The clause for a cause outside the leaf uses the `failed` stop the skill already has and adds no new route. The list of prompt fields in the paragraph beginning "A leaf arriving from merge" stays. The rule that an existing expectation changes only with a cited source stays, and so do the recorded target, prior head, resolved head and range-diff.
- skills/implement-issue/SKILL.md, the paragraph beginning "A refreshes the leaf branch": the flag and the read before staging, nothing else.
- skills/merge-issue/SKILL.md: the exits table loses its Fields column, the sentence before it loses its field list, and the last paragraph of `## The merge turn` loses its `{reason, base}` shape, with one link to the state reference; the `conflict` row says the rebase or restack failed and drops "or the turn failed before apply"; the sentence on the operator's `merged` call loses "and pushes again", and names the one case that neither lands nor fails the call: a refused push restacks and leaves the leaf in merge. Every other call that does not land fails, as today.
- docs/guide/10-merging.md: the `conflict` row and repair outcome 1. docs/reference/state-and-phases.md: `refusal` and the meaning of `conflict`. src/AREA.md: the `merge_exit (…)` field list in the land part of its `src/phase.ts` entry goes, with a link to the state reference.

Exclusions:

- A second reader for conflict repairs, conflict prevention, another merge method, a new exit reason or phase: ruled out by signposts 1a and 3a.
- src/self-update.ts, src/sync.ts and src/prune.ts run their own rebases and use none of these results.
- The attempt row's `built_on`, a check for a leaf returned unedited, and removing `base` from the exit: no recorded case, or it breaks leaves in repair during the update.

Open for the plan: the script that shows the land-run half of criteria 1 and 3, since the base probe covers the turn start only. The kept land-run tests already build a restack conflict. For criterion 3 the uncommitted work must appear after the land gates, for example from a `pre-push` hook: any earlier and the exit is `gate`. The leaf review saw that case on main 4ee72b8a exit `dirty` although the rebase failed, which is the red run.
