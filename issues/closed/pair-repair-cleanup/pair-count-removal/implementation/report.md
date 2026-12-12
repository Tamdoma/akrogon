# Implementation report: pair-count-removal

Base (AKROGON_BASE): 92d8b1270051088a2b36e9c508f4b4d8c8b6498e
Committed head: 798577d1 (empty trailer-only commit with the same tree as the verified 467eabe3ef440e47d3c36d736656cc43bad25d05; it adds the missing Test-Change citation for tests/AREA.md that the first phase move refused, and the move then succeeded)

Commits on the leaf branch:

- 5daf0cd7 (plan commit, pre-existing): adapted criterion-proof tests in tests/phase.test.ts, tests/scoreboard.test.ts, tests/command-reference.test.ts.
- 4d8edb97: removed the --pairs flag, the pairs log field and writer, VERB_OPTIONS entry, phaseCommand/transition/commitMove pairs parameters and the pairMove require-and-refuse block, scoreboard pair/trip counting and both blocks, repair.md and guide/reference wording, AREA notes, and dropped the retired flag from non-proof test calls (Test-Change trailers per changed test file).
- 467eabe3: prettier formatting of src/log.ts logMove signature and two rewrapped expectations in tests/phase.test.ts (Test-Change trailer: formatting only, no expectation changed). This fixed the first verify's red format check.

Refresh: at pass start the branch was rebased from prior base 85aff6129ee870b166b81cc79b2b1cc6ab7a71dd (head 6fffcc8f) onto origin/main 92d8b1270051088a2b36e9c508f4b4d8c8b6498e (head 5daf0cd7), no conflicts. A second refresh before handoff found origin/main unchanged and made no move.

## Changed files and reasons

- src/usage.ts: VERB_OPTIONS.phase loses pairs, so --help and unknown-flag handling drop it (unknown flag exits 1 naming the flag).
- src/akrogon.ts: case phase no longer passes values.pairs.
- src/phase.ts: phaseCommand loses rawPairs and its parse, transition loses the pairs parameter and the pairMove block, commitMove loses pairs and stops passing it to logMove.
- src/log.ts: logSchema.pairs and logMove's pairs parameter/spread removed. logSchema stays a plain z.object, so old rows carrying pairs still load by key stripping and are never rewritten.
- src/scoreboard.ts: pairs/trips counting, LeafCounts fields, failedFromFix state, both retired blocks and their no-data strings removed. roundsLines returns only repair-rounds lines; other measures unchanged.
- skills/check-issue/repair.md: pair definition and repair split stay; counting clause, the three --pairs <n> exit arguments and the count sentences on the inconsistent-return bullet and finish paragraph removed.
- skills/check-issue/SKILL.md: "repair counts" reworded to fix-round counting so the criterion 5 search holds only permitted hits. No rule changed.
- docs/guide/09-lifecycle.md, docs/guide/10-merging.md: B merge/return examples lose the flag and count wording.
- docs/reference/commands.md: phase row loses [--pairs <n>] and its count sentences; scoreboard row loses the two retired block descriptions.
- docs/reference/state-and-phases.md: usage line loses [--pairs <n>]; the flag bullet removed.
- docs/reference/files.md: log.jsonl row loses its count-field sentence; now states old rows still parse.
- src/AREA.md: phase.ts entry loses the flag-requirement sentence.
- tests/AREA.md: phase entry loses the flag-requirement wording; timing bullet's scoreboard sentence loses the two retired measures.
- tests/phase.test.ts (implement part): dropped the retired flag from five non-proof B repair calls and from the direct-leaf test title. Keeps the plan commit's criterion 1/2/3 tests.
- tests/receipt-gates.test.ts, tests/batch-merge.test.ts, tests/merge-red-exit.test.ts, tests/timing.test.ts: dropped the retired flag argument from B repair calls; same moves, no expectation changed.
- tests/scoreboard.test.ts (implement part): dropped fixture comments describing pair counting and trip resumptions; rows (including pairs-carrying rows) unchanged.
- tests/direct-timing.test.ts: one test title reworded ("run pair counts" -> "run pair is counted") so the criterion 5 search holds only permitted hits. No expectation changed.

## Proof results

