# Design: pair-count-removal

## Binding decisions, verbatim

### Session signposts (issues/chart/codex-transcript/forks/signposts.md `## Taken`, A's picks under Full autopilot, 2026-12-12)

- 2a, the operator's words "do the cleanup of all the redundant leftovers" and the value removing over adding. Avoids dead measuring code kept by habit.
- 4a, removing over adding, within the operator's "GitHub issues hold only actual issues". Avoids a new record type that also rots.
- 5a, the earlier signpost 5a plus the standing paid grant. Avoids a fix that passes only on a stand-in. (For this leaf: free proofs only; no paid or live run is needed.)
- 6a, nothing in the charts needs a write elsewhere. Avoids writes on client repos' main.

Question 2a as printed: "Delete everything that existed only to measure: flag, log field, both scoreboard lines, the seed, the dated steps. Old rows stay readable. The rule itself stays."

### Removal shape (issues/chart/pair-repair-cleanup/forks/removal.md `## Taken`)


A's picks under Full autopilot, 2026-12-12. No standing consultant dissent.

1. Stale `--pairs` callers: the flag is deleted outright. A seat that read the old repair.md gets `unknown flag --pairs` (exit 1, nothing moves) and the same move without the flag succeeds. Reason: signpost 4a and 2a, removing over adding. Rejected: accept and ignore the flag for a period (a fallback with a later removal promise).
2. Log field: `logSchema.pairs` and the `logMove` writer go; old rows load by `z.object` key stripping, never rewritten. Reason: Charting proofs below. Rejected: keep an optional retired field (a field with no writer).
3. repair.md: only the counting clause and the `--pairs <n>` arguments go; the pair definition stays because "A pure pair Fix is B's" and the mixed-list split use it. Reason: the lock "pair repair stays". Rejected: removing the word "pair".
4. Split: one leaf carries code, skill, docs and tests, since command and skill switch together through `~/.akrogon/current` and either half alone breaks every B repair exit. Reason: evidence (z8 K5, L4).
5. #198: closed at the handoff review with `akrogon close` as a cancelled reading, not via leaf sources; `closeLocked` removes the mirror. Reason: the cancel is true now whatever lands; SKILL.md `## Handoff` close rule.
6. Old records (door steps on main now): remove the live 2026-12-21 Pending step in `issues/chart/final-contract-check/CHART.md`; cut the sentence "The two-week reading is due 2026-12-21." from the Done bullet in `issues/chart/pair-repair/CHART.md`, keeping the release and baseline facts. Other history lines stay. Reason: a live date would be swept up as deferred work (signpost 1a). Rejected: pointers beside each old step; rewriting decided-then records.


