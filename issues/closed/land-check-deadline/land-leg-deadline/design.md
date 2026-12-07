# Design: land-leg-deadline

## Binding decisions, verbatim

### deadline (issues/chart/land-check-deadline/forks/deadline.md), Taken

A under full autopilot, 2026-12-06. Signpost 1a (no missed break first, then CPU, then wall) and the operator's 2026-12-06 words ("fastest, cheapest ... no quality loss") decide where a pick trades speed for quality.

1. Where (M1): a monotonic timer inside `checkedRun`'s held branch, armed only when `runOnce` passes a bound for a land pass. On expiry it marks the leg stopped, then stops the leg's own scope with `stopRunUnits` (SIGTERM, 5 s, SIGKILL over the whole cgroup). The wrapper lives, so the kept log, `check_end`, `admission.end()`, the run row's `end` and capture cleanup happen as today (B,C). Rejected: RuntimeMaxSec alone (no pre-stop record, cannot tell a deadline from a manual stop; A withdrew it); a timer on the pass unit or in `waitPass` (loses the receipt); a RuntimeMaxSec backstop as well (C): a second mechanism for a case with no recorded instance (removing over adding). A stop that fails throws (no fallback). C's fake-systemd child-kill fallback is rejected: the deadline proof runs on real systemd.
2. Which runs (M2): legs of a land attempt only (`caller.attempt` set): setup, each check command, each parallel member, each rerun leg, the base-compare pass. Seat run-checks and leaf-scope verifies get none (A,B,C).
3. Bound (M3): per repo and check name, `max(20 min, 2 x the longest exit-0 `check_end.duration_ms` of that name in the repo's issues/timings.jsonl)`, reading every phase and all retained rows. With no green row of that name: 60 min. Sources: k=2 lifecycle-rules "Grant reuse and paid sessions" (A,B,C); 20 min src/listen.ts `PASS_DEADLINE_MS` "past this it is hung" (B,C); every phase is that rule's own wording and only raises a maximum (B,C); 60 min with no history: tests/AREA.md "one-hour cap" and package.json `RuntimeMaxSec=3600` (C, B X6 names the source) and lifecycle-rules "a generous guess when there is no history", so no repo or new check name is left unbounded. Rejected: no deadline under 5 greens (B): it leaves new repos and renamed checks unbounded, which is the failure this chart removes; k=2.5 and a 5 min floor (C, withdrawn by C); a 30-day window (C, mild preference): a second rule for one changed number.
4. Override (M7): one env value `AKROGON_CHECK_DEADLINE_MS` forwarded to the pass like `AKROGON_RESCUE_DEADLINE_MS`, read with the existing `msSchema` pattern; when set it replaces the computed bound. For tests and as the operator's lever (B,C). Rejected: a per-repo config key (C): new config schema for a lever the env already gives.
5. After a stop (M5): rerun the whole command once (the same argv as the stopped leg, under the same bound), then a red goes to check.repair as today. Named-unit reruns stay as they are for ordinary reds. Reason: a scope stop ends every process, so scripts queued after the stuck one, later stages and `&&` parts never ran; only a whole-command rerun runs all of them again (B X1, C 1). It merges a one-off hang in the same land (12-06 merged 21 min after the kill), where no rerun costs a seat visit plus a new land that reruns everything anyway. Cost: one more full leg per stop, at most one more bound of repo hold on a repeatable hang (1 stop in 792 framework attempts). Rejected: rerun the innermost stuck script (B's first pick) and rerun the outermost unfinished member (A's first pick), both of which can stamp green with unrun tests (B X1, C 1); no rerun (C): same quality, slower and costlier on a one-off hang. Standing dissent: C ("never rerun a deadline-stopped leg"; a leaf-caused hang holds the repo for a second bound). land-own-reds/forks/design.md rejected whole-command reruns for ordinary reds by their frequency (249 of 799); that reason does not carry to 1 stop in 792 (B).
6. What the red records (M4): the stopped leg's command row carries `deadline_ms`; its exit is red whatever the command returned (the stopped flag is set before the stop). Failure names: the innermost in-flight script, `(script) <name>`, from chains that printed and have no `Done in` or `Exited with code` line, minus pipe-table false chains with a finished ancestor (C), else `(no test name)` as today (B X2). No `Signaled:` change (B X8). The kept log gets one akrogon line with the bound, its source (longest green and row count, or the 60 min default, or the override), the in-flight names and the scope's process command lines read from `cgroup.procs` before the stop (B,C).
7. Attempt row: cause stays `verify_red`; an optional `timeout` field (the stopped check names) is added to the plain `z.object` attempt row, which the previous release strips, so one release (B). Rejected: a new `timeout` cause (C): `attemptCauseSchema` is a strict enum and needs a two-release rollout for information the field already carries. Standing dissent: C. `merge_exit.reason` stays `red` (B, C conceded).
8. Quality guards (C rebuttal 4): a command whose final leg was deadline-stopped is never main-red covered and never a known-red receipt (`uncoveredMainRedUnits`, `knownRedReceipt`, `resolvedOnMain`), so a red with unrun tests never merges through main-red cover.
9. Slow-merge (M6): a run with a stopped leg is left out of `slowChecked` and `slowEligible` (A,B,C).
10. No restart of the deadline on resume: a monotonic timer, which does not count a host suspend (B,C).

