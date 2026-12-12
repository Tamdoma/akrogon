# Merged: map (pair-repair-cleanup)

Batch `map`, labels n6, t7, z8 (key slots/keys/map.b64). Inspected at 85aff612, 2026-12-12. Tags are provenance only.

## Removal surface

- S1 [n6 t7 z8] Flag: `src/phase.ts` `transition` `pairMove` block, the `pairs` param through the commit path, `phaseCommand` `rawPairs` parse; `src/akrogon.ts` `case 'phase'` `values.pairs`; `src/usage.ts` `VERB_OPTIONS.phase.pairs` and the phase usage string.
- S2 [n6 t7 z8] Log field: `src/log.ts` `logSchema.pairs`, `logMove` `pairs` param and spread.
- S3 [n6 t7 z8] Scoreboard: `src/scoreboard.ts` `leafRounds`/`roundsLines` pair and trip counters, `failedFromFix`, `LeafCounts.slug/ts` used only by those lines, both printed blocks and their two no-data strings. Repair-rounds lines and the other measures stay (they predate the trial, `0e4f8aa9`) [z8].
- S4 [n6 t7 z8] Skill: `skills/check-issue/repair.md` counting clause in the repair-authority paragraph, `--pairs <n>` on the unchanged-return bullet, `--pairs <n>` on both finish commands. `skills/check-issue/SKILL.md` holds none [z8].
- S5 [n6 t7 z8] Docs: `docs/reference/commands.md` (phase and scoreboard rows), `state-and-phases.md` (usage line, `--pairs` bullet), `files.md` (log.jsonl row), `docs/guide/10-merging.md` step 3, `src/AREA.md`, `tests/AREA.md`.
- S6 [n6 t7 z8] Tests: `tests/phase.test.ts` dedicated `--pairs` tests and plain uses, `merge-red-exit.test.ts`, `timing.test.ts`, `receipt-gates.test.ts`, `batch-merge.test.ts` drop the flag (strict `parseArgs` would refuse it); `scoreboard.test.ts` expected lines; `command-reference.test.ts` usage string.

## Points and options

- P1 [n6 t7 z8] One leaf carries S1–S6. Command and skill switch together through `~/.akrogon/current` [z8 L4]; skill first or command first each breaks every B exit [z8 K5].
- P2 [n6 t7 z8] Delete the flag outright. A B session that read the old repair.md gets `unknown flag --pairs`, exit 1, and retries after re-reading the skill. Cost: one failed call per such seat at the release moment.
- P3 [n6 t7 z8] Delete `logSchema.pairs` and rely on `z.object` key stripping. Evidence: `logMove` already writes an undeclared `failure` key and those rows load [z8 L1]; read-only probe with `logSchema.omit({pairs:true})` parsed all 6 marked rows of 2,080 [n6 F2].
- P4 [n6 t7 z8] Old-row proof in kept tests: rewrite `tests/phase.test.ts` "log rows written without pairs still parse in the move path and fix_rounds increments unchanged" so its seeded rows carry `pairs`, keeping its `fix_rounds` assertion [z8 K3a], and keep `pairs` rows in the scoreboard ledger [n6 F3, t7].
- P5 [n6 t7 z8] repair.md keeps the pair definition: "A pure pair Fix is B's" and the mixed-list split use it. Only the count goes.
- P6 [n6 t7 z8] #198 closes by `akrogon close Tamdoma/akrogon#198 --by <reason>` as a cancelled reading, not through leaf sources; then `akrogon pull` drops the mirror (`pullSeeds`), a hand delete would come back [z8 L3]. The comment says the reading was cancelled, not delivered [n6].
- P7 Old chart records (door step on main; a leaf cannot touch `issues/`, `requireNoIssueFiles` [n6]): remove the live `final-contract-check/CHART.md` Pending step [n6 t7 z8]; also cut the "The two-week reading is due 2026-12-21." sentence from the Done bullet in `pair-repair/CHART.md`, keeping the release and baseline facts [n6 z8]; record the cancel once, in this chart [n6].
- P8 [n6 z8] Scoreboard fixture: the `a-fix`, `a-rf`, `a-vf` leaves also feed repair-rounds totals (six review, three merge rounds over nine merges); keep their rows and change only expected lines.
- P9 [n6 z8] The `fix_rounds` increment assertion inside the `--pairs` test block must survive the deletions.
- P10 [t7 z8] Done check: a search for the literal `--pairs` over `src/`, `skills/`, `docs/`, `tests/` finds only kept old-row fixtures.
- P11 [z8] The B reviewing this leaf runs the installed release, so it still passes `--pairs` on its own exit; the leaf's tests run the worktree CLI.

