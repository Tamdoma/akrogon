# Implementation report: harden-phase

Base: `25189cc5a97263e5864fe6e453fbc2076124652f` (origin/main, unchanged at every refresh; fetches at pass start and before verify, no rebase needed).
Commits: planning `d7e1824c`, then `dd24891e` schemas/config, `f8d47649` drop/strip in phase+land, `ff9af76e` merge-turn entry and dispatch, `0b0ffe35`/`a693dfd1` planned-test corrections, `a3740d5a` readers+skill, `0d6dfed2` first-loss drop, `20dc1761` status test correction, `e5f0a236` docs corrections, `ac0a13ae` format. Final head: `ac0a13ae4f7c48e47b8b42ae0a9ff358eba0e932`.

## Changed files and reasons

- `src/routing.ts`: `harden` phase (skill `harden-issue`, slot D, next `merge`), `D` slot, `merge` gains `harden` as a command-only next.
- `src/state.ts`: the `harden` record (`entry`, `recipe`, `started`, `reported`, `dropped`, `stripped`) and `D` in every per-seat object.
- `src/config.ts`: `slots.d` at machine, repo and index level with the same nearest-wins resolution and harness refusal as `slots.c`; `seats()` returns `d` only when some level sets it.
- `src/attempts.ts`, `src/log.ts`: `harden` attempt outcome; `D` in log attempts/verdict.
- `src/scoreboard.ts`: `harden` attempt rows excluded from failures and total. `src/timing-report.ts`: a dropped D satisfies its prompt gap like a dropped C.
- `src/seat.ts`: slot D launches from the recorded recipe snapshot, its scope carries `RuntimeMaxSec` (45m default, `AKROGON_HARDEN_LIMIT_MS`), and `place()` stacks B, C, D in that order beside A.
- `src/phase.ts`: `commitMove` clears the batch entering `harden`, clears `reported` on every move out of `merge`, and keeps `merge_stamp` across `harden -> merge`; `dropSeatD` (end terminal and scope, cancel runs without the slice stop, clear D's captures, force-checkout at entry and clean untracked, record `seat_drop`, move to `merge`); `stripHarden`; restack moves `reported` along only while the branch ends exactly there; `transition` refuses seat moves into `harden` and guards D's report (non-blank `harden-D.md`, branch checked out, HEAD descending from entry) and records `reported`.
- `src/next.ts`: the merge-turn harden entry after `buildStack`/`applyTop` (conditions in `hardenEntryDue`, `harden-ranges.md` at entry, attempt outcome `harden`, follow-up `phaseWake`); capacity never gates `harden`; the one-start note with the entry-head/clean pre-check before setup; D dispatch losses/errors/delivery/silent-turns drop instead of failing the leaf, and a finished D terminal is a loss at once (see plan.md Implementation notes); the conflict strip in `mergeTurnExit` with a `mergeWake` retry; `phaseWake` merge-wakes a leaf a drop settled into `merge`; `akrogon seat` refuses D always and every slot while in `harden`.
- `src/land.ts`: `repairExit` strips once on `red`/`gate`/`conflict` over D's reported commits, keeping the red row and retrying in `merge`.
- `src/stop.ts`: `stopLeafRuns` extracted as the post-slice part of `stopLeafWork` for the D drop.
- `src/hc.ts`, `src/reconcile.ts`: seat `d` name and D in seat discovery/teardown.
- `src/status.ts`, `skills/watch-issues/scripts/observe.ts`: D in busy/prompt/attempts displays, JSON `d` fields beside C's, seats output, and the watch observe line (`D=`, `waits=D`).
- `src/akrogon.ts`, `docs/reference/commands.md`, `tests/command-reference.test.ts`: seat/phase slot lists gain D (the tested lines only).
- Skills: new `skills/harden-issue/SKILL.md`; strip/entry/stamp notes in `skills/merge-issue/SKILL.md`; harden D required-seat and never-dropped-by-the-watch lines in `skills/watch-issues/SKILL.md`; one dirty-exit sentence in `skills/check-issue/repair.md`; `d` key in `skills/chart-issues/assets/handoff.md`; AREA glosses in `src/AREA.md` and `skills/AREA.md`.
- Tests: planning steps K1-K3 in `tests/merge-red-exit.test.ts` (d7e1824c) plus corrections 0b0ffe35, a693dfd1, 20dc1761 (each with its Test-Change trailer); command-reference slot lists dd24891e.

## Refresh

Fetched at pass start and before the final verify; `origin/main` stayed `25189cc` throughout, prior base = new base `25189cc`, no rebase ran. Prior head at pass start `d7e1824c4a1619e1e69ad4913574e5c0031157e9`; final head `ac0a13ae4f7c48e47b8b42ae0a9ff358eba0e932`.

## Proof results

Kept steps K1-K3 (red before: the planning `criteria-red` run in plan.md, all three red on the base): `bun test ./tests/merge-red-exit.test.ts -t harden` — 3 pass, 0 fail (48 expect calls), re-run green at `0d6dfed2` and inside the final verify's changed-file reruns at `ac0a13ae`.

Recorded runs (throwaway scripts in `implementation/proofs/`, each `akrogon run-check --name harden-<name> -- bun <script>` with the worktree as cwd; decisive lines quoted):

- C1 entry variants: `PASS single-leaf enters harden`, `PASS epic child enters on its own issue`, `PASS unreadable leaf lands as today`, `PASS no recipe lands as today`, `PASS direct leaf lands as today`, `PROOF C1 OK` — `check harden-c1: 0 .../implementation/check-harden-c1-1798127290493-103112.log`.
- C2 capacity and layout: `PASS D starts at capacity in the leaf worktree, other leaf untouched`, `PASS layout stacks A left, then B, C, D`, `PROOF C2 OK` — `check harden-c2: 0 .../check-harden-c2-1798127356813-230455.log`.
- C3 report and refusals, stamp kept, green land pushes D commits: `PASS report, refusals, stamp kept, green land pushes D commits`, `PROOF C3 OK` — `check harden-c3: 0 .../check-harden-c3-1798127302153-131628.log`.
- C4 drops: `PASS start failure`, `PASS setup failure`, `PASS prompt delivery failure`, `PASS harness error at start`, `PASS harness error mid-run`, `PASS three silent turns`, `PASS started note without recorded terminal`, `PROOF C4 OK` — `check harden-c4: 0 .../check-harden-c4-1798127427091-348019.log`.
- C4 time limit (real hc core, real user manager, listener running, nothing else; limit shortened to 4000ms; stand-in child inside the scope): `PASS time limit: seat D terminal ended after 0 minutes: seat D was lost before ending a turn; child <pid> gone with the scope`, `PROOF C4-TIMEOUT OK` — `check harden-c4timeout: 0 .../check-harden-c4timeout-1798128008752-1175570.log`. Wall time about 1 minute.
- C5 strips: `PASS conflict strip at the merge turn, retry lands clean`, `PASS dirty exit unchanged, D commits kept`, `PASS push error unchanged, no strip`, `PROOF C5 OK` — `check harden-c5: 0 .../check-harden-c5-1798128048199-1242266.log`. K2 covers the land red strip and the B repair commit.
- C6 once-only: `PASS no second harden after clean report and repair return`, `PASS leaf added later gets no harden visit`, `PASS pass killed while starting sends in no second session`, `PROOF C6 OK` — `check harden-c6: 0 .../check-harden-c6-1798128057448-1248153.log`.
- C7 skill function checks: `PASS harden-issue skill function checks`, `PROOF C7 OK` — `check harden-c7: 0 .../check-harden-c7-1798128093615-1279831.log`.
- C8 seats: `PASS slots.d nearest-wins, absent means none, unknown harness refuses naming its file`, `PASS mid-visit recipe snapshot unchanged`, `PROOF C8 OK` — `check harden-c8: 0 .../check-harden-c8-1798128065327-1253271.log`.
- C9 readers: `PASS pre-change state and log records still read`, `PASS status and timing show harden, seat D and the drop reason`, `PASS scoreboard excludes the harden attempt and counts no round`, `PASS watch observe line shows harden and seat D`, `PROOF C9 OK` — `check harden-c9: 0 .../check-harden-c9-1798128087140-1274491.log`.

Recorded proofs ran on heads from `dd24891e` through `e5f0a236`; the only code changes after them are the docs corrections and the `status.ts` formatting commit, covered by the final verify below.

Targeted suites through run-check, all green: merge-red-exit + command-reference + config + scoreboard (84 pass), hc-window-calls + hc-observe + phase + review-seats (97 pass), status/status-json/timing/timing-report/seat/recovered-seat (115 pass after correction 20dc1761), reconcile + batch-dispatch + setup-dispatch (78 pass), batch-merge + green-merge + merge-attempts (83 pass).

Final verify on the committed head (about 4 minutes): `verify format: 0`, `verify typecheck: 0`, `verify test: 0`, `verify leaf ac0a13ae4f7c48e47b8b42ae0a9ff358eba0e932: green` — logs `check-format-1798128292923-1711789.log`, `check-typecheck-1798128296486-1711789.log`, `check-test-1798128528408-1711789.log` in `implementation/`. The first verify at `e5f0a236` was red on format only (`src/status.ts`), fixed by `ac0a13ae`.

Docs check: a read-only helper checked the base-to-head diff against tracked text people follow. Findings F1-F8 were corrected in `e5f0a236` (merge-issue absolute exit/stamp statements and missing completeness condition, harden-issue single-leaf/unknown/footer/.env qualifications, handoff Lifecycle qualifier, watch Busy carve-out and field order, AREA gloss). Deferred by design to the sibling `harden-pages` leaf: everything under `docs/` and `README.md`, including the commands.md seat/phase effect text omitting the manual-D refusal and D's report move.

## Known limitations and unverified criteria

- Criterion 7's content is a model choice: the skill text is D's instructions and the reviewing seat reads it. Unproven: that a real D run follows it, and no real paid D run was made (plan: no paid session).
- The 45-minute limit is proven at a shortened 4000ms through the same env-read code path; the drop reason's minutes figure is 0 at that limit and 45 at the real one.
- `docs/` and `README.md` prose (other than the tested command lines) belongs to `harden-pages`; the helper's deferred notes name the seat/phase effect omissions there.
- No `merge_checks` were run by any seat command; the land run remains their only runner.