### deadline, correction

Build details the picks need. They implement the picks and change none.
- C1 Legs per command: at most two per pass. After a deadline stop the second leg is the whole command; a second leg that is stopped or red is final. A whole-command rerun's own names are the final failures, never intersected with the first leg's (B B2, N1; C 1).
- C2 Setup: a stopped setup leg is red with run-row field `setup_deadline_ms` (the run row is a looseObject); setup does not rerun (no setup leg has ever run past 54 s of a land since 11-01, B B1). The slow-merge guard and the attempt row's `timeout` list read it (B B1, C 2).
- C3 Base passes never rerun (the land-own-reds lock "Base passes (compares) never rerun" stands). A stopped base leg is red, never covers and is never a known-red receipt (B N3-N4, C 3, C 8).
- C4 Pick 8 holds on both sides: a deadline-stopped final leg, head or base, is never main-red covered, never a known-red receipt and never resolved on main (B N3, C 8).
- C5 The attempt row's `timeout` lists stopped check names from the head pass and the base pass (C 3).
- C6 The forced red exit is set inside `checkedRun` before `check_end` is written: a stopped leg whose command returned 0 records exit 124 in `check_end`, the command row and the run, so a stopped leg never enters the green history that sets the bound (B N2, C 4).
- C7 The override `AKROGON_CHECK_DEADLINE_MS` is forwarded by `launchLand` and by the pass, and reserved so a repo cannot declare it in `env` or `pass_env` (B B3, C 5).
- C8 In-flight names (amended at leaf review, B L5-L7, C 1): a chain is finished by its own `Done in`, its own `Exited with code`, or an ancestor's `Done in`; an ancestor's `Exited with code` finishes nothing below it; one `(script)` name per innermost in-flight chain; the final list is today's scan names without `(no test name)` plus the in-flight names, and an earlier `(fail)` does not hide an in-flight name. Originally: a chain is finished only by its own `Done in` line. `Exited with code` on an ancestor does not finish its children (C 6: on the b940066b log this gives `(script) test:satellite-network`; the other reading gives none). Earlier `(fail)` titles stay. The scan reads the raw output before the akrogon line is added (C 9). The name function sits where `run-check.ts` can import it without an import cycle (B N6).
- C9 Arming: `scope === 'merge'` and `caller.attempt` set (B N5).
- C10 The stop is awaited inside `checkedRun`'s own flow, so a failed stop rejects `checkedRun` and its `finally` still runs (C 10).
- C11 Bounds are computed once per pass from one read of the timings file (C 11). A failed read leaves no history, so the 60 min default applies, and the log line shows that source (B N8).
- C12 Slow-merge exclusion reads `deadline_ms`, `rerun.deadline_ms` and `setup_deadline_ms` (C 7, B B1).
- C13 Pick 10 is worded as: elapsed time comes from a timer, not from comparing wall-clock stamps. Suspend behavior stays unproven (B N9).

### Signposts (issues/chart/land-check-deadline/forks/signposts.md), applicable picks

1a no missed break first, then CPU-seconds, then wall time. Operator 2026-12-06: speed and price first, no quality loss. Pick 4a's "no akrogon change" does not apply to this chart.

/home/ivan/.claude/skills/chart-issues/assets/standing-design.md. How it applies here:
- Proof order: criteria 1, 2, 3 and 5 are new behavior at the real boundary. They run real `systemd-run --user` scopes on a fixture repo with the override in seconds, the way tests/run-units.test.ts spawns the real entry. A step in an existing land or verify test is preferred over a new file. Each new behavior is shown red by one deliberate break.
- Criteria 4, 7, 9, 10 and 13 are logic with one right answer. Prefer the smallest test at the function boundary. Criterion 6 may be proven at the real scope with a command that traps TERM and exits 0 (C).
- Criterion 7's fixture (B,C): the 2026-12-05 framework log kept at issues/chart/land-check-deadline/direct/check-verify-1796520785761-3875116.log (sha256 prefix 6acda6accd31cace, 32,175 lines) is stdout then stderr, not time order, so no "before the stop" cut can be made from it. Use the whole log, filtered to the lines whose chain starts with `framework:core-lane-b`, committed under tests/ (chart folders can be pruned). Expected names: the `(fail)` title `private browser boundary > after a font check ends its private browser and runtime are gone; the version read cleans up the same way`, `(script) framework:core-lane-b` (today's scan, as recorded in run b940066b's `rerun.failures`), and `(script) test:satellite-network`. The implementer confirms the scan's part on the fixture and records it. Criterion 1's real-scope run covers the before-the-stop case.
- Criterion 10's previous-release proof loads src/attempts.ts at commit 0e4f8aa9 from git and parses the new row (B).
- Criterion 8 extends the existing main-red cover and known-red tests by a step.
- Criterion 11 is a step in the existing land launch and config tests.
- Criterion 12 is read from the code by B, with no test. Suspend behavior stays unproven.
- No paid launch and no live model run. No extra full framework verify.

