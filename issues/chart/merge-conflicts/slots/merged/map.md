# Merged: opening map (2026-12-17)

Root, all three notes: the code knows whether the rebase failed or the worktree was dirty, drops that answer and git's output, then guesses later from `git status`.

## Carried

- M1 [h7, r9, w1] One reason, set where it happens. `restack` returns `conflict` when `buildStack` failed, else `dirty`. Delete `dirtyOrConflict` (src/land.ts:350-355) and the second status read (src/next.ts:1684-1688). `mergeTurnExit` drops its `base` parameter [w1], always `record.built_on`.
- M2 [r9, w1] Delete the topless-batch exit (src/next.ts:1588-1613) and its test. The branch above it then tests `applied` alone [r9], so a topless record relaunches land instead of waiting in silence. No writer makes one; no open state holds one. Answers h7's stranding concern.
- M3 [h7, r9, w1] Keep git's words. `buildStack` returns git's output on a failed rebase and the exit carries it in the existing `merge_exit.refusal`, which the prompt already prints. No sorting, no new field.
- M4 [w1, A's probe] Run that rebase with `-q` and `-c advice.mergeConflict=false`. Probe 2026-12-17, git 2.56.1: a conflict then prints 2 lines on stdout and 3 on stderr, with no carriage returns and no advice to continue a rebase that is gone. Both streams are kept.
- M5 [h7] Delete the `git rebase --abort` in `buildStack`. Probe: forced worktree removal cleans a stopped rebase (exit 0). When git refuses before starting, abort exits 128, so today `buildStack` throws, the batch stays and the queue retries that leaf first every pass.
- M6 [h7, r9, w1] repair.md conflict sentence: commit outstanding work first, then rebase. Today's order is refused by git.
- M7 [r9, w1] The same sentence rebases onto the current `<remote>/<default_branch>`, as implement-issue does. Position differs, see Differences.
- M8 [h7, r9, w1] Remembered answers in the repair seat's rebase: add `--no-rerere-autoupdate`. Probe: the file stays unmerged with the remembered text in place, and `--continue` refuses until it is staged. One observed bad remembered answer (link-heal).
- M9 [r9] Replace repair.md's `bun -e` lesson command and its two paragraphs with one clause: a `learnings/LESSONS.md` line this branch deleted stays deleted, because the union merge can bring it back. Delete tests/lessons.test.ts "solo cleanup command…", which runs that line. The land gate already refuses a resurrected line and names it. implement-issue's refresh rebases more often and never had the command. Printed `none` in every one of the six conflicts; one such commit exists in 13 repos (framework e092b7f3a5, 2026-11-18). r9's "never" was wrong. Cost if missed: one gate exit after a full verify.
- M10 [h7, w1] Docs: keep the field list in docs/reference/state-and-phases.md only. skills/merge-issue/SKILL.md drops its Fields column and links there, and drops "or the turn failed before apply". The guide keeps its operator table with the `conflict` row and outcome 1 corrected.
- M11 [h7] skills/merge-issue/SKILL.md:55 and guide 10:62 say a manual `phase <slug> merged` pushes again after a restack. The code restacks and returns (src/phase.ts:1112). Correct the text.
- M12 [w1] "a wake cannot replace the conflict exit of a live land restack" triggers its wake through the deleted calls (`git status`, `--abort`). Move the trigger to the failed rebase itself, keep the assertions. Two exact-match assertions change.
- M13 [w1] Proof: one added `refusal` contains `CONFLICT` assertion in each of the two kept conflict tests, and a recorded failing-signer run, red before and green after. Add a recorded refusing-hook run for M5.

## A's leanings

Build M1 to M13 as one leaf. Same functions, and the text describes the result.

## Differences

- D1. M7: h7 keeps the recorded base (0 of 6 needed the change). A leans current main: one rule for both seats, same length, and land rebases onto current main anyway.
- D2. M3: h7 prefers pointing the prompt at state, for prompt corruption and size. A leans inline: `hc send` pastes the text and submits once, gate refusals with newlines already travel this way, and M4 makes it about five lines.
- D3. M8 for implement-issue's refresh too (w1 leans yes). A leans yes: one flag, the same trigger. Never observed there.
- D4. M9 is one note's point. h7 keeps the command and swaps ORIG_HEAD for a recorded head. Probe: ORIG_HEAD is the old head after a continued rebase.

## Not carried

- Reusing `mergeTurnExit` for the topless batch [h7]: M2 removes the case. Ground: extra moving part.
- Showing git's error on the manual command [h7]: the next pass exits with it. Ground: extra moving part.
- Removing `base` from the exit, folding `mergeTurnExit` into `repairExit` [w1 raised, rejected]: breaks in-flight leaves, needs flags.
- h7's wider retry wording (guide 10:58, guide 12:177, commands.md:24): the text says land restacks and retries once, which is true when the restack applies. Ground: the conflict row beside it already covers the other case.
- Changing src/self-update.ts, the attempt row's `built_on`, an unedited-return check [h7, w1, research]: no recorded case, adds code.
- Second reader, prevention, another merge method: signposts 1a, 3a.

## Rebuttals, batch map-rebuttal (2026-12-17)

- M2 [v5, n2] Testing `applied` alone is not enough (the locked re-check also needs the top), and relaunching land on a topless record skips two gates: `batchGuards` runs the issue-file and citation gates only with a top (src/phase.ts). Checked, right. Changed: a topless record gets a fresh build and never starts land.
- M7 / D1 [n2 defends the recorded base; v5 no disagreement] Dropped on a checked property: every later turn and land run rebases onto the fetched remote tip, and implement-issue already uses it, so an older target can only leave work over. n2's note carries: review-B.md records the actual target beside the exit's `base`, which repair.md already asks for. Standing dissent.
- M3 / D2 [n2 defends reading state; v5 no disagreement] Dropped on a checked property: gate refusals travel the same prompt today with no bound (`Uncommitted work in …`, missing citations), and state-only reading adds a condition in `mergeExitContext` plus an instruction. Limit stated: a hook that prints past the argument size limit could stop a new seat's start. No recorded case. Standing dissent.
- M4 [n2 would drop the flags if only for transport] Kept: git's advice tells the reader to run `git rebase --continue` on a rebase that is gone.
- M8 [n2] The flag stops staging, not the fill-in. Right, the probe showed the remembered text in the file. Changed: one clause to read it before staging.
- M9 [n2] Main's new line with the same name must survive. Right. Changed: the clause covers the exact lines this branch deleted, and main's new lines stay.
- M10 [v5] state-and-phases says `refusal` is gate-only. Right, added.
- M3, M6 [v5] repair.md must say what `refusal` holds on a conflict, and that it covers only the first commit that stopped. Right, added.
- M11 [v5, n2] Guide 10:62 makes no such claim. Right, only the skill changes, both halves of its sentence.
- M12 [v5] The wrapper must match `rebase` after `-c`. Right, added.
- M13 [n2] Do not pin git's word `CONFLICT`. Right: the two kept tests check the text is there, and the recorded runs show both streams.
- M5 [v5] Without the abort, git leaves one unresolved remembered-conflict entry in the shared cache. It holds no answer. Accepted, no cleanup code.

## Base probe (A, 2026-12-17, main 4ee72b8a)

direct/base-probe.test.ts with direct/base-probe.log. Refusing pre-rebase hook: two passes exit 1 on `git rebase --abort` code 128, the leaf stays in merge with an unapplied batch and the next leaf never launches. Failing signer: the leaf exits with `{"reason":"conflict","base":…}` and no cause.
