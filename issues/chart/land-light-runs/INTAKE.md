# Intake: land-light-runs

## Scope

akrogon admission lets light runs of a repo start beside that repo's live land run, while heavy runs keep waiting for it, without raising the land's red rate. Measured on this host before handoff.

## Provenance

- Operator: door message 2026-12-06 (door t126), reply "2a" to A's round moving merge-speed's open fork Q2 (land hold) into this session.

## Source: A's round 2026-12-06 (questions as printed, summarized by A)

1 · Should quick checks be allowed to run while another leaf is merging? 1a (recommended) quick checks run beside a merge at low CPU priority; heavy runs (a full `akrogon verify`, the full suite, any command the repo marks heavy) still wait; tested first with a free same-host load test (a framework merge suite alone, then beside 3 looping quick checks). 1b keep today's rule. 1c let everything through but the merge's own suite.
2 · Where should this get built? 2a (recommended) a new chart in this session, load test, leaf; note the answer in merge-speed. 2b leave it to the merge-speed door.

## Source: operator 2026-12-06 reply (verbatim)

2a

## Agent findings

- Question 1 was not answered. 2a moves the question into this Semi-autopilot session, where A answers forks; A's pick is 1a, gated on the charting load test (forks/scope.md). The operator may override it.
- Today's rule: src/admission.ts `holds` makes every run of a repo that arrives after its live land record wait until the land ends (comment at `withAdmission`: "#147: leaf runs beside it failed its suite"). Runs named in `full` also start one at a time per repo (operator 2026-10-24, host-run-load).
- Measured cost (issues/chart/akrogon-speed/slots/map-B.md S1, map-C.md S4): 22.5 min of slot-held time per merged framework leaf, 79% of it on runs under 30 s; 401 checks under 60 s waited 33 h in 11 days.

## Agent findings (2026-12-06, from door t57w, hc message)

- The framework door t4vv's consultants measured land holds blocking seat checks at 18-37 h a week (framework issues/chart/framework-speed-wins/slots/map-merged.md "For the akrogon door" K1; src/admission.ts:341). t57w is not charting K1.
- akrogon-land.slice capped at CPUQuota=1600% failed a 10-merge trial (2 timeout reds in 8, median merge 11.1 to 13.7 min, stall share 0.134 to 0.249) and was reverted (framework issues/chart/verify-fixture-builds CHART.md Pending steps). Starving a land of CPU causes timeout reds, so the passing route must not take CPU from the land. This agrees with the U arm result (forks/load-test.md Charting proofs) and is the condition the L arm tests.
- 2026-12-06, door t4vv (hc, pasted by the operator): seats ran full framework:verify through run-check beside a land (load 157). Filed as Tamdoma/akrogon#191 (AKROGON_RUN_SLICE from a seat), #192 (plan-issue full-check line), #193 (run-check argv refusal misses other spellings). Bearing on fence 1a: its heavy test by argv form has the #193 hole, so a wrapped full suite would class light and pass beside a land. The leaf must close that before light runs pass: depend on #193's scope export (the suite entry refuses core in a seat) or class every unmarked run-check run in a full-suite repo as heavy. A revisits fence 1a with B, C, D after the L arm.
- 2026-12-06, door t57w (hc): #191-#193 are charted in issues/chart/seat-suite-fence; #193's shape is a fork there (scope export vs dropping the argv refusal and letting this fence class the run). A answered t57w: the scope export; run-check-truth may take src/run-check.ts first (no real dependency, land-light-runs waits on the L arm). If the L arm passes, the land-light-runs leaf is blocked-by seat-suite-fence's #193 leaf: light runs may not pass a land until a seat cannot run a wrapped full suite.
- 2026-12-06, door t57w (hc, pasted by the operator): leaf run-fence (seat-suite-fence) will refuse AKROGON_RUN_SLICE on the real state home only (the L-arm private home keeps working) and export AKROGON_CHECK_CALLER (run-check | verify-leaf | verify-merge). Once framework's S3 consumer ships, the L-arm suite argv (`run-check --holder ... sh -c 'exec bun run framework:verify'`) is refused: run the L arm before then or change its recipe. Records: issues/chart/seat-suite-fence/forks/land-slice.md, check-caller.md, suite-guard.md.
