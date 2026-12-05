# Intake: fix-loop-records

## Sources

- Operator: door message 2026-12-05T14:22:09Z (semi-autopilot, today's issues handed, Q14 O1 order: C3 #185, #186, #188, #189 as one chart)
- GitHub: Tamdoma/akrogon#185, mirrored at issues/seeds/185-no-akrogon-command-prints-the-fix-loop.md, imported 2026-12-05T19:13:00Z by A of door t126 at handover
- GitHub: Tamdoma/akrogon#186, mirrored at issues/seeds/186-merge-attempts-jsonl-red-rows-carry-no.md, imported 2026-12-05T19:13:00Z by A of door t126 at handover
- GitHub: Tamdoma/akrogon#188, mirrored at issues/seeds/188-verify-rows-record-no-test-file-case-or.md, imported 2026-12-05T19:13:00Z by A of door t126 at handover
- GitHub: Tamdoma/akrogon#189, mirrored at issues/seeds/189-a-test-rescued-by-rerun-leaves-no-report.md, imported 2026-12-05T19:13:00Z by A of door t126 at handover

## Source: operator 2026-12-05 mode correction (copied from issues/chart/solo-leaf-implement/INTAKE.md)

I forgot this will be full autopilot mode. I mean semi-autopilot mode. I want to do the signposts myself. Make sure the signposts cover everything, all of the directions.

## Source: operator 2026-12-05T14:22:09Z, answering Q14 (C1 #187 folded into solo-leaf-implement, then C2 #190 on its own, then C3 #185, #186, #188, #189)

o1, yes, semi-autopilot mode (especially today's issue about signposts), and I want to do signposts myself. Current consultants roster stays.

## Source: Tamdoma/akrogon#185 (issues/seeds/185-no-akrogon-command-prints-the-fix-loop.md, verbatim)

# No akrogon command prints the fix-loop rates (repair rounds per leaf, first-run and final verify red, merge red) for a window; the framework keeps a hand-written query instead

Source: Tamdoma/akrogon#185
URL: https://github.com/Tamdoma/akrogon/issues/185

Origin repo: Tamdoma/tamdoma-framework

Unverified intake.

## Operator decision (Ivan Juras, 2026-12-03)

- The summary of how the change loop is doing (first-try test failures, fix-ups per change, failed merges, for a window) is printed by one akrogon command, such as `akrogon scoreboard`, not by a script in the consumer repo. Until it exists, the framework keeps its saved query. (Operator answer "1a" in the framework chart `issues/chart/lean-scoreboard`, readers fork, 2026-12-03.)

## Observation

The framework's lean-scoreboard chart needed a fix-loop baseline: repair rounds per merged leaf, merge-scope verify red on the first run and after `framework:rerun`, and merge attempt red rate, for a window, all and non-satellite. No akrogon command prints these. `akrogon timing`, `akrogon timing --cohort`, `akrogon flaky` and `akrogon status` read the same records but none prints a window's rates. The chart wrote a saved query instead: framework `issues/chart/lean-scoreboard/baseline/fix-loop.py` (output in `fix-loop.md`), reading `issues/log.jsonl`, `issues/verify-runs.jsonl` and `issues/merge-attempts.jsonl`.

Values on 2026-12-03 (repair rounds and merge red over 30 days; verify from 2026-11-23): repair rounds 1.53 per merged leaf (from review 1.07, from merge 0.46; n=487); merge verify first-run red 48.5%, final red 26.4%, red first and green after rerun 22.1% (n=235); merge attempts red or ejected 32.2% (n=718).

Two traps the query had to handle, both in akrogon's own records:
- `fix_rounds` rises only on a move into `check.fix` (`src/phase.ts` around the `fix_rounds:` assignment), so slot B's repairs (`check.repair -> merge`) count zero; 17-24% of merged leaves in the last 30 days went through repair with `fix_rounds == 0`.
- Since `framework:rerun` (2026-11-23) a verify row's top `exit` is the result after the rerun and the first run sits in `commands[].rerun`, so the old single red rate fell from about 50% to about 25% while first-run red stayed about 50%.

## Location

akrogon reporting verbs (`src/usage.ts` `VERB_OPTIONS`, `src/timing-report.ts`, `src/flaky.ts`); records `issues/log.jsonl`, `issues/verify-runs.jsonl`, `issues/merge-attempts.jsonl` (`src/log.ts`, `src/verify.ts`, `src/attempts.ts`).

## Reproduction

In the framework repo: `python3 issues/chart/lean-scoreboard/baseline/fix-loop.py`. No akrogon verb gives the same numbers.

## Expected behavior

Not provided beyond the decision above.

## Urgency

Medium. Thirteen framework charts in the lean session report against this baseline; until the command exists each rerun uses the consumer-side query, a second reader of akrogon's record formats that breaks when a field changes.

## Suspected cause

Agent view: akrogon's reports were built per leaf (`timing <slug>`), per cohort of 20 leaves and per flaky test; no verb aggregates phase moves, verify reruns and attempt outcomes over a time window.
Files read: akrogon `src/phase.ts`, `src/attempts.ts`, `src/land.ts`; framework records named above.
Not inspected: `src/timing-report.ts` cohort internals.
Related reports: Tamdoma/akrogon#66 (closed; merge speed could not be measured from records), Tamdoma/akrogon#149 (closed; time-by-phase audit done by hand). Searched Tamdoma/akrogon, all states, "scoreboard red rate", "fix_rounds repair", limit 8.

## Source: Tamdoma/akrogon#186 (issues/seeds/186-merge-attempts-jsonl-red-rows-carry-no.md, verbatim)

# merge-attempts.jsonl red rows carry no reason or verify run id; land.ts knows verify red, gate, conflict, dirty, push refused or push error and drops it

Source: Tamdoma/akrogon#186
URL: https://github.com/Tamdoma/akrogon/issues/186

Origin repo: Tamdoma/tamdoma-framework

Unverified intake.

## Observation

`issues/merge-attempts.jsonl` rows hold `outcome: red` with no reason and no verify run id. The schema in `src/attempts.ts` (`attemptRecordSchema`) has no such field. `src/land.ts` knows the reason at each red exit (verify red with the run id, gate refusal, conflict or dirty tree from `dirtyOrConflict`, a refused or failed push: `repairExit(... { reason: 'red', run: result.id, top })`, `{ reason: 'gate', refusal, top }`, and the stderr reason near line 143) and calls `appendAttempt(repo, slug, record, 'red', end)` without it (`src/land.ts` lines 102, 121, 139). The reason then lives only in the leaf's `state.yaml` `merge_exit`, which the next move clears.

In the framework since 2026-11-25 (when `verify-runs.jsonl` rows began carrying `attempt`), 5 of 37 red or ejected attempts join to no red verify row (2 to a green verify row, 2 to a row with no exit, 1 to none), so their cause is on no disk. Before 2026-11-25 no red attempt can be joined to a verify run at all.

## Location

`src/attempts.ts` (`attemptRecordSchema`, `appendAttempt`), `src/land.ts` red exits.

## Reproduction

Framework repo: join `issues/merge-attempts.jsonl` (outcome red or ejected, start at or after 2026-11-25T05:33Z) to `issues/verify-runs.jsonl` by `attempt` on max `commands[].exit`.

## Expected behavior

Not provided.

## Urgency

Medium. The framework's lean session reports merge red rate per chart (issues/chart/lean-scoreboard) and cannot split it by cause, so a chart cannot tell a suite red from a conflict or a push failure. The workaround is reading leaf transcripts.

## Suspected cause

Agent view: the attempt record was designed for outcome and pressure only; the exit reason is passed to `repairExit` for the leaf's state but never to `appendAttempt`.
Files read: akrogon `src/attempts.ts`, `src/land.ts`; framework `issues/merge-attempts.jsonl`, `issues/verify-runs.jsonl`.
Not inspected: the `src/phase.ts` and `src/next.ts` `appendAttempt` call sites (listed in #179).
Related reports: Tamdoma/akrogon#66 (closed; asked for the bounce reason in records, not delivered for attempt rows), Tamdoma/akrogon#179 (open; duplicate attempt rows, same file and writer, different defect). Searched Tamdoma/akrogon, all states, "merge-attempts reason", "appendAttempt", limit 8.

## Source: Tamdoma/akrogon#188 (issues/seeds/188-verify-rows-record-no-test-file-case-or.md, verbatim)

# Verify rows record no test-file, case or test-line count, so suite growth is invisible in `akrogon timing`

Source: Tamdoma/akrogon#188
URL: https://github.com/Tamdoma/akrogon/issues/188

Origin repo: Tamdoma/tamdoma-framework

Unverified intake.

## Operator decision (Ivan Juras, 2026-12-04)

- Verify rows record per-script wall time and counts of test files, cases and test lines, shown in `akrogon timing`; the counts are recorded, never a gate (operator reply "1a" to the framework regrowth fork, seed K3, and reply "3a" to the seed-shape fork: "counts on verify rows (files, cases, test lines, recorded never gated)").

## Observation

A merge verify row keeps the 20 slowest timed tests plus any timed failing test beyond them (`src/verify.ts` `durationsFor`), and no count of test files, cases or test lines and no per-script time. The framework runs one merge check (`issues/config.yaml`: `verify: bun run framework:verify`), so its whole suite is one command row.

## Location

`src/verify.ts` (`durationsFor`, `commandRow`), `src/timing-report.ts`, `src/flaky.ts` (`scanBunOutput` keeps timed lines only).

## Reproduction

Read any merge row in the framework's `issues/verify-runs.jsonl`: no count field; `durations` holds the slowest 20 plus timed failures.

## Expected behavior

As the operator decision states.

## Urgency

Medium. Without counts, regrowth after the lean-tests cut shows only when verify slows again. Workaround: ad-hoc git counts.

## Suspected cause

No field holds suite totals; the bun output scan keeps only timed test lines and ignores the run summary. Whose view: both. Files read: `src/verify.ts`, `src/flaky.ts` in the source checkout at `dbd2bc02` (matches the installed release). Not inspected or would disprove: `src/timing-report.ts` in full. Related reports: Tamdoma/akrogon#185 open (no command prints fix-loop rates; different numbers); Tamdoma/akrogon#154 closed (merge verify logs lost after leaf close; per-test times). Neither covers suite counts. searched Tamdoma/akrogon, all states: own reports since 2026-12-02 (limit 30), and "test stacking", "Test-Change added", "flaky since", "verify rows count" (limit 8 each).

## Background: proposed, not decided (A with consultants B and C, 2026-12-04)

- Count test-named files apart from fixtures: `src/test-files.ts` matches fixture folders, and recordings (257 MB in the framework) would swamp a line count.
- akrogon sees the consumer's merge command, not its inner scripts; per-script time comes from runner output, which misses non-`bun test` commands. Say that boundary rather than hardcode the framework's wrapper.
- Hard caps failed in three projects (SD1 report); the count stays data.

## Source: Tamdoma/akrogon#189 (issues/seeds/189-a-test-rescued-by-rerun-leaves-no-report.md, verbatim)

# A test rescued by rerun leaves no report, and `akrogon flaky` has no time window

Source: Tamdoma/akrogon#189
URL: https://github.com/Tamdoma/akrogon/issues/189

Origin repo: Tamdoma/tamdoma-framework

Unverified intake.

## Operator decision (Ivan Juras, 2026-12-04)

- A test rescued by rerun gets one seed per test, not one per rescue, and `akrogon flaky` gets `--since` (operator reply "1a" to the framework regrowth fork, seed K4, and reply "3a" to the seed-shape fork: "one seed per rerun-rescued test and `akrogon flaky --since`").

## Observation

Through 2026-12-03, 54 of 117 first-run red merge verifies in the framework since 2026-11-23 passed on rerun (`issues/verify-runs.jsonl`, 249 merge rows); `deploy-core.test.ts` and `unit-verdict-blocks.test.ts` lead the rescued names. A rescue files no report by itself. `akrogon flaky` reads all history with no date filter.

## Location

`src/flaky.ts` (`flakyLines`, `flakyCommand`), `src/verify.ts` (`commandRow`, the `rerun` record), `src/akrogon.ts` (`flaky` dispatch).

## Reproduction

`akrogon flaky` in the framework; `issues/verify-runs.jsonl` merge rows where `commands[0].exit` is 0 and `commands[0].rerun.exit` is non-zero (`rerun` holds the first run).

## Expected behavior

As the operator decision states.

## Urgency

Medium. Rescued flakes stay silent until someone runs `akrogon flaky`; about half of the framework's first-run merge reds are rescues.

## Suspected cause

Rescues are recorded on the row but trigger no filing; `flakyCommand` takes no window. Whose view: both. Files read: `src/flaky.ts`, `src/verify.ts` in the source checkout at `dbd2bc02` (matches the installed release). Not inspected or would disprove: `src/land.ts` after verify. Related reports: Tamdoma/tamdoma-framework#798 closed (deploy-core.test.ts slowness, not rescues); Tamdoma/akrogon#147 closed (load-flake reds get no base pass; a different defect); Tamdoma/akrogon#185 open (fix-loop rates). None covers rescue filing or a flaky window. searched Tamdoma/akrogon, all states: own reports since 2026-12-02 (limit 30), and "test stacking", "Test-Change added", "flaky since", "verify rows count" (limit 8 each).

## Background: proposed, not decided (A with consultants B and C, 2026-12-04)

- Who files: merge holds no seat, and seed-issue's lifecycle filing lists seats only. Filing needs a named owner: a script that writes the rescue as intake for the next seat or door, or a seat turn per rescue (paid). Not decided.
- File only for real test titles (skip `(script)`, `(unnamed)`, `(no test name)`), and dedupe against open reports by title so one host load spike does not file dozens.

## Agent findings

- #185, #188 and #189 each hold a section headed `## Operator decision (Ivan Juras, <date>)`; their account checks and seed-decision forks are fresh A's first import step. #186 holds none.
