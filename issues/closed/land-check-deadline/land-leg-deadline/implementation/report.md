# Implementation report — land-leg-deadline

Base: `5bbb68c4` (refreshed twice during the pass from `96d7175c`; the first refresh onto `ffd8d1c0` conflicted in `src/run-check.ts`, resolved by threading upstream's claimed-run-folder mechanics through the deadline-bearing `spawnHeld`, both sides kept; the second onto `5bbb68c4` was clean docs-only). Head: `c72805eb`.

## What changed and why

- `src/deadline.ts` (new): `parseDeadlineMs` (exactly the rescue-deadline parsing), `legDeadlineRows`/`legDeadline` (the per-name bound: `max(20 min, 2 x longest green check_end)` over every phase of retained rows, 60 min with no green row, the override replacing both), and `deadlineScan` (the frozen stop-time failure scan: finished chains dropped unless a `(fail)` printed in their subtree, `(script) <name>` per innermost in-flight chain, `(no test name)` fallback). Composition rationale in plan.md N1.
- `src/run-check.ts`: `checkedRun` gained the optional `legDeadline` and `comparePass` parameters. A held run with a bound arms one monotonic `setTimeout`; on expiry `stopLeg` scans the raw capture bytes before the akrogon line exists, records the scope's process command lines from `cgroup.procs` (pipes rewritten as spaces), stops the leg's own scope through `stopRunUnits`, and the stop promise is awaited in `checkedRun`'s own flow so a failed stop rejects it while its `finally` cleanup still runs (C10). A stopped leg's exit is forced to 124 before `check_end` is written; the deadline facts return on the result and one `akrogon deadline` line lands in the kept log only. `comparePass` strips `attempt` from a base-compare leg's timing rows while its admission keeps it (N6).
- `src/verify.ts`: arming is `scope === 'merge' && caller.attempt` (C9); bounds compute once per pass from one timings read, memoized per check name (C11). `commandRow` composes both legs through one `legRow` helper: a stopped first leg of a merge head pass reruns the whole command once under the same bound; a stopped second leg is final with the second leg's own frozen names; a stopped named-unit rerun leg is final with the first leg's failures plus its in-flight `(script)` names; base comparisons never rerun. Receipt fields `deadline_ms`/`setup_deadline_ms`; the guards (never main-red covered, never a known-red receipt, never a resolving landed run, never counted in slow-merge numbers) read those fields; `stoppedCheckNames` exported for the attempt row; pass joining keys on `caller.attempt`; `AKROGON_CHECK_DEADLINE_MS` added to the pass-forwarded names.
- `src/land.ts`: `verify_red` attempt rows carry `timeout` (the stopped check names of head and base passes, `setup` first) exactly when non-empty; `launchLand` forwards the override.
- `src/attempts.ts`: optional `timeout` on the attempt-row schema (plain object, so the previous release strips it).
- `src/config.ts`: `AKROGON_CHECK_DEADLINE_MS` reserved from repo `env`/`pass_env`.
- `src/timing-report.ts`: a run with any stopped leg is absent from `--suite` entirely (N3).
- `src/flaky.ts`: the one edge back to `verify.ts` made lazy inside `flakyCommand` (N5); behavior unchanged.
- Docs: `docs/reference/checks.md` gained the leg-deadline section (bound arithmetic, stop mechanics, rerun rules, exclusions); `docs/reference/config.md` the override entry; `docs/reference/files.md` the receipt/attempt-row fields; `tests/AREA.md` one-clause extensions for run-units, verify, green-merge, timing-report, slow-merge.

## Proofs

### Final verify (the receipt the move needs)

`akrogon verify` on committed head `c72805eb` (after both refreshes and the trailer reword), leaf scope, fresh checkout: **green** — setup/format/typecheck/test all exit 0. The `test` check ran the full suite plus `--rerun-each=5` on the changed test files: 3210 pass lines, 0 fail, 1545 tests across the final iteration's 8 files in the visible tail (`implementation/check-test-1796590405512-1480172.log`, wall ~11.7 minutes for the whole verify). An earlier verify on `8d56cb2f` (pre-second-refresh, tree since superseded) was also green; the rerun was needed because the rebase changed the tree.

### Frozen-suite targeted runs on the final head (before the prettier commit, on `f7804068`)

All through the real systemd wrapper (`systemd-run --user --slice=akrogon-test.slice`), never bare `bun test` for systemd-dependent files:

- `tests/run-units.test.ts`: 37 pass 0 fail (after the rebase, again 37/37 after the prettier commit together with flaky/verify: 161 pass across the three files).
- `tests/verify.test.ts` + `tests/config.test.ts`: 154 pass 0 fail.
- `tests/flaky.test.ts` + `tests/slow-merge.test.ts` + `tests/timing-report.test.ts`: 56 pass 0 fail.
- `tests/green-merge.test.ts`: 34 pass 0 fail.
- `tests/merge-red-exit.test.ts`: 28 pass 0 fail, including `a land whose head pass leg is deadline-stopped ends red with the check name in the timeout field`.
- Docs-em-dash and docs-links green inside the config batch (66 pass across the three files at the time).

One transient failure observed mid-pass: `suite counts: a merge verify records tree counts …` failed once in a paired verify+config run on the pre-rebase head and passed in isolation and in every subsequent run, including the final verify's `--rerun-each=5` loop. Judged inconsistent (a green rerun of the same command on the same head), no cause in the leaf's diff.

### Deliberate breaks (the never-red assertions, plan's "Red run" list)

1. **No-`deadline_ms` on ordinary rows** — break: `checkedRun` attaches deadline facts for every armed leg, stopped or not. `tests/run-units.test.ts -t "a merge pass command finishing inside its deadline"` went red exactly at `expect(row).not.toHaveProperty('deadline_ms')` (line 1646, received 3000). `implementation/check-break1-novalues-1796587764222-3088915.log`.
2. **No-`timeout` key on ordinary red rows** — first break (same as above) redened `merge-red-exit`'s red-land test but upstream of the assertion (land exited 1 because the rerun path treats every leg as stopped); evidence dirty, so a targeted break replaced it: `timeoutField` writes `{ timeout: stopped }` without the empty check. `tests/merge-red-exit.test.ts -t "a red land run exits to check.repair …"` went red exactly at line 212 `expect(rawRows.every((row) => !('timeout' in row))).toBe(true)` — every earlier assertion green. `implementation/check-break1b-timeoutkey-1796588014593-3906068.log`. **Merged-row no-key assertion (green-merge): not provable red by any break of the leaf's mechanism** — merged attempt rows are written in `next.ts`/`phase.ts` paths this leaf never touches and no writer threads `timeoutField` into them; under both breaks the merged-row assertion stayed green (`implementation/check-break1-notimeout-1796587851512-3305878.log`, green-merge pass). The assertion is a regression tripwire against future wiring, which the reviewing seat can judge.
3. **Run-row `end`/admission/cgroup cleanliness** — three breaks tried. (a) stop promise fire-and-forget instead of awaited: the whole criterion-1 test passed (`check-break2-cleanup-….log`) — timing luck, because the causal chain (leg end follows scope death) still holds through the awaited spawn. (b) leg resolving when the stop starts, before the scope drains: passed again (`check-break2b-cleanup-….log`) — SIGTERM death completes within milliseconds, ahead of the test's receipt wait. (c) (b) plus `stopRunUnits` skipped: red, but at the duration assertion (`25067ms` vs `< 15000`), never reaching the cleanliness assertions (`check-break2c-cleanup-….log`). Conclusion for review: every break of the leaf's mechanism trips the mechanism's own assertions first because the awaited stop chains leg-end after scope-death, so the cleanliness assertions can only trip on regressions of the pre-existing systemd mechanics they re-verify; they are tripwires, exactly what never-red re-verification assertions are for.
4. **`(no test name)` fallback** — break: `deadlineScan` returns names without the fallback. `tests/flaky.test.ts` red exactly at the chain-semantics case (line 622). `implementation/check-break3-noname-1796588406027-1301069.log`.

All breaks reverted before committing; no break is in the diff.

### Environment note

Early in the pass, a batch run of six test files outside the systemd wrapper produced 19 failures; every one was environmental (no user bus scoping) and the same files pass under the documented wrapper. Also diagnosed and fixed before green: a module-evaluation TDZ (`displayEnv` before initialization) caused by the static import cycle `run-check → deadline → flaky → verify`; the fix made both cross edges lazy (N5), and `tests/config.test.ts` on main was confirmed green throughout, isolating the regression to this leaf.

## Commands run (minutes-scale)

- `akrogon verify`: ~11.7 minutes wall on the final head, exit 0 (plus one ~10.5-minute green run on the intermediate head).
- `tests/run-units.test.ts` full file under the wrapper: ~73–123 s per run, run four times across the pass (all green at the end).
- Each merge-red-exit/green-merge targeted run: 3–17 s.
- Deliberate-break runs: 0.4–51 s each.

## Known limitations / unverified criteria

- Criterion 12 (monotonic timer) is unobservable by test by the plan's own statement: the implementation is a `setTimeout` armed at leg entry in the held branch; the reviewing seat reads it.
- The merged-row no-key assertion is unprovable red by a leaf-mechanism break (break evidence above).
- Suspend behavior of the monotonic timer is design-locked unproven.
- `git pull`/`fetch` errors: none; refresh conflict documented at top.

## Notes for review

- N6 (plan.md) is the one judgment call with no explicit design text: compare-pass legs write `check_end` rows without `attempt`, forced by the frozen `a stopped base-compare leg is red with no rerun` count-of-one. The admission record keeps `attempt` because stripping it deadlocks production lands (the compare pass's legs would wait forever behind the very land hold they serve, verified in `holds()`/`holding()` of `src/admission.ts`).
- The neighbor leaf `rerun-unnamed-selector` overlaps `commandRow`; this leaf's diff adds the whole-command rerun beside the named-unit path without changing its names-file logic.

## check.fix repairs (2026-12-06, round 1)

Review: `review-B.md` verdict fix on reviewed head `c72805eb` (pre-rebase id; same tree as `948e3d07` after the opening refresh). Two Fixes handed to A, both repaired in inline mode. Refresh before repairs: clean onto `6e22c3ba`, then onto `6d40cb66` after the commits.

### F1 — failed stop unhandled while the command hangs

Repair `ebeff5af`: the stop promise settles an arm-time deferred raced against the spawn in `spawnHeld`; a stop failure rejects `checkedRun` through its own flow while the command still runs, the finally chain (timer clear, `held.end`, run-folder release, capture cleanup) runs, and a successful early stop completes through the same `Promise.all` path as before. The spawn carries its no-op rejection handler from creation so the abandoned hung command never counts as an unhandled rejection.

Proof pair (B's required red-before/green-after):
- Test added under the check.fix exception, cited to F1: `a deadline stop that fails while the command hangs rejects the pass instead of hanging it` in `tests/run-units.test.ts` — a `systemctl` shim ahead of the real binary refuses stops of `akrogon-run-*.scope` (the dead-bus failure shape), the leg hangs 300 s, deadline override 3000 ms.
- Red-before on the pre-fix product (`implementation/check-fix1-red-before-1796591813715-2427875.log`): test hit its 120 s timeout — the pass waited on the very sleep the stop could not end, killed at exit 143 when the runner died, never rejecting. Exactly B's ordering.
- Green-after on the repaired product (`implementation/check-fix1-green-after-1796591675791-2424570.log`): pass in 3.5 s, exit 2, the stop failure in its output, no completed receipt, orphaned scopes cleaned.

### F2 — deadlineScan dropping real script failures

Repair `1b80d927`: the finished-chain line filter is removed. The scan input is entirely pre-stop output, so a nonzero `Exited` is a real script failure of the ordinary scan, never stop-wave output; finishing a chain removes only its in-flight status. `names` is now `scanBunOutput` of the raw text (minus `(no test name)`) plus the in-flight `(script)` names, exactly criterion 7's composition. Plan note N1 corrected as N7.

Proof pair:
- Two contradictory frozen expectations corrected first, cited to criterion 7 and B's real-runner evidence, and shown red against the unfixed scan (`implementation/check-fix2-red-before-1796591571723-1801072.log`: `(script) test:b` missing).
- Green-after: full `tests/flaky.test.ts` 15/15 pass (`implementation/check-fix2-green-after-1796591608462-2410603.log`), the framework fixture's required names unchanged (`private browser boundary > …`, `(script) framework:core-lane-b`, `(script) test:satellite-network`, inflight `test:satellite-network`); B's probe shape `bad|Exited 1` plus a hanging sibling now scans `{"names":["(script) bad","(script) test:hang"]}`.

### Post-repair targeted reruns (all through the real-systemd wrapper, on rebased head)

- `tests/run-units.test.ts`: 38 pass 0 fail — every pre-existing deadline test unchanged in outcome, meaning the unfiltered scan changes no end-to-end receipt names for the planned scenarios.
- `tests/flaky.test.ts` + `tests/verify.test.ts`: 124 pass 0 fail.
- `tests/green-merge.test.ts` + `tests/merge-red-exit.test.ts`: 62 pass 0 fail.
- `bunx prettier --check src tests`: clean. `bun run typecheck`: clean.

Final `akrogon verify` on the committed head follows below; repair commits `ebeff5af` (F1) and `1b80d927` (F2) before it, before commits as recorded in `review-B.md`.

Final verify: `akrogon verify` on committed head `1b80d927` (the repair head) — **green**, setup/format/typecheck/test all exit 0, receipt written. Logs `implementation/check-{format,typecheck,test}-1796592*-2566064.log`.
