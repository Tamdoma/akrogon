# Land slice source and the AKROGON_RUN_SLICE name (#191)

## Question

1. Where does a land leg get `akrogon-land.slice`, and what marks a land leg?
2. What happens to the `AKROGON_RUN_SLICE` env name: delete it, honour it only off the real state home, or also filter its value? On the real home, refuse loudly or ignore?

### Carries

- Signposts 3a (code with real harm, existing code point, prefer removal), 6a, 7a: forks/signposts.md.
- Consolidation row #191 and the seat-suite-fence carry (tests that set AKROGON_RUN_SLICE): issues/chart/lean-proofs/forks/consolidation.md.

## Findings

- `runSlice` src/scope.ts:18-24 honours any `*.slice`. Readers run-check.ts:435, verify.ts:1115, land.ts:185. Writer land.ts:46. Forwarded by verify.ts:1095 (A,B,C,D).
- Tests use the name as their real-unit seam: tests/run-units.test.ts:60-77 (about 27 sites, test slices under the running leaf's slice so a leaf stop takes them), tests/e2e/watch-tier.ts:224-261 and watch-consults-body.ts:237 (private AKROGON_HOME), tests/green-merge.test.ts:219-230 and :1049 (B,C,D; B R1).
- K1a delete (A, D): test units leave the leaf's slice and the e2e tiers lose their containment, so a second seam is needed (B R1, C R2).
- K1b real-home rule (B): every test and t126's L-arm recipe already run on a private home, so nothing else changes (B R2).
- K1c value filter (C): refuses `akrogon-land-t…` slices run-units derives inside akrogon's own land unless run-units.test.ts:66 changes (C map pitfall 2). C R1: scope.ts:10 compares with `resolve`, so a symlinked private home reaches the real home under K1b.
- D R1: K1b reuses a hash-uniqueness check as a permission. D prefers deletion.
- Marker: an explicit argument from `land()` through verify and the pass record (B i, D). A merge receipt is not a land: a hand `verify --attempt` and `verify --holder` must not get land weight (B, D). The marker joins `PassKey`/`samePass` (src/verify.ts:1175-1190) or a land can join a hand verify's pass in `akrogon.slice` (B R3, C R2). `readPassRecord` uses a strict schema (src/verify-pass.ts:24, :60-66) (C R2).
- Q-a: refuse loudly (B, C). Ignore (D).

## Charting proofs

- Land slice placement. Command: `systemd-run --user --quiet --wait --collect --slice=akrogon-land.slice -p TimeoutStopSec=5 sh -c 'cat /proc/self/cgroup'`. Identity: operator user, systemd user manager, no secrets. Version: systemd 262 (262.2-1-arch), akrogon main 8cb99f5f, akrogon-land.slice linked to release 353acaae. Date: 2026-12-07. Result: exit 0, cgroup `/user.slice/user-1000.slice/user@1000.service/akrogon.slice/akrogon-land.slice/run-p608966-i147211197.service`. Cleanup: transient unit collected. Limits: proves the slice exists and places a unit under it, not that akrogon passes the flag from a land marker (run-fence criteria 2-5).
- Real state home. Command: `readlink -f ~/.akrogon; ls -ld ~/.akrogon`, and `canonicalPath` read in src/config.ts. Date: 2026-12-07. Result: a real directory resolving to /home/ivan/.akrogon; `canonicalPath` resolves the deepest existing ancestor. Cleanup: none, read only. Limits: does not prove the refusal (run-fence criterion 1).
- Code points re-read on main 8cb99f5f (2026-12-07): `runSlice` src/scope.ts; `launchLand` and `land()` src/land.ts (the hold record still takes `akrogon-land.slice` through the env `launchLand` sets); `passForwarded`, `launchPass`, `samePass`/`PassKey` (now also comparing `caller.unit` and `caller.attempt`), `passOnce`, `waitPass` src/verify.ts; strict `passRecordSchema` src/verify-pass.ts; check-run slice in `checkedRun` src/run-check.ts. The mechanism the Taken answers rest on is unchanged; only lines moved.
- Unset form for the land and pass services. Command: `systemd-run --user --quiet --wait --pipe --collect --setenv=AKROGON_RUN_SLICE=probe.slice -p UnsetEnvironment=AKROGON_RUN_SLICE sh -c 'test -z "${AKROGON_RUN_SLICE+x}" && echo absent'`, and the same without `-p` as control. Identity: operator user, systemd user manager unchanged, no secrets. Version: systemd 262, akrogon main 8cb99f5f. Date: 2026-12-07. Result: `absent`, exit 0; control `present=probe.slice`, exit 0 (D ran the first form independently). Cleanup: units collected. Limits: proves the unit property, not that the launchers emit it (run-fence criterion 2).

## Taken

A's pick (semi-autopilot, 2026-12-06), signpost 3a and the evidence above:

1. The land slice comes from code. `land()` passes an explicit land marker through verify into the pass record, the pass unit's `--slice` and each check run's slice. land.ts:46's `--setenv=AKROGON_RUN_SLICE=…` is removed. The marker is part of `PassKey`/`samePass`, so a land never joins a non-land pass and the reverse. A hand `verify --attempt`, `verify --holder` and every `run-check` get no land slice. src/verify-pass.ts joins L1's files. Open for the plan: how the strict pass-record schema reads a record written by the release before or after the change.
2. K1b with loud refusal: `runSlice` refuses with a non-zero exit naming `AKROGON_RUN_SLICE` when the state home, resolved through `realpathSync` on both sides, is the real `~/.akrogon`. Off the real home it is honoured as today (the test seam). No value filter.

Reason: it removes the reported case (a seat on the real home taking land weight) with one condition beside an existing one, keeps the 27 run-units sites, the e2e tiers and t126's L-arm recipe working with no second seam, and the loud refusal matches `runSlice`'s existing throw on a bad value (B Q-a). The realpath comparison closes C's symlink route.

Rejected: K1a (breaks test-unit containment and needs a second seam, B R1, C R2). K1c (a value filter only binds private homes, where no harm is recorded, and turns akrogon's land red through run-units' `akrogon-land-t…` slices). Silent ignore (lands a run where the caller did not ask, B Q-a). `phase === 'merge'` or `scope === 'merge' && attempt` as the marker (gives a hand `verify --attempt` land weight).

Standing dissent: D, delete the name and adapt fixtures (K1b reuses a hash-uniqueness check as permission). C, add the value filter.

Binding avoidance mechanisms for L1: done-criteria (a) a run-check with `AKROGON_RUN_SLICE` set on the real state home exits non-zero naming the name and starts no unit; (b) a land's pass and check runs carry `--slice=akrogon-land.slice` with no `AKROGON_RUN_SLICE` set; (c) a hand `verify --attempt` and `verify --holder` run outside `akrogon-land.slice`; (d) a land and a hand verify of the same tree do not share a pass.

Correction 2026-12-06 by A after the final-shape check (slots/final-check-B.md F1-F3, final-check-C.md 1-2, final-check-D.md F2):
- The real-home comparison uses `canonicalPath` (src/config.ts:382-386) on both sides, not raw `realpathSync`. A missing `~/.akrogon` under the process home is not the real home, and the test seam works with no such folder.
- `launchLand` no longer sets `AKROGON_RUN_SLICE` unconditionally. It applies the same real-home refusal before starting the unit, then forwards the name only when the caller set it. Off the real home a set override wins over the land marker (real-unit land tests, land-leg-deadline's branch tests/merge-red-exit.test.ts:1230, tests/e2e/watch-tier.ts).
- The land hold record (land.ts:185) records `akrogon-land.slice` from the marker, the same value it records today through env, so reconcile's slice reads (src/reconcile.ts:253, :604, :1344) see no change.
- Criterion (a) adds: with no `~/.akrogon` under the process home and a private state home, the override is honoured. Criterion (b) adds: the land hold record carries `akrogon-land.slice`. New criterion (e): a land started off the real home with the override set places its pass and check runs in the override slice.
- docs/reference/commands.md joins run-fence's files (it states the `samePass` join key at :55).

Correction 2026-12-06 by A after the re-check (slots/final-recheck-B.md N1, final-recheck-D.md F3), replacing the matching lines of the correction above:
- The real-home test is plain inequality of `canonicalPath(state home)` and `canonicalPath(<process home>/.akrogon)`. The sentence "a missing `~/.akrogon` under the process home is not the real home" is withdrawn.
- The land hold record carries the same effective slice as the land's pass and check runs: `akrogon-land.slice` from the marker, or the override when one is honoured off the real home. Criterion (b) and (e) check that hold, pass and checks agree in both cases.
