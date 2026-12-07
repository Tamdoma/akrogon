# Design: run-fence

## Binding decisions, verbatim

### Land slice source and the AKROGON_RUN_SLICE name (issues/chart/seat-suite-fence/forks/land-slice.md `## Taken`, A's pick under semi-autopilot)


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

### What run-check exports to the child (issues/chart/seat-suite-fence/forks/check-caller.md `## Taken`, A's pick under semi-autopilot)


A's pick (semi-autopilot, 2026-12-06), signposts 3a and 5a:

1. `AKROGON_CHECK_CALLER`, one of `run-check`, `verify-leaf`, `verify-merge`. `checkedRun` takes it as an argument and always writes it into the child env, overwriting any inherited value. Reserved against repo `env` and `pass_env` like `AKROGON_BASE`.
2. Every `run-check` (leaf, worker, `--leaf`, `--holder`, nested) exports `run-check`. `akrogon verify` exports `verify-leaf` or `verify-merge` from the pass's verify scope, so `verify --holder` exports `verify-merge`. Documented as "who started the check", never as "a land".
3. Keep the argv refusal unchanged. No retirement seed.

Reason: three values are the smallest set that lets framework refuse core outside `verify-merge` and akrogon refuse a whole suite under `run-check` while its leaf verify still runs. "Caller" avoids a fourth meaning of "scope". Always writing the direct caller's value needs no admission change and cannot inherit a stale merge value.

Rejected: `leaf | merge` (turns every akrogon leaf verify red under the guard). Two names (more for consumers to combine, no gain). Nested keeps the outer value (needs RunRecord changes for a case nothing uses; B withdrew). Removing the argv refusal (leaves other `merge_checks` repos open).

Standing dissent: none on the shape. C and D proposed `AKROGON_CHECK_SCOPE`.

Binding avoidance mechanisms for L1: done-criteria (a) a checked command sees `AKROGON_CHECK_CALLER=run-check` from a leaf run-check, a `--holder` run-check and a nested run-check under `verify-merge`, even when the caller's env sets another value; (b) it sees `verify-leaf` and `verify-merge` under the two verify scopes; (c) a repo config naming it in `env` or `pass_env` is refused; (d) the existing literal-form refusal still refuses before any log. Door steps: one message each to t4vv (framework S3: name, values, that `verify-merge` includes `verify --holder`, forgery and glob gaps) and t126 (land-light-runs: the leaf it depends on, the gaps).

Correction 2026-12-06 by A after the final-shape check (slots/final-check-D.md F5): the t126 message also says that its L-arm recipe (a private-home `run-check --holder` wrapping full framework verify, land-light-runs/forks/load-test.md:12) exports `run-check`, so it runs unchanged only until framework's S3 consumer ships, and cannot stay a charting step after that.

### Leaf split, owners and holds (issues/chart/seat-suite-fence/forks/split.md `## Taken`, A's pick under semi-autopilot; the 2026-12-07 13:00Z correction at its end governs)

A's pick (semi-autopilot, 2026-12-06), signpost 6a:

- Issue `seat-run-fence`, sources Tamdoma/akrogon#191 and #193 on both leaves:
  - `run-fence`: land-slice.md and check-caller.md. Files: src/scope.ts, src/land.ts, src/verify.ts, src/verify-pass.ts, src/run-check.ts, src/config.ts, src/AREA.md, docs/reference/checks.md, docs/reference/config.md, and the kept tests its proofs extend (tests/green-merge.test.ts, tests/run-check.test.ts, tests/verify.test.ts, tests/config.test.ts). Written when land-leg-deadline and suite-waits have landed.
  - `suite-guard`: suite-guard.md. Files: tests/isolation.ts, tests/AREA.md. `blocked-by: [run-fence]`.
- Issue `plan-whole-run`, source Tamdoma/akrogon#192, leaf `plan-whole-run`: skills/plan-issue/SKILL.md, skills/chart-issues/assets/shapes.md. Written when lean-proof-rules has landed. Independent of the code leaves.
- No grants, inputs, produces or retained. No paid session (7a).