## A's leaning

P1–P11 as written. No question remains that evidence, the locks (signposts 2a, 5a, 6a, the operator's words) or the skill's close rule do not settle.

## Not carried

- Accept and ignore `--pairs` for a period [t7 z8]: a fallback with a later removal promise, the deferral practice signpost 4a removes, and against 2a.
- Keep `pairs` as an optional retired schema field [z8 2b]: an extra field with no writer.
- New `readLog`-only unit test [z8 3b]: duplicate of P4, misses the move path.
- Remove the word "pair" from repair.md [z8 4b]: the lock "pair repair itself stays".
- #198 via leaf sources [n6 O2]: posts "delivered by" for a reading never produced; the cancel is true now whatever lands.
- Cancellation pointer beside each old step [n6 O4]: duplicated #198 references under Pending steps invite rediscovery by the deferral sweep.
- Rewrite history lines in other charts (Forks taken, recorded only, trial.md) [z8 6b]: records of what was decided then.
- Leave the pair-repair Done bullet untouched [t7]: its "due 2026-12-21" sentence reads as a live date to the deferral sweep; duplicate of P7's carried cut.
- Align `docs/guide/09-lifecycle.md` [n6]: repo fact, it holds no pair count or flag.
- Later field named `pairs` would misread old rows [z8 R6]: no such field is planned; nothing to build.
- Replay case 15 loses its watcher [z8 R8]: the operator's decision.
- Raw status History still shows old `pairs` keys [n6 F2]: history text, not a metric.

## Open questions

- [z8] Does a scraper in another repo read scoreboard text or `pairs`? None in `src/`, `skills/`, `docs/`; other repos not read (6a).
- [z8] Does another host run an older release? `~/.akrogon/reconcile-host.json` holds slice records, not a release pin.

## Positions differ

- Whether the pair-repair Done bullet changes (t7 no; n6 z8 cut the due sentence).

## Rebuttal: map-rebuttal (2026-12-12)

Batch `map-rebuttal`, labels j2, k4 (key slots/keys/map-rebuttal.b64). Each checked by A against the repo at 85aff612.

- j2 D1, against P10's expected result: carried. Old rows hold the key `pairs`, never the token `--pairs`, so the search over `src/`, `skills/`, `docs/`, `tests/` must find nothing except a refusal test that names the flag.
- k4, against P10: carried. Three checks, not one search: the flag is gone from the phase options and refused; a log holding old `pairs` rows still loads on the move path and in the scoreboard; a new B repair move writes no `pairs` key.
- j2 D2, open leaves that call `--pairs` in their own tests: carried as a checked fact. The only open worktree (`codex-lock-transcript`) holds no `--pairs` in its diff (`git diff --name-only origin/main...HEAD | xargs grep`, 2026-12-12). A leaf branched later that adds such a call goes red at its land and is repaired by dropping the flag: stated cost.
- j2 D3 and k4 on P2: carried. The contract does not rest on a re-read. The refusal names the flag; once `pairMove` is gone the same move without the flag succeeds. Only explicit non-direct B moves to merge or check.fix are affected, not `failed`.
- k4 on S5, `docs/guide/09-lifecycle.md`: carried; A's not-carried ground was wrong. Its "Repair (`check.repair`) and exceptions (`check.fix`)" section shows `--pairs <n>` and the pair count wording.
- k4 on S1: carried. `src/usage.ts` derives help from `VERB_OPTIONS`; there is no separate phase usage string.
- k4 on P6: carried. `src/pull.ts` `closeLocked` calls `removeSeed` on close; no second pull is needed. Verify the mirror is absent after close.
- k4 on P8: carried. The ledger comments describing pre-window pair counting and trip resumptions go with the rules; round inputs and legacy `pairs` rows stay.
- Positions differ (pair-repair Done bullet): no rebuttal defended leaving it; the cut of the due sentence stands.
