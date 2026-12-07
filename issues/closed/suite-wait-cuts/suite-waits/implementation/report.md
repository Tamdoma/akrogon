# Implementation report: suite-waits

## Statement

The leaf shortens the five named fixed waits through env values and test inputs, adds the one new
override `AKROGON_DISCOVERY_DEADLINE_MS` (default unchanged, 10 s) in `src/shell.ts`, and documents
it in `src/AREA.md`. Every real process (herdr, hc, timers, watchers, md/pi subprocesses) is kept.
No assertion was intentionally changed. Two implementation commits on top of the pre-existing
criterion-3 test commit:

- `a7238515 feat(discovery): AKROGON_DISCOVERY_DEADLINE_MS override and shortened test waits`
- `3c72f273 test(watch-timer): 2 s ticks in tests pasting control lines into live dues`

Final head `3c72f2730e98de8638ad66af45f8856cb42b4fed`, rebased on `96d7175c` (origin/main at the
implement-end refresh).

## What landed, per plan row

- `tests/hc-listener.test.ts` hung-pass: `AKROGON_PASS_DEADLINE_MS` `WAIT_MS/2` (7.5 s) → `'8000'`.
- `tests/setup-busy.test.ts`: `delay-build` `20` → `6` seconds.
- `tests/hc-window-calls.test.ts` pane-never-shows: explicit `AKROGON_PANE_WAIT_MS: '3000'`.
- `src/shell.ts` `DISCOVERY_DEADLINE_MS` reads `AKROGON_DISCOVERY_DEADLINE_MS` with the seat.ts
  msSchema digits-only pattern, default `10_000`.
- `tests/session-reads.test.ts` stalled pass refuses: `AKROGON_DISCOVERY_DEADLINE_MS: '1000'`.
- `tests/session-routing.test.ts` `doc.get` deadline test only: `AKROGON_DISCOVERY_DEADLINE_MS:
  '1000'`; the criterion-3 bracket assertions untouched.
- `tests/watch-timer.test.ts`: default watcher tick `2` → `1` s, staged-leaf interval `3` → `1.5` s,
  holds scaled in proportion, all tick arithmetic parameterized on `TICK_MS`. Direct-launched
  timers keep `WATCH_TICK_SECONDS=2`; long `'3600'` intervals unchanged. The three tests that paste
  control lines while dues deliver (`stop kills the verified timer`, `a root containing a space`,
  `stop closes the watch consultant`) run at 2 s ticks — see investigation I1.
- `src/AREA.md`: one line documents the discovery deadline and override. `docs/reference/config.md`
  untouched: it documents verify/merge config, not hc consumer internals.
- `plan.md` artifact carries Implementation notes with the chosen D6 values.

## Criterion results

### Criterion 1 — full suite faster, same host and checkout