Reason: two completion owners close each report when its own work lands; the guard's split is the prerequisite-leaf rule.

Rejected: one leaf for everything (#191/#193 would wait on lean-proof-rules, C). The guard folded in (suite-guard.md). An epic (every leaf would carry all three sources).

Correction 2026-12-06 by A after the final-shape check: run-fence also owns docs/reference/commands.md (land-slice.md correction). plan-whole-run also owns skills/AREA.md. suite-guard is written only after run-fence is written and area-stale-ref's leaf has landed (tests/AREA.md, 6a). Conditional: if watch-unstick adds a verb it edits src/AREA.md, which run-fence owns. That chart orders around it.

Correction 2026-12-06 by A after the re-check (slots/final-recheck-B.md N2): the watch-unstick conditional covers src/AREA.md and docs/reference/commands.md, both owned by run-fence. suite-guard also owns src/test-files.ts (suite-guard.md re-check correction).

Correction 2026-12-07 by A (semi-autopilot) after the leaf-review check (slots/leaf-review-B.md, leaf-review-C.md, leaf-review-D.md `## Task 2`): suite-guard leaves issue `seat-run-fence`. run-fence is written now under `seat-run-fence` with sources Tamdoma/akrogon#191 and #193. suite-guard is written later as its own issue `seat-suite-guard` with `sources: []` and `blocked-by: [run-fence]`, kept after run-fence merges since a merged leaf satisfies it (src/turn.ts `unmergedDeps`, D), after area-stale-ref's leaf budget-clause-drop lands (6a), keeping suite-guard.md's installed-release precondition (D). CHART.md takes no `Handed off` marker until seat-suite-guard is written (C).
Reason: run-fence's waits have cleared while budget-clause-drop (it owns tests/AREA.md, which suite-guard must edit) is still in plan.synthesis. An owner closes its sources and moves to issues/closed when its last written leaf lands (src/phase.ts `completeOwner`, C), so a later leaf cannot join it. One owner would hold run-fence (the load-157 fix), framework's S3 consumer and run-check-truth's code leaf behind an unrelated one-line leaf. land-light-runs was scrapped 2026-12-07 (issues/chart/land-light-runs/CHART.md), so no t126 dependency remains (C, D). #193's akrogon half is the export (INTAKE.md: "run-check exports its scope ... so the repo's own suite entry can refuse core in a seat", B), which run-fence delivers; the guard came from Fog.
Rejected: hold run-fence until budget-clause-drop lands (delays its dependents). Write suite-guard now with blocked-by on budget-clause-drop (two open leaves would own tests/AREA.md, against 6a's words). A message to t126 that #193's close covers the export only (B G2): land-light-runs is scrapped, so no reader depends on it.
Cost: #193 closes before akrogon's own guard exists; the guard stays recorded in CHART.md Pending steps.
Agreement: B, C, D agree with the owner split; C's and D's wording fixes are taken above.

Correction 2026-12-07 by A after the leaf re-check (slots/leaf-recheck-B.md N1, leaf-recheck-C.md 1, leaf-recheck-D.md F1): run-fence also owns tests/display-env.test.ts. Its two launch tests assert no `UnsetEnvironment=` word at all, and run-fence's services now unset an absent `AKROGON_RUN_SLICE`; the assertions narrow to the display names. No open leaf owns the file (6a holds). Rejected: forwarding a blank value instead (B O2), which changes criterion 2 and the refusal's blank handling for no gain.

Correction 2026-12-07 13:00Z by A (semi-autopilot): the two 2026-12-07 corrections above that moved suite-guard to its own issue `seat-suite-guard` are superseded; the run-fence ownership of tests/display-env.test.ts stays. Reason: area-stale-ref's budget-clause-drop merged at 12:53Z (issues/log.jsonl `to: merged`, commits becb055f and 3e8c96fb on origin/main), so the wait that forced the move is gone before any leaf was written. The original split holds: issue `seat-run-fence`, sources Tamdoma/akrogon#191 and #193 on both leaves, run-fence and suite-guard (`blocked-by: [run-fence]`, installed-release precondition kept), written together in one handoff with issue `plan-whole-run`. One owner closes #193 only when akrogon's own guard exists too. Rejected: keep the separate owner (two owners and an unsourced leaf for no remaining reason).

Correction 2026-12-07 by A after the suite-guard review (slots/guard-review-B.md, guard-review-C.md, guard-review-D.md): the 13:00Z line's "the two 2026-12-07 corrections above" means only the leaf-review correction, which moved suite-guard to `seat-suite-guard`; the re-check correction giving run-fence tests/display-env.test.ts stays (B, C). suite-guard also owns tests/isolation.test.ts: its tool-entry child run writes a bare `tests/tool-entry.test.ts`, which the guard would refuse when the parent runs under run-check, and only an owned edit to `./tests/tool-entry.test.ts` fixes it (B, C, D). No other leaf owns the file.

### Door corrections at leaf writing (A, 2026-12-07, from slots/leaf-review-B.md, leaf-review-C.md, leaf-review-D.md)

These restate the decisions above for the code on main 8cb99f5f; each keeps the decided result.
- The real-home refusal runs at the entry of `akrogon run-check` and `akrogon verify`, before a run folder, a live-pass join or a receipt reuse, as well as in `runSlice` and in `launchLand` before `systemd-run`. Reason: `verify` can join a live pass or reuse a green receipt and `checkedRun` writes its run folder before it reaches `runSlice` (B), so a reader-only refusal lets those calls pass (B,C,D).
- "State home" is `homePath()` (src/config.ts), the configured state-home path leaf-slice identity uses (`leafSlice(..., homePath())`), not `globalHome()`, which can fall back to the tool root and which admission records use for storage (B,C,D).
- When the caller has not set `AKROGON_RUN_SLICE`, the land and pass services carry it unset, using the per-name `UnsetEnvironment` pattern `launchPass` already uses for absent display names, so a value held only by the systemd user manager is not inherited (D). tests/display-env.test.ts joins the leaf's owned kept tests: its two launch tests ("the verify pass unit is launched with every held display value, empty included, and no UnsetEnvironment" and "the land unit is launched with every held display value, empty included, one XDG_RUNTIME_DIR and no UnsetEnvironment") assert no `UnsetEnvironment=` word at all and narrow to the display names they protect; held and absent display behavior is unchanged (B,C,D).
- Criterion 5 is about sharing a live pass; receipt reuse (`greenRun`) stays as it is (D).

### Session signposts (issues/chart/lean-proofs/forks/signposts.md `## Taken`, operator 2026-12-06, verbatim)

Operator 2026-12-06 (door t57w, verbatim): "1a | 2a | 3a | 4a | 5a | 6a | 7a"

Applying here: 3a (code only with real harm, an existing text rule that did not stop it and an existing code point, preferring removal) is why the land slice moves into code and the override is refused on the real home; 5a keeps framework's suite refusal in framework (this leaf only exports the value); 6a no two open leaves edit one file (issues/open is empty after budget-clause-drop merged at 12:53Z on 2026-12-07; suite-guard and plan-whole-run, handed off with this leaf, own disjoint files) (C,D); 7a no paid model session. 1a, 2a and 4a do not change this leaf.

### Excluded here

- The suite-guard decisions (forks/suite-guard.md) belong to leaf suite-guard in this issue, `blocked-by: [run-fence]`, which consumes `AKROGON_CHECK_CALLER`. This leaf never edits tests/isolation.ts, tests/AREA.md or src/test-files.ts. Under tests/ it edits only the five kept test files named under Leaf architecture and, if the planner's proof order reaches one, a new small test file of its own. (D)
- The plan-whole-run decisions (forks/plan-whole-run.md) belong to leaf plan-whole-run. This leaf edits no skill file.
- Off route (CHART.md): pinning AKROGON_HOME in tests/isolation.ts, refusing `verify --holder` from a seat, an `AKROGON_SEAT_CGROUP` condition, retiring the argv refusal, moving akrogon's suite to merge_checks.
- The messages to t4vv and t126 were door steps, sent 2026-12-06. This leaf sends nothing. land-light-runs (t126) was scrapped on 2026-12-07.

## Standing design

`/home/ivan/.claude/skills/chart-issues/assets/standing-design.md` (release 3e8c96fb at handoff; text unchanged since 353acaae) (B,C)

Interpretation for this leaf:
- Product code at the CLI boundary. Proof order: each criterion first uses a kept small test that already catches it, else a step added to a kept small test in tests/green-merge.test.ts, tests/run-check.test.ts, tests/verify.test.ts, tests/config.test.ts or tests/display-env.test.ts, else a new small test file last with the run the line requires. The planner picks per criterion. The fake systemd-run log (`FAKE_SYSTEMD_RUN_LOG`) these tests already read shows each unit's `--slice`, `--setenv` and `UnsetEnvironment` without starting real units; it is an existing fixture, not machinery. tests/fake-systemd-run.sh runs the payload in place, so a test of criterion 2's "not inherited" reads the unit's flags, not the payload's environment (D).
- Criterion 1's real-home case is made in a test by pointing the process home (`HOME`) at a temp folder and `AKROGON_HOME` at `<that folder>/.akrogon`. No test touches the operator's real `~/.akrogon`.
- New behavior shows one deliberate break turning its test red (the land marker dropped from the join key; the caller value not overwritten). The bug fix (#191) shows its reproduction, an override taking land weight on the real home, failing before and passing after.
- Criterion 9 is already caught by the kept test "run-check refuses a merge_checks entry in its words, sh -c and printed forms" in tests/run-check.test.ts, green on main 8cb99f5f (2026-12-07); it adds nothing.
- Criterion 10 is read by the reviewing seat; no wording assertion. Links in the edited docs/reference lines are checked by tests/docs-links.test.ts in the repo's `checks` (green on main 8cb99f5f), through the leaf's `akrogon verify`; that test does not walk src/AREA.md's links, so the reviewing seat reads any link in the edited src/AREA.md lines (D). (B,C,D)
- No build, boot or browser run, no model stage, no paid session (7a), no machinery. No `merge_checks` command and no whole-suite run in the seat: the repo's `checks` run through the leaf's `akrogon verify`.

## Leaf architecture

Owned surfaces: src/scope.ts, src/land.ts, src/verify.ts, src/verify-pass.ts, src/run-check.ts, src/config.ts, src/AREA.md, docs/reference/checks.md, docs/reference/config.md, docs/reference/commands.md, and the kept tests tests/green-merge.test.ts, tests/run-check.test.ts, tests/verify.test.ts, tests/config.test.ts, tests/display-env.test.ts (B,C,D). A new small test file, if the planner's proof order reaches one, is this leaf's own.

Literal interfaces:
- Env name `AKROGON_CHECK_CALLER`, values exactly `run-check`, `verify-leaf`, `verify-merge`.
- Slice name `akrogon-land.slice` (installed by src/install.ts as `landSlice`; observed installed and placing a transient unit under akrogon.slice/akrogon-land.slice on 2026-12-07).
- `AKROGON_RUN_SLICE` refusal message names `AKROGON_RUN_SLICE`.
- Real-home test: `canonicalPath(homePath()) !== canonicalPath(resolve(homedir(), '.akrogon'))` means off the real home. `canonicalPath` (src/config.ts) resolves the deepest existing ancestor, so a missing folder still compares. (B,C)

State and preconditions this change alters, with their consumers:
- The pass record gains the land marker and `PassKey` gains it. Consumers in src/verify.ts: `samePass`, `livePass`, `passOnce` (its three calls in `verify()`, including the `knownRed` base-comparison pass that `landAttempt` in src/land.ts reaches through its two `verify` calls), `verify()`'s own inline `livePass` key, `launchPass`, `verifyPassCommand`, and the `checkedRun` calls in `commandRow` and `runOnce`, each of which must carry the land slice and the caller value. In src/verify-pass.ts: `passRecordSchema` (strict: an unknown key fails the parse), `readPassRecord` (returns undefined on a failed parse), `listPassRecords`, `passCaller`. Readers outside this leaf that treat an unparsable record as absent: `stopLeafWork` (src/stop.ts) and `stopRunCommand` (src/stop-run.ts) would not stop that pass, the land-hold liveness test in src/admission.ts would not count it, `waitPass` reads it as finished, and `reconcileHost` (src/reconcile.ts) keeps an unreadable pass folder for an hour, then deletes it. Open for the plan: how a record written before the change is read after it, and a record written after it by the release before it, while a pass is live across a release switch. One answer B raised: an optional key whose absence means "not a land", so older records parse and no reader outside this leaf changes; the reverse direction stays open. (B,C,D)
- The land hold record's `slice` (built in `land()` in src/land.ts) today reads `akrogon-land.slice` from the env `launchLand` sets. After the change it carries the same effective slice as the land's pass and check runs: `akrogon-land.slice` from the marker, or the honoured override off the real home. Consumers: the admission slice reads in src/reconcile.ts (`sliceKeepReason` and the run-record slice reads) see the same value as today on the real home.
- A land run directly in tests (`cli(f, ['land', ...])` with no override) today places its hold and check runs in the leaf slice; after the change they go to `akrogon-land.slice`. Unowned test files that do this: tests/batch-merge.test.ts, batch-dispatch.test.ts, direct-land.test.ts, merge-attempts.test.ts, merge-red-exit.test.ts, phase.test.ts, session-routing.test.ts. B found no assertion in them on a land's run slice. Open for the plan: confirm that, since a red there needs a file this leaf does not own. (B)
- `launchLand` stops setting `AKROGON_RUN_SLICE` and forwards it only when the caller set it. Consumers that set it off the real home and must keep working: tests/run-units.test.ts (test units under the running leaf's slice, and land-leg-deadline's real-unit override cases), tests/green-merge.test.ts's override land case, tests/e2e/watch-tier.ts and tests/e2e/watch-consults.e2e.ts. All are off the real home today: tests/helpers.ts and tests/run-units.test.ts set `HOME` and `AKROGON_HOME` to the same folder, and watch-tier sets them to two sibling folders, so none equals `<HOME>/.akrogon` (B). tests/merge-red-exit.test.ts sets no override (B,C,D). The owned kept test "a land attempt's verify pass and check scopes run in akrogon-land.slice" in tests/green-merge.test.ts reads `--setenv=AKROGON_RUN_SLICE=` from the land launch and must change to read the marker's slice (C).
- `passForwarded` in src/verify.ts forwards `AKROGON_RUN_SLICE` into the pass service. The land marker, not this env, chooses the land slice; an unset caller value is unset in the service (door correction above).
- `checkedRun` in src/run-check.ts sets `AKROGON_CHECK_CALLER` after `constructedEnv`, from an argument its caller passes; the name is not in `copied`, so it is never inherited. The reserved list is the `constructed` set in src/config.ts's repo schema `superRefine`. The owned kept test "run-check builds an allowlisted env, copies declared names and omits undeclared ones" in tests/run-check.test.ts holds a fixed allowed-name set that must gain `AKROGON_CHECK_CALLER` (C).
- `checkedRun`, which serves `runCheck` and verify's checks, writes its run folder and `.owner` file before it reaches `runSlice`; `verify()` joins a live pass or reuses a receipt before `launchPass`. The real-home refusal goes ahead of both (door correction above). The `merge_checks` argv refusal in `runCheck` and `bunTestRefusal` stay as they are.

Exclusions with owners: tests/isolation.ts, tests/AREA.md and src/test-files.ts (suite-guard); skill files (plan-whole-run); framework's consumer (framework seat-full-verify S3, outside this repo); src/next.ts, src/stop.ts, src/stop-run.ts, src/admission.ts, src/reconcile.ts and the seven land test files above are read, not edited, unless the plan shows one must change, in which case the planner stops for the door; hc, herdr-app.

Dependencies: none open. land-leg-deadline, suite-waits, pair-repair-switch and run-folder-reclaim, which touched these files, have landed (issues/closed). Code points named in the forks moved; this design names functions, not lines.