Exclusions: Taken 5 (#198 close) and 6 (old chart records) are door steps on main, not this leaf; this leaf touches nothing under `issues/`.

### Standing design

/home/ivan/.akrogon/releases/224ecef3ec68e29ed5dfc37d9a71b542c963751f/skills/chart-issues/assets/standing-design.md

How it applies here:

- Proof order: every criterion is reached by a kept small test in `tests/` (phase, scoreboard, command-reference) adapted in place, or by a recorded run (criterion 5's search). No new test file is expected; no build, boot, browser, live or paid run.
- Deletion line: the `tests/phase.test.ts` tests that assert the `--pairs` requirement, the logged count and the `--pairs` refusals on other call shapes ("B repair moves to merge and check.fix are refused without --pairs, …", "B repair moves accepted with --pairs write the pairs count into the log row", "--pairs is refused with its reason on other moves, …") hold outdated expectations of a removed rule: delete or rewrite them with that reason. Coverage those tests give to other behavior survives: the `--check` form and the unedited red return (criterion 1), the direct leaf and slotless recovery moves, and the `fix_rounds` increment in "log rows written without pairs still parse in the move path and fix_rounds increments unchanged" (criterion 3: its seeded rows now carry `pairs` and use the slug of the leaf the test then moves, so the moved leaf has a counted history).
- Criterion 2's proof: the test "--pairs is refused with its reason on other moves, …" is cut to two shapes, B's former required shape (`merge --slot B` from check.repair on a non-direct leaf) and one other shape, each asserting a non-zero exit, `--pairs` in stderr and the leaf's state and log bytes unchanged; its bad-value cases go, since one parser line now refuses every value. The help listing is proven by a recorded run of the worktree's `akrogon phase --help` showing no `--pairs` (`tests/cli-help.test.ts` derives help from `VERB_OPTIONS`, so it needs no edit). `tests/command-reference.test.ts` checks `docs/reference/commands.md` against its phase contract string, which loses `[--pairs <n>]`.
- The test titled "a direct leaf merges from check.repair without --pairs and slotless recovery moves keep working unchanged" keeps its coverage and drops `--pairs` from its title.
- Fixed expectations: every other `--pairs 0` argument in `tests/` (phase, receipt-gates, batch-merge, merge-red-exit, timing) is dropped, since strict parsing would refuse it; the tests keep testing what they test.
- A test never keeps a hand-copied list: criterion 5 is a recorded search, not a test that lists files.

## Leaf architecture

Owned surfaces:

- `src/phase.ts`: `transition` (the `pairMove` require-and-refuse block and its `pairs` parameter), the commit path that passes `pairs` to `logMove`, `phaseCommand` (the `rawPairs` parameter and its parse, and the `pairs` argument to both `transition` calls).
- `src/akrogon.ts` `case 'phase'`: the `values.pairs` argument to `phaseCommand`.
- `src/usage.ts` `VERB_OPTIONS.phase.pairs`. Help text derives from `VERB_OPTIONS`; there is no separate usage string.
- `src/log.ts`: `logSchema.pairs` and `logMove`'s `pairs` parameter and spread. `logSchema` stays a plain `z.object`, which strips unknown keys; that is what keeps old rows loading (charting proof in readiness.yaml).
- `src/scoreboard.ts` `leafRounds` and `roundsLines`: the pair sum, the trip count and its `failedFromFix` resumption state, `LeafCounts` fields used only by the two blocks, both blocks and their "no data" strings. The repair-rounds lines, the zero-round share and `scoreboardCommand`'s other measures stay.
- `skills/check-issue/repair.md`: the sentence part "is a pair, counted once per such Fix as the `n` of this visit's `--pairs` exits; a pure proof correction with no product-code change is not a pair, and the count is an explicit 0 when there are none" loses only its counting parts (the definition of a pair and "a pure proof correction with no product-code change is not a pair" stay); the inconsistent-red bullet's `--pairs <n>` and "a leaf returned unchanged passes 0, and `n` otherwise counts this visit's pairs"; the finish paragraph's two `--pairs <n>` and "`n` counts this visit's pairs as the repair split above defines, an explicit 0 when there are none, `failed` keeps only `--reason`, and direct-leaf lines are unchanged" (the last two clauses were the flag's exceptions and go with it; "on a non-direct leaf" before the two finish commands goes too when it only scoped the flag, and stays where it scopes B's repair). Taken 3's "counting clause" covers these words.
- Docs: `docs/guide/09-lifecycle.md` "Repair (`check.repair`) and exceptions (`check.fix`)", `docs/guide/10-merging.md` step 3, `docs/reference/commands.md` (phase row; scoreboard row's description of the two blocks), `docs/reference/state-and-phases.md` (usage line and the `--pairs` bullet), `docs/reference/files.md` (`log.jsonl` row), `src/AREA.md` (phase.ts entry), `tests/AREA.md` (phase.test.ts entry, and the `tests/scoreboard.test.ts` sentence inside the `tests/timing.test.ts` bullet, which drops "B pair repairs and A trips per merged leaf"). Also the `src/scoreboard.ts` comment above `leafRounds`.
- Tests: `tests/phase.test.ts`, `tests/scoreboard.test.ts` (ledger comments describing pre-window pair counting and trip resumptions go with the rules; the round inputs and the rows carrying `pairs` stay, so the nine-merge denominator and the round totals do not change), `tests/command-reference.test.ts` (phase usage contract), and the `--pairs 0` arguments in `tests/receipt-gates.test.ts`, `tests/batch-merge.test.ts`, `tests/merge-red-exit.test.ts`, `tests/timing.test.ts`.

Consumers of what changes:

- `phaseCommand`'s positional parameters: `src/akrogon.ts` `case 'phase'` and `tests/merge-attempts.test.ts` (which builds a call with seven arguments plus `pressureDir`); removing the trailing `rawPairs` leaves both valid. Open for the plan: confirm no other caller passes a ninth argument.
- `commitMove` (exported) loses its trailing `pairs` parameter; its outside callers (`src/land.ts`, `src/next.ts`, `tests/batch-dispatch.test.ts`) pass at most eight arguments, so they stay valid.
- `logMove`: called only from `src/phase.ts`; readers of log rows (`readLog` and its users: scoreboard, status History, timing, flaky, mergedSlugs) never read `pairs` after this change.

Exclusions:

- Anything under `issues/` (the #198 close and the old chart records are door steps on main).
- Other repos' logs and charts (signpost 6a).
- `abandonedCaptures` "pairs" in `src/phase.ts` and red/green pairs in `src/flaky.ts`: the same word, a different mechanism.
- `fix_rounds` counting and the repair-rounds scoreboard lines: not trial code.
- `learnings/LESSONS.md`: the plan-issue fixture arithmetic line is a general learning, not retired here.

Release note for the reviewer: the B reviewing this leaf runs the installed release, so B still passes `--pairs` on its own exits until this leaf's release links; the leaf's tests run the worktree CLI. A B session that read the old repair.md and exits after the link gets the unknown-flag refusal and the same move without the flag succeeds; that is the accepted cost (Taken 1). The only open worktree at charting (`codex-lock-transcript`) held no `--pairs` in its diff; a leaf branched later that adds such a call goes red at its own land and is repaired by dropping the flag.