- Criterion 1 (kept test, tests/phase.test.ts "B repair moves to merge and check.fix succeed without a count, including --check and the unedited red return"): pass on head 4d8edb97 in targeted1, and again on final head 467eabe3 in criterion5-final (4 named tests, 0 fail). Both B moves succeed with no count, --check prints ok with state and log unchanged, the unedited red return moves, fix_rounds increments from check.repair to check.fix, and new log rows carry no pairs key.
- Criterion 2 refusal (kept test "phase refuses the retired flag as unknown on the former required shape and another move, moving nothing"): pass on both heads above. Non-zero exit, --pairs in stderr, state and log bytes unchanged on both shapes.
- Criterion 2 help (recorded run): `bun src/akrogon.ts phase --help` on final head prints `akrogon phase --slot --verdict --reason --check --attempt --help` with no --pairs token. Log: check-criterion5-final-1797094997942-3493294.log (also check-criterion5-search-1797094629623-2782985.log on 4d8edb97).
- Criterion 2 docs (kept test tests/command-reference.test.ts): pass in targeted1 and in the full verify test leg on 467eabe3.
- Criterion 3 (kept test "legacy log rows still parse in the move path and fix_rounds increments unchanged"): pass on both heads. Seeded rows carrying pairs under the moved leaf's slug load, seeded bytes are unrewritten, the move succeeds without the flag with fix_rounds 2 -> 3, the new row has no pairs key, and status loads the leaf. Scoreboard half: criterion 4's fixture ledger rows carry pairs and scoreboard prints (see below).
- Criterion 4 (kept test tests/scoreboard.test.ts): pass. Exact stdout in both the merged-window and empty-ledger cases has the repair-rounds, verify-run and attempt lines unchanged and no b pair repairs or a trips per merged leaf block.
- Criterion 5 (recorded search, final head): `grep -rn -e "--pairs" -e "b pair repairs" -e "trips per merged leaf" -e "pair repairs" -e "pair count" src skills docs tests` through akrogon run-check named criterion5-final. Only permitted hits: the criterion 2 refusal check in tests/phase.test.ts (two flag arguments, two stderr assertions). Log: check-criterion5-final-1797094997942-3493294.log. Remaining bare-word pairs hits are unrelated mechanisms (abandoned capture pairs in src/phase.ts, red/green pairs in src/flaky.ts, before/after pairs in skills/mine-issues) and the criterion 3 assertions/seeded rows in tests/phase.test.ts and tests/scoreboard.test.ts.

## Commands run

- akrogon run-check targeted1 (phase, scoreboard, command-reference, cli-help tests on 4d8edb97): 91 pass, 0 fail. Log check-targeted1-1797094549795-2712435.log.
- akrogon run-check targeted2 (receipt-gates, batch-merge, merge-red-exit, timing, direct-timing, merge-attempts, batch-dispatch, docs-links, lessons tests on 4d8edb97): 134 pass, 0 fail, test run 56.31s. Log check-targeted2-1797094609819-2728764.log.
- bun run typecheck on 4d8edb97: exit 0.
- akrogon run-check criterion5-search (help + search on 4d8edb97): check 0. Log check-criterion5-search-1797094629623-2782985.log.
- akrogon verify on 4d8edb97: red, format 1 (src/log.ts, tests/phase.test.ts), typecheck 0, test blocked by format. Log check-format-1797094637060-2784388.log. Fixed by 467eabe3.
- akrogon verify on 467eabe3: green. format 0, typecheck 0, test leg about 335s wall. Logs check-format-1797094655323-2793379.log, check-typecheck-1797094658308-2793379.log, check-test-1797094993960-2793379.log.
- akrogon run-check criterion5-final (help + search + 4 named phase tests on 467eabe3): check 0, help line without --pairs, search holds only permitted hits, 4 tests pass. Log check-criterion5-final-1797094997942-3493294.log.

## Known limitations

- None known. No paid, live or browser run is needed (design signpost 5a). The B seat reviewing this leaf runs the installed release and still passes --pairs on its own exits until this leaf's release links; per the design's Taken 1 that gets the unknown-flag refusal and the same move without the flag succeeds.
- skills/check-issue/SKILL.md still says the command owns fix-round counting; fix_rounds counting itself was not retired (design exclusion).