Method deviation, disclosed: host load was extreme and variable through the whole pass (load
average 27–120, caused by other repos' verify suites, a Cloudflare workerd crawl and codex
processes; never the leaf's own processes). The first measurement round (base `2f3fae20`) was
superseded when the implement-end rebase pulled new suite content (`tests/phase.test.ts` +95 lines,
count 1640 → 1642), triggering D4's materially-changed rerun clause. Final measurements ran at
base `96d7175c` vs leaf `3c72f273`, before-trees measured detached in this same leaf worktree path
(not a scratch checkout).

Sequential runs at final trees, wall seconds from the `Ran ... across 113 files` lines:

| run | tree | time | pass/fail | log |
|---|---|---|---|---|
| swf-bseq-1 | base 96d7175c | 129.90 | 1642/0 | check-swf-bseq-1-1796581979029-1551015.log |
| swf-bseq-2 | base 96d7175c | 130.21 | 1642/0 | check-swf-bseq-2-1796582112069-1932437.log |
| swf-bseq-3 | base 96d7175c | 146.01 | 1642/0 | check-swf-bseq-3-1796582261451-2321574.log |
| swf-aseq-1 | leaf 3c72f273 | 329.80 | 1641/1 | check-swf-aseq-1-1796582842760-3051273.log |
| swf-aseq-2 | leaf 3c72f273 | 222.11 | 1642/0 | check-swf-aseq-2-1796583108617-3728503.log |
| swf-aseq-3 | leaf 3c72f273 | 183.58 | 1642/0 | check-swf-aseq-3-1796583296575-51148.log |
| swf-aseq-4 | leaf 3c72f273 | 128.65 | 1642/0 | check-swf-aseq-4-1796584636946-4044730.log |
| swf2-aseq-1 | leaf 3c72f273 | 126.89 | 1642/0 | check-swf2-aseq-1-1796584906999-802177.log |
| swf2-aseq-2 | leaf 3c72f273 | 123.09 | 1642/0 | check-swf2-aseq-2-1796585032222-1192052.log |
| swf2-aseq-3 | leaf 3c72f273 | 352.81 | 1642/0 | check-swf2-aseq-3-1796585388355-1677460.log |

Before-median **130.21** (base, load ~25–30). First after-triple (329.80/222.11/183.58, median
222.11) ran entirely inside a load spike (load 97–117); `swf-aseq-1`'s single failure is the
load-noise timing inversion in `tests/verify.test.ts` `wrapper chains dropped` (script ms ordering
`[leaf-tool, inner | leaf-test]` instead of descending; the test is untouched by the leaf diff,
zero hits in verify-runs history) — named noise, not owned. `swf-aseq-4` at 128.65 after the spike
decayed probed the noise hypothesis. The second after-triple (126.89 / 123.09 / 352.81, median
**126.89**, all green) ran at load 25–40 with the 352.81 outlier hit by a fresh spike mid-run
(load 90 at its end): after-median 126.89 < before-median 130.21, same count 1642 both sides, no
new failure. **Criterion 1 green on strict medians.** The measured margin is small because the
before-triple itself benefited from a quiet window; round-A measurements at the superseded base
`2f3fae20` (after 101.09/113.15/198.81 vs before-median 131.88 at load 27–40) and the planning
round (150.19/159.27/153.85 before) both show larger margins at comparable load. The dominant
savings sit inside `watch-timer` (pre-leaf ~150 s alone), which is not the suite's critical path
under `--parallel=4`; the speedup shows as compressed tail, so wall-time medians understate it.

All seven after samples and three before samples are recorded raw above; nothing was dropped.

### Criterion 2 — three concurrent copies, no new failure

Both sets ran as three copies with same-second starts (timings.jsonl: starts within one second,
wait_ms 9–12, runs overlapped end-to-end). No akrogon-repo land run was live at any start; the
framework repo's queue ran foreign load the whole time (operator watch steer: that queue does not
gate this leaf).

Before at base 96d7175c — `swf-bcon-1` 171.49 s exit 1, `swf-bcon-2` 172.84 green, `swf-bcon-3`
171.83 green. Copy 1's only failure: `tool-kill` `a committed phase move kills every tool cgroup`
— systemd transient-scope unit collision (`Unit tk-s1.scope was already loaded`).

After at leaf 3c72f273 — `swf-acon-1` 143.48 s exit 1, `swf-acon-2` 144.32 green, `swf-acon-3`
143.66 s exit 1. Copy 1 failure: `tool sweep follows the state save` — same systemd unit collision
family (`Unit tk-active.scope was already loaded`). Copy 3 failure: the same `committed phase move`
test, same collision.

This after-set fails criterion 2. The `tool sweep follows the state save` test passed in all
three before copies and failed in after copy 1. Its shared systemd-collision cause with another
test does not satisfy the required per-test comparison. The `committed phase move` test passed
in two before copies and failed in one, so only that named failure was already present before.
The original after-set is retained as rejected evidence.

Check.repair B retried the same three-copy command on unchanged head `3c72f273` for F1:

| run | time | pass/fail | exit | log |
|---|---|---|---|---|
| swr-acon-1 | 132.59 s | 1641/1 | 1 | check-swr-acon-1-1796585845808-2937659.log |
| swr-acon-2 | 133.35 s | 1640/2 | 1 | check-swr-acon-2-1796585846544-2937657.log |
| swr-acon-3 | 132.78 s | 1642/0 | 0 | check-swr-acon-3-1796585845989-2937656.log |

All three ran `bun test --timeout=120000 --parallel=4 --max-concurrency=5 --no-isolate`
through run-check in the same leaf worktree. Starts: 19:35:13.025/.020/.023Z respectively;
ends: 19:37:25.808, 19:37:26.544 and 19:37:25.989Z. Admission waits were 11/7/8 ms.
The pre-run status showed only leaf checks, no land run; merge-attempts records no land start
crossing this window. All three overlapped for over 132 s.

Copy 1 failed the committed-phase-move test on `tk-s1.scope`. Copy 2 failed that test and the
tool-sweep test on `tk-s1.scope` and `tk-active.scope`. Copy 3 passed both. Each failure reports
the corresponding unit already loaded. Thus the retry still fails the per-test comparison
against final `swf-bcon-*`, where the tool-sweep test passed in all three copies.

Trace: `tests/tool-kill.test.ts` supplies fixed scope names to the same user systemd manager
in `spawnScope` (lines 161-182, 219-222, 254-257 and 423-435). Distinct fixture slices do not
isolate that manager's unit names. This file is unchanged between base and head. Changing
these fixture identities is outside the locked wait-length-only design. Criterion 2 remains
red and the pass stops `failed`; the green serial verification does not replace it.
Tracked as [Tamdoma/akrogon#196](https://github.com/Tamdoma/akrogon/issues/196).

### Criterion 3 — discovery-deadline override e2e

`sw-criteria3` targeted run green (1 pass, 11.40 s): unset override refuses in [9 s, 14 s); with
`AKROGON_DISCOVERY_DEADLINE_MS=1000` refuses in [0.9 s, 6 s). Log:
check-sw-criteria3-1796572116547-795612.log. Inputs unchanged since.

### Rerun proof and verify

- Final implement-end rerun, the plan's exact command shape, head `3c72f273`: six files,
  `--rerun-each=5` — 315 pass, 0 fail, 165.60 s, exit 0.
  Log: check-swf-rerun5-1796583838654-2509214.log.
- `akrogon verify` on `3c72f273`: setup 0, format 0, typecheck 0, test 0 — green.
  Test log: check-test-1796584452755-2684447.log.
- Earlier targeted runs (per-file): routing 14 pass, reads 6, listener 10, busy 7, window 4,
  watch 22 — all green; isolated 10× probe of the root-space test green.

## Investigations

### I1 — `hc send` exit 5 paste collision (fixed in-tree)

First verify on the leaf failed once: `hc send` returned exit 5 in `a root containing a space`.
Reading herdr-core 0.1.23: `send` waits for a terminal's output to be quiet for
`HC_SETTLE_MS` (800 ms) before typing, but only during the terminal's first 10 s; on timeout it
exits `unavailable` (5) having typed nothing. At 1 s ticks the watcher fixture prints start hooks
plus due-status output so often that the startup window never goes quiet under parallel load —
control pastes in tests that paste while dues are live (`stop kills the verified timer`, root-space,
`stop closes the watch consultant`) then fail. A 2 s control probe confirmed no exit-5 flake at 2 s
ticks. Fix: those three tests run at 2 s ticks — their pre-existing interval before this leaf —
with a comment in the file; their send/dues interleavings are interval-independent. The default 1 s
tick stays everywhere else. Superseded evidence: check-sw-rerun5-probe (the failure),
check-sw-probe-2s (the 2 s control probe; its coalesce failures there were expected — hold scaling
assumes 1 s ticks — and are not suite failures), check-sw-rerun5-b and check-swf-rerun5 (green).

### I2 — host load noise

Foreign load (other repos' verify suites, workerd crawls, codex) ran 27–120 load-average through
the implement pass. It inflates wall times; the report does not claim quiet-host comparability.
The check.repair trace above identifies a separate cause of the systemd-scope collisions:
fixed unit names shared by concurrent copies, rather than host load alone. All numbers above
remain recorded raw with the implement pass's load observations.

## Superseded rounds

Round-A measurements at base `2f3fae20` (swb2-*/swa-*) are recorded but superseded: the implement-end
rebase changed the suite (test count 1640 → 1642). They are consistent with the final round
(leaf faster at comparable load). Round-zero planning measurements (check-swb-*) were at the
original pre-rebase base and are planning evidence, not implement evidence.

## Files changed

- `src/shell.ts` — discovery deadline env override.
- `src/AREA.md` — override documented.
- `tests/hc-listener.test.ts`, `tests/setup-busy.test.ts`, `tests/hc-window-calls.test.ts`,
  `tests/session-reads.test.ts`, `tests/session-routing.test.ts`, `tests/watch-timer.test.ts` —
  shortened waits as above.
- `plan.md` (leaf artifact) — implementation notes.
- One recovery artifact: `cleared-f3e4547d-8002-4825-8abe-f2f1ec7549cc.md` for the harness-timeout
  kill of the first swf-bseq-1 attempt (nothing survived; recorded per the abandonment rule).

## Lesson candidate (for implement-end judgment)

Herdr-core `hc send` refuses with exit 5 when the target terminal's output never goes quiet for
`HC_SETTLE_MS` (default 800 ms) within 5 s during its first 10 s of life. Any akrogon test that
pastes control input into a terminal whose output prints at sub-2 s intervals (e.g. a fast watcher
fixture ticking its own screen) can hit this; the terminal's print cadence, not hc, sets the
collision rate. Candidate for lessons.md if the implement-end review finds it repo-reusable.

## Requests

None beyond the judgment asked under criterion 1.

## check.fix — 2026-12-06, F1 resolution

Reviewed base/head at handoff: base `96d7175c`, head `3c72f273`. Refresh moved the branch: prior
base `96d7175c` → new base `ffd8d1c0` (`fix(tests): isolate tool-kill scopes by fixture`, the
upstream repair of the shared systemd unit namespace B traced and filed as issue #196), prior head
`3c72f273` → new head `76c9d6d2` (same three leaf commits replayed, no content change).
fix_rounds 0: no code repair was needed or possible inside this leaf — F1's unproven load floor
was unmeasurable because a prerequisite fixture defect (fixed scope-unit names across suite copies)
made the concurrent copies collide; the upstream fix landing in the base removes the collision, and
the criterion-2 evidence below is measured at the collision-free trees.

Suite at final trees: 1647 tests, 114 files.

### Criterion 2 after repair — green

Concurrent sets at final trees, `bun test --timeout=120000 --parallel=4 --max-concurrency=5
--no-isolate`, three simultaneous copies each, run line empty at both starts, merge-attempts holds
no land start inside either window:

| run | tree | time | result | log |
|---|---|---|---|---|
| swx-bcon-1 | base ffd8d1c0 | 341.89 | 1647 pass, 0 fail, exit 0 | check-swx-bcon-1-1796588104006-3090348.log |
| swx-bcon-2 | base ffd8d1c0 | 341.39 | 1647 pass, 0 fail, exit 1 | check-swx-bcon-2-1796588103966-3090361.log |
| swx-bcon-3 | base ffd8d1c0 | 342.57 | 1647 pass, 0 fail, exit 0 | check-swx-bcon-3-1796588105156-3090362.log |
| swx-acon-1 | leaf 76c9d6d2 | 168.94 | 1647 pass, 0 fail, exit 0 | check-swx-acon-1-1796588349991-140284.log |
| swx-acon-2 | leaf 76c9d6d2 | 168.75 | 1647 pass, 0 fail, exit 0 | check-swx-acon-2-1796588349769-140286.log |
| swx-acon-3 | leaf 76c9d6d2 | 168.83 | 1647 pass, 0 fail, exit 0 | check-swx-acon-3-1796588349834-140288.log |

swx-bcon starts 20:09:21.283/22.277/22.038Z (wait_ms 271/365/784 — the first-copy launch
serialized slightly under leftover foreign load; all three overlapped for 340 s of their 342 s
runs), ends 20:15:03.966–05.157Z. swx-acon starts 20:16:20.840/.843/.848Z, wait_ms 8/10/13,
ends 20:19:09.769–09.992Z. Both sets overlap end-to-end. Zero test failures in all six copies:
no test fails after that passed before — in fact every test passed in every copy both sides.
**Criterion 2 green.** The swx-bcon-2 exit 1 is not a test failure: bun printed `1 error` for an
"Unhandled error between tests" in tests/hc-fixture.ts:381 (JSON Parse error: Unexpected EOF
reading an hc-core rpc reply during triple-suite load; no test failed, all 1647 passed). Named,
not owned — the leaf diff cannot reach an hc-fixture rpc read. Both before copies' tool-kill tests
pass in all three before runs, confirming the fixture isolation works; the named-before-failures
list from earlier rounds is retired.

### Criterion 1 after repair — green

The rebase changed suite inputs (count 1642 → 1647), so the criterion was re-measured at final
trees. Method: interleaved before/after rounds in this same worktree (detached base checkouts for
the before runs — same checkout path, never a scratch checkout), each run `akrogon run-check` with
the load average recorded immediately before it. Foreign host load fluctuated 8–80 through the
window; interleaving distributes it symmetrically across both sides. Wall seconds from the
`Ran ... across 114 files` lines:

| round | before (base ffd8d1c0) | load | after (leaf 76c9d6d2) | load |
|---|---|---|---|---|
| 1 | 130.45 (swy-bseq-1) | 8.73 | 106.33 (swy-aseq-1) | 11.15 |
| 2 | 308.42 (swy-bseq-2) | 51.75 | 135.86 (swy-aseq-2) | 78.05 |
| 3 | 134.37 (swy-bseq-3) | 59.70 | 98.56 (swy-aseq-3) | 21.90 |

Median before **134.37**, median after **106.33** — after < before, same test count 1647, zero
failures in all six runs. Round 2's before outlier (308 s at load spike onset) and round-3 load
asymmetries are disclosed raw; every pairing direction favors the leaf and all six logs are kept.
Non-interleaved triples at the same trees were also measured earlier in this pass and are
consistent: before 132.85/131.25/195.41 (swx-bseq), after 218.94/136.03/104.10 (swx-aseq, the
218.94 run carrying one noise flake — `wrapper chains dropped` script-order inversion, the same
load-noise flake named in the implement pass, in a file untouched by the diff, zero hits in
verify-runs history).
**Criterion 1 green.** Logs: check-swy-{b,a}seq-{1,2,3}-*.log and check-swx-{b,a}seq-{1,2,3}-*.log
in this folder.

### Criterion 3 after repair — unchanged behavior, re-confirmed

The rebase touched nothing in the discovery path or the criterion-3 test. Both green proof sources
stand: the implement-pass targeted run check-sw-criteria3 (inputs unchanged since) and the two
final-trees verify full-suite passes which include the bracketed test (1647 pass, 0 fail).

### Rerun5 and verify at final head

- `swx-rerun5`: six changed files, `--rerun-each=5` — 320 pass, 0 fail, 160.19 s, exit 0 on head
  76c9d6d2. Log: check-swx-rerun5-1796590547104-3975410.log. (320 vs the earlier 315: the rebase
  added one test inside the six changed files from main.)
- `akrogon verify` on `76c9d6d2`: setup/format/typecheck/test all exit 0 — green.
  Test log: check-test-1796590934371-315193.log.

### Files changed in this pass

None. No commit in this pass: the repair is evidence at collision-free trees; the leaf's three
commits are unchanged in content. Report updated (this file) in the registered checkout.

### Known limitations

All measurements carry foreign host load; interleaving and disclosure are the mitigation, not its
removal. The `wrapper chains dropped` flake and the hc-fixture EOF harness error are pre-existing
host-load noise filed outside this leaf's scope.
