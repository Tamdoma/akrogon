# Implementation report: attacker-seat

Base: `1663625b374107feb487cb246bfb46ba0e9c2899`. Committed head: `faa4a29f18e1ad88348cff029c170d658c65eb84`.
Refresh at implement end: fetched `origin`; `origin/main` is still `1663625b`, so prior base = new base and prior head = new head (no rebase move).

## What changed and why

Core (`9426f0b8`): `slotSchema` gains C; `slots.c` optional in machine, repo and front-matter config with the same nearest-wins lookup and harness check; state gains `c_recipe` plus optional C in every per-seat map and count (absent until charged, plan D6); the move into a first `check.review` records the resolved C recipe and leaving the phase clears it; `requiredSlots` reads that record; B and C dispatch in one pass with `attack-issue … slot=C …`; C starts as its own terminal (`-c` name, `c` label, under A) from the recorded recipe; every B fail bound drops C instead (silent turns, losses with failed starts counting as losses, second hc error, failed-delivery wait, C's own `failed` call) through one `seat_drop` timing row and the existing guarded settling move; log, status JSON/text and observe show C beside A and B with `waits=` required-minus-done; reconcile ends C's terminal wherever B's ends; manual `akrogon seat <slug> C` refuses unless C is owed and replaces its recorded terminal when started.

Texts (`6efaa255`, `9eb3c751`): new `skills/attack-issue/SKILL.md` (the measured attacker text with the design's five changes); `check-issue` reviews without reading or waiting for `review-C.md`, routing leaves `review-C.md` to `check.repair`, and `repair.md` tells B to check each C Fix on the code and record taken/not-confirmed in `review-B.md`, after which only that file counts; one Fix rule for either reviewer folded into `check-issue`; config, state, files, skills, words, guide and picture statements corrected to hold with and without a `slots.c` recipe (docs-check findings F1–F9 below).

## Done-criteria proof

1. Kept steps: `tests/review-seats.test.ts` first-review pair (B `check-issue`, C `attack-issue`, C terminal `-c`/`c`, state seats B and C, no-recipe control still B alone) and `tests/config.test.ts` slots.c resolution/refusal/next-wins. Green in `criteria-green2` (217 pass) on head `69898300` and in the full verify on `faa4a29f`.
2. Kept steps: `tests/phase.test.ts` two-verdict settling both orders plus direct `check.fix` refusal, with both verdicts in the move log row; `tests/review-seats.test.ts` reported B not prompted again.
3. Kept steps for C's own `failed` call and second hc error (`tests/phase.test.ts`, `tests/b-error-restart.test.ts`); recorded runs for silent turns, losses, failed-delivery wait and failed start (next section).
4. Kept steps: round-1 and direct leaves B-only, `failed` recovery at round 0 records C anew, manual seat C starts while owed and refuses at round 1 (`tests/phase.test.ts`, `tests/review-seats.test.ts`).
5. Reading: B to confirm at review per plan. My reading: `skills/attack-issue/SKILL.md` tells C to write down how the leaf could hurt a normal user, attack exactly that by reading and probes on copies outside the worktree, report only confirmed defects, change and commit nothing, and close with its `akrogon phase` verdict call; no model or harness name appears. Dispatch wording pinned by criterion 1's test.
6. Reading: B to confirm at review per plan. My reading: the one Fix rule stands in both skills; the three B-alone sentences now say B reviews without reading or waiting for `review-C.md`; the routing paragraph excludes it; `repair.md` carries the check-and-record rule and the only-`review-B.md`-counts rule.
7. Kept steps: `tests/status-json.test.ts` (`waits_on` [B, C] then [C], `seats.c`), `tests/timing-report.test.ts` D1 visits, `tests/hc-observe.test.ts` `C=<address>/working`, move log row verdicts. Reading items for B per plan: `src/reconcile.ts` teardown/cleanup lists now include C everywhere B's terminal ends; observe `waits=` is required-minus-done over the recorded recipe set; watch SKILL.md states a working C is the watch's case exactly as B's, never dropped by observation.
8. Kept step: recipe removal mid-visit in `tests/phase.test.ts` (still owes C, C's verdict settles). Recorded run for restart (next section).
9. Reading: B to confirm at review per plan, with kept docs tests (`docs-links`, `docs-pictures`, `command-reference`, `docs-em-dash`) green in verify. A read-only helper docs check (terms: slot C, slots.c, c_recipe, attack-issue, seat_drop, B alone, A|B, two seats, review files, verdict moves, status shapes) returned F1–F9; all corrected in `9eb3c751` except F8 picture visible labels, whose descriptions and guide captions now carry the when-configured qualifier while the drawn flow stays the no-C example. No entry is missing from skills lists (`docs/reference/skills.md`, `skills/AREA.md` both list `attack-issue`).

No criterion needs a paid session; none was launched.

## Recorded runs (criteria 3 sub-paths and 8 restart)

One temporary test file driving the real `hcFixture` core (deleted after the run, never committed), kept output in `check-c-drop-runs-1798101071173-3684861.log`, exit 0, on head `9b742d2b` (code unchanged since). Each of silent turns, losses, failed-delivery wait and failed start ends with C dropped in the same `check.review` visit (one `seat_drop` row with its reason, C in `done`, no verdict, no `failure`), then B ready moves to `merge`:

- silent: `seat C ended 3 turns without reporting`
- lost: `seat C was lost 3 times before ending a turn`
- delivery: `seat C prompt failed not_confirmed at turn 0 and its turn did not move`
- start: `seat C failed to start 3 times`
- restart: after replacing repo `slots.c` model `attacker-c` with `other-model` and ending C's terminal, the new C terminal argv carries `--model attacker-c` (recorded recipe) and the attack prompt; state still owes C with `c_recipe.model` = `attacker-c`.

## Deliberate breaks (never-red planned steps)

- Timing step: temporarily making `historicalSlots` return `[B, C]` for every round-0 `check.review` turned the planned timing test red (`incomplete prompt:C` on an old visit, plus cohort gaps) in `check-timing-break-1798101078257-3689847.log`; break reverted.
- Seat-C refusal arm: removing the `seatCommand` C guard turned `tests/review-seats.test.ts` red at the round-1 refusal expectation in `check-seat-guard-break-1798101086567-3692111.log`; break reverted.

## Test corrections made during implement (each its own commit with a Test-Change trailer)

- `ef198949` `tests/phase.test.ts`: ac-drop2 expectation after the settling move (`done`/`verdict` cleared by `commitMove`, as every move and the kept merge case show).
- `fcb4b100` `tests/command-reference.test.ts`: phase/seat contracts `<A|B>` → `<A|B|C>`.
- `69898300` formatting only in `tests/config.test.ts`, `tests/phase.test.ts`, `tests/status-json.test.ts`, `tests/timing-report.test.ts` (verify format check named them).
- `e28a66d9` `tests/status.test.ts`: malformed log-row slot example C → D (C is valid now).
- `9b742d2b` + `faa4a29f` `tests/next.test.ts`: malformed index seat example c → consultant (c is valid in front matter now; consultant stays refused), then formatted.

No check, gate or driver step was removed; no proxy removal.

## Commands and results

- Planned criteria (red at planning, recorded in `plan.md`): exit 1, 9 fails on the base.
- `criteria-green` on the first implementation head: 177 pass, 2 fail (the two corrections above); log `check-criteria-green-1798100863005-3611911.log`.
- `criteria-green2`: 217 pass, 0 fail, on `69898300`; log `check-criteria-green2-1798101104619-3695993.log`.
- First full `akrogon verify` on `69898300`: format red (named in `check-format-1798101112835-3723040.log`), then test red with 45 fails — 42 inotify `ENOSPC` watch failures under host exhaustion (522k of 524288 watches held by other tenants' long-lived agent processes; no cause in this diff) and the two outdated C-as-invalid examples corrected above. Narrow retry of the door file passed (`check-door-retry-1798101410799-4132804.log`, 30 pass), and `tests/status.test.ts` passed after its correction (`check-status-retry-1798101398660-4128799.log`, 44 pass).
- Final `akrogon verify` on `faa4a29f`: green. `verify format: 0 check-format-1798101616210-334300.log`, `verify typecheck: 0 check-typecheck-1798101619515-334300.log`, `verify test: 0 check-test-1798101910597-334300.log` (1729 tests, about 3 minutes for the test leg; earlier red runs show the same leg at [162.26s]).

## Known limitations

- Criteria 5, 6, the reading halves of 7, and 9 are reviewer readings by plan design; noted above for B, not proven by tests here.
- Manual `akrogon seat <slug> C` while C's terminal is live replaces that terminal (the dispatch-restart semantics); starting beside it would refuse on the taken seat name. This is the one behaviour with no kept test beyond the planned seat-verb step.
- The first verify's ENOSPC cluster came from host inotify exhaustion by other tenants; it did not recur on the final verify. No base-red filing was needed once the corrected head verified green.
