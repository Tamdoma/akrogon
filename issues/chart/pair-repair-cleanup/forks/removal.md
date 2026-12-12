# Removal shape

## Question

How is the pair-count measurement removed while pair repair stays: what a stale caller of `--pairs` gets, what happens to the `pairs` log field and old rows, how much of repair.md changes, how the work is split, and how #198 and its dated steps end?

### Carries

- Signposts 2a (delete everything that existed only to measure), 4a (no deferral record), 5a (free proofs), 6a (no edits in other repos): forks/signposts.md `## Taken`.
- Operator 2026-12-12, door t57w, verbatim: "Also, you can delete the two-week check, I've already figured that this is the better mode to work with, and am not going back. Also, do the cleanup of all the redundant leftovers based on that."

## Findings

Map and rebuttal: slots/merged/map.md (batches `map`, labels n6 t7 z8; `map-rebuttal`, labels j2 k4). All three maps converged; the rebuttals corrected the proof shape (j2 D1, k4 P10), added `docs/guide/09-lifecycle.md` (k4), removed a needless usage-string edit (k4 S1) and a needless pull after close (k4 P6), and named the ledger comments that go with the rules (k4 P8).

## Taken

A's picks under Full autopilot, 2026-12-12. No standing consultant dissent.

1. Stale `--pairs` callers: the flag is deleted outright. A seat that read the old repair.md gets `unknown flag --pairs` (exit 1, nothing moves) and the same move without the flag succeeds. Reason: signpost 4a and 2a, removing over adding. Rejected: accept and ignore the flag for a period (a fallback with a later removal promise).
2. Log field: `logSchema.pairs` and the `logMove` writer go; old rows load by `z.object` key stripping, never rewritten. Reason: Charting proofs below. Rejected: keep an optional retired field (a field with no writer).
3. repair.md: only the counting clause and the `--pairs <n>` arguments go; the pair definition stays because "A pure pair Fix is B's" and the mixed-list split use it. Reason: the lock "pair repair stays". Rejected: removing the word "pair".
4. Split: one leaf carries code, skill, docs and tests, since command and skill switch together through `~/.akrogon/current` and either half alone breaks every B repair exit. Reason: evidence (z8 K5, L4).
5. #198: closed at the handoff review with `akrogon close` as a cancelled reading, not via leaf sources; `closeLocked` removes the mirror. Reason: the cancel is true now whatever lands; SKILL.md `## Handoff` close rule.
6. Old records (door steps on main now): remove the live 2026-12-21 Pending step in `issues/chart/final-contract-check/CHART.md`; cut the sentence "The two-week reading is due 2026-12-21." from the Done bullet in `issues/chart/pair-repair/CHART.md`, keeping the release and baseline facts. Other history lines stay. Reason: a live date would be swept up as deferred work (signpost 1a). Rejected: pointers beside each old step; rewriting decided-then records.

## Charting proofs

- Old rows load without the field. Command: `akrogon run-check --holder <chart>/direct -- bun <scratchpad>/omit-probe.ts`, which parses every row of every registered repo's `issues/log.jsonl` with `logSchema.omit({ pairs: true })` from `src/log.ts`. Identity: local user, read-only. Version: akrogon 85aff612, bun 1.4.5. Date 2026-12-12. Result: exit 0; 14,570 rows in 13 repos parsed, 29 rows carrying `pairs` (akrogon 6, framework 18, patientnow-automation 5) parsed with the key gone (`keyLeft: 0`). Log: direct/check-run-1797093897298-2634062.log. Cleanup: none needed (read-only; scratch script deleted). Limits: proves the schema read on today's rows; not the scoreboard or move path, which the leaf's tests prove.
- Unknown flag refusal. Command: `akrogon phase nosuch merge --slot B --nosuchflag 1`. Date 2026-12-12, release 224ecef3. Result: `akrogon phase --slot --verdict --reason --check --attempt --pairs --help: unknown flag --nosuchflag`, exit 1, nothing moved. Limits: shows strict parsing refuses before any move; the `--pairs` refusal after removal is the leaf's own proof.