## Held disagreements

- Not a decision, the decision stands. Against Taken 5 (rerun after a stop). Fact: a leaf-caused hang holds the repo for a second bound (C, slots/map-rebuttal-C.md 1). Consequence: one more bound of repo hold, at most once per land attempt. State: unanswered. A's reason: one-off hangs merge in the same land, and a stop is 1 in 792 framework attempts.
- Not a decision, the decision stands. Against Taken 7 (attempt cause stays `verify_red`). Fact: a reader grouping attempts by `cause` counts a timeout as an ordinary red (C, map-rebuttal-C.md 3). Consequence: such a reader must read the `timeout` field. State: unanswered.

## Leaf architecture

- Owned surfaces:
  - src/run-check.ts `checkedRun` (timer, stop, forced exit, kept-log line);
  - src/verify.ts (`runOnce` bounds once per pass, `commandRow` whole-command rerun, setup field, `slowChecked` and `slowEligible`, `knownRedReceipt`, `uncoveredMainRedUnits`, `resolvedOnMain`, `passForwarded`);
  - src/land.ts (`launchLand` forwarding, the attempt `timeout` field from head and base);
  - src/attempts.ts (optional `timeout` on the attempt row);
  - src/config.ts (reserve the override name);
  - the in-flight name function, in a module run-check.ts imports without a cycle (src/flaky.ts imports src/verify.ts, which imports src/run-check.ts);
  - docs that describe these fields and the override: docs/reference/files.md, docs/reference/commands.md, docs/reference/config.md, src/AREA.md, tests/AREA.md (tests/docs-links.test.ts checks files.md) (B,C);
  - src/timing-report.ts `suiteReport`;
  - tests and fixtures for the above.
- Literal interfaces: env `AKROGON_CHECK_DEADLINE_MS` (milliseconds, parsed exactly as `AKROGON_RESCUE_DEADLINE_MS` in src/rescue-seeds.ts, so blank and malformed values behave the same way) (C); command row `deadline_ms`, also inside `rerun`; run row `setup_deadline_ms`; attempt row `timeout: string[]`; exit 124 for a stopped leg whose command returned 0.
- Consumers of changed state:
  - `akrogon flaky` and rescue seeds read command rows and `rerun`;
  - `timing-report` and `akrogon scoreboard` read `check_end` and attempt rows;
  - check-issue and merge-issue read the kept log and `merge_exit` (reason stays `red`);
  - the previous release reads attempt rows (plain `z.object` strips `timeout`) and verify rows (looseObject);
  - `redRun` under `--known-red` skips a row whose final leg was stopped, so no base pass is wasted; `greenRun` reuses a command made green by the whole-command rerun, which ran everything (B);
  - `taken8Trigger` reads earlier red rows' `failures` and will see the new `(script)` names, unchanged in behavior (B);
  - `suiteReport` (src/timing-report.ts) leaves runs with a stopped leg out (criterion 13); `verifyMeasures` (src/scoreboard.ts) counts a rescued stop as first-run red and rescued, which is true and stays (C);
  - `resolvedOnMain` has two roles: a run with a stopped final leg never serves as the resolving landed run, and a stopped red is resolved like any red (B).
- Neighbor: the open leaf `rerun-unnamed-selector` (implement) changes the named-unit rerun's names file inside `commandRow`. This leaf adds the whole-command rerun beside it and changes none of its names. File overlap is not a dependency.
- Open for the plan:
  - where the stopped flag lives between the timer and `appendTiming`;
  - how `runOnce` passes per-name bounds to `checkedRun`;
  - the kept-log line's exact wording, which is not parsed by any reader and must match none of `scanBunOutput`'s patterns.
- Exclusions:
  - no deadline on seat run-checks, leaf-scope verifies or the pass unit;
  - no systemd `RuntimeMaxSec`;
  - no fallback kill when a stop fails (it throws);
  - no change to named-unit reruns for ordinary reds;
  - no new attempt cause or `merge_exit` reason;
  - no `Signaled:` parsing;
  - no K1 admission change (chart land-light-runs).
- Dependencies: none.
