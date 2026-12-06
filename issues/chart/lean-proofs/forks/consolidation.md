# Consolidation of the 21 pulled seeds (shared opening map pick)

## Question

Which pulled seeds close, which are charted, in which charts and order, and where the closes happen. Inputs: slots/map-A.md, map-B.md, map-C.md, map-D.md, map-merged.md, map-rebuttal-B/C/D.md, forks/signposts.md `## Taken` (operator, 1a to 7a).

## Taken (A's pick, semi-autopilot, 2026-12-06)

Picked by A under semi-autopilot. The operator answered the signposts. This pick and every later fork pick are A's.

### P1. Verdicts per seed

| Seed | Verdict | Reason |
|---|---|---|
| #194 | chart lean-proofs | 4a. Carriers: standing-design.md:9,10,13,14; plan-issue/SKILL.md:41; implement-issue/SKILL.md:58; brief-template.md:13,47,53; check-issue/SKILL.md:39,55,89; shapes.md:293,431; skills/AREA.md:31; docs/guide/09-lifecycle.md:106; tests/e2e/brake.e2e.ts:2,90; fixtures brake/leaf/design.md:5; brake/repo/tests/e2e/greet.e2e.sh:2 (A,B,C,D). |
| #192 | chart seat-suite-fence | 6a puts #192 with #191 and #193 (operator). plan-issue/SKILL.md:53 ("a whole run the brief names stays") is what let framework verify-area-lanes brief.md:15 plan a seat full run, against implement-issue/SKILL.md:25 (C). The harm is from 2026-12-06, so 6c296391 did not settle it (B's close rejected). Rewriting :53 is a fork in that chart. |
| #191 | chart seat-suite-fence | 3a removal. src/scope.ts:18-24, src/run-check.ts:435, src/verify.ts:1115; land.ts:46 is the only caller that needs the land slice (A,B,C,D). |
| #193 | partly: the akrogon half is charted in seat-suite-fence | Its shape is a fork there: a scope export (not named AKROGON_SCOPE, which admission.ts:318-323 already uses) vs dropping the argv refusal and letting t126's fence class the run as heavy (B2). The framework refusal stays with framework seat-full-verify S3. |
| #166 | chart watch-unstick | Seed decision 2026-12-01 (operator, seed :10-13): the watcher unsticks a visibly stuck seat itself. The sentence that reverses #157's out-of-scope line (seed :60, under Suspected cause) is the reporter's, not the operator's (D F2). Both operator decisions stand: #157's "fix in akrogon/hc, not a watch-side kill permission" and #166's autonomous recovery. The action fork's options must meet both, e.g. the watch calls akrogon and akrogon ends the leftover shells (B3), or a delivery path. Door step: a dated note on seat-shell-kill/forks/seed-decision.md and seat-turn-idle/forks/seed-decision.md naming the #166 decision and how the chart meets both. |
| #176 | chart run-check-truth | 3a. src/run-check.ts:128 `stdin: 'ignore'`; 2 of 2 false greens on 2026-11-27. |
| #174 | chart run-check-truth | 2a reopen: the text fix was deleted by 942e2020 and the incident (11-07) is newer than A's 10-22 pick. The bus cut stays (A,B,D). Text vs pass_env vs warning is a fork (A,B). C recommends docs/reference text. |
| #171 | chart run-check-truth | Age is not a close reason, and the fix is not a check (C). A printed exit line vs text is a fork. |
| #167 | chart usage-empty-span | Harm 12-01. The fix is one comparison at chart-usage.ts:499. The proof accepts equal bounds and still refuses reversed ones (D). |
| #169 | partly: the stale line is charted in area-stale-ref and the scan half is declined | tests/AREA.md:19 names tests/budget.test.ts, deleted 2026-11-24 (387d6d6f, D F1). Deleting the line fixes it. A scanner over prose paths is new code for one known reference with no existing code point, so 3a declines it (C's narrow check included). The lesson is LESSONS.md:17 (2026-09-14). |
| #173 | close in akrogon + framework seed | 2a: run-scratch D1 (11-22) is newer than the incidents. 5a: framework capture-website.ts ignores AKROGON_EVIDENCE, so a framework seed is filed before the close. |
| #180 | close | 2a, operator 2026-10-13 permit-bypass/forks/cross-leaf-kill.md. |
| #181 | close | 2a, A's 11-17 pick. No newer incident. |
| #184 | close | 2a and 5a. It is the umbrella of #180 and #181. OS users are a machine change, recorded for the operator. |
| #168 | close, recorded for the operator | 5a. herdr-app (~/.local/share/herdr-app) and Hyprland are upstream binaries. Tamdoma/herdr-setup is the operator's config repo and creates no outputs. No Tamdoma repo owns the fix, and filing on an outside tracker is the operator's call. |
| #170 | close, recorded for the operator | 5a. hc 0.1.23 (herdr-core) is an upstream binary with the same owner case as #168. The count half is check-only (1a). |
| #172 | close | 1a. All live stderr parses are guarded. The fix is a new guard. No incident. |
| #175 | close, on or after 2026-12-07 | 1a: no harm recorded since the flag path landed 2026-11-07 (5713fd5f, B). The 30-day bar is met 2026-12-07, so the close waits for that date if the review comes earlier. Operator 2026-10-07 visibility.md Q3 binds machine, repo and index config, not the `akrogon seat` flags (C). The close comment names that decision and says the flag path (src/akrogon.ts:230-232) is outside it (B5). |
| #177 | close | 1a. The incident is from 09-27. Both fixes, a main vs origin compare and D's configured-remote compare, are checks. The lesson line stays. |
| #179 | close | 1a. One duplicate in 206 rows, none since 10-11. The fix is a dedup check. |
| #183 | close as already covered | implement-issue/SKILL.md:6 has the seat re-read design.md at every phase prompt, so a design addition made after planning is read before coding. :52 covers only an implementation-only constraint missing from plan.md (B, C, D). check.review judges the code against design.md. The close comment cites :6 and :52 with that limit. |

Count: 11 full closes (#168, #170, #172, #173 akrogon side, #175, #177, #179, #180, #181, #183, #184). #169's scan half is declined in its chart. 10 seeds are charted in 6 charts.

### P2. Charts, order (6a) and when each hands off

6a: "no two open leaves edit one file". A leaf in issues/open with `blocked-by` is still open, so a chart whose files an open leaf owns is charted to ready and then held. Its handoff waits until the owner lands (D R7).

1. lean-proofs (#194). One leaf, text carriers only. No open-leaf overlap. Hands off when ready. Door step at handoff, on main: the 4a dated correction line on issues/chart/solo-leaf-implement/forks/test-stacking.md (C, D F6).
2. seat-suite-fence (#191, #193, #192). Files: src/scope.ts, src/run-check.ts, src/verify.ts, src/land.ts, src/config.ts, src/AREA.md, docs/reference/checks.md, docs/reference/config.md, tests/run-units.test.ts, tests/green-merge.test.ts, and skills/plan-issue/SKILL.md if the :53 fork edits it (B, C). Held until land-leg-deadline and suite-waits (src/AREA.md, suite-waits/plan.md:48) land, and lean-proofs too only if the :53 fork edits plan-issue (B). #191 cannot start on scope.ts alone (C: land.ts:46, green-merge.test.ts:219-230,1049-1056).
3. watch-unstick (#166). Held until suite-waits lands: suite-waits owns skills/watch-issues/scripts/timer.ts, tests/watch-timer.test.ts (which reads watch-issues/SKILL.md at :1392-1404) and tests/fixtures/watch-agent.sh (B, C). It must not edit skills/AREA.md while lean-proofs is open. An option that adds an akrogon verb also edits docs/reference/commands.md (tests/command-reference.test.ts:8-9) and src/AREA.md, so it also waits for land-leg-deadline. That cost belongs in the action fork (B, C). docs/pictures/watch-moves-or-waits.svg carries the rule text too (B).
4. run-check-truth (#176, #174, #171). The leaf split comes after its forks. The code leaf is held behind seat-suite-fence. If #174's fork picks text in a file no open leaf owns, that text gets its own leaf and hands off at once (B8). Otherwise there is one leaf (C).
5. usage-empty-span (#167). One leaf, no overlap, hands off when ready.
6. area-stale-ref (#169 line). One leaf, held until land-leg-deadline lands (B6: suite-waits/plan.md:50 does not edit tests/AREA.md).

Charting order follows the list. Each chart is charted to ready before the door moves on, and held charts wait only on their owners.

### P3. Where the closes happen

At the lean-proofs handoff review, with `akrogon close <owner/repo#n> --by <reason>`. Each closed seed's text is copied verbatim into lean-proofs INTAKE.md under a dated `## Source` block, and each gets a `- GitHub: Tamdoma/akrogon#<n>` line under `## Provenance` (src/status.ts:498-503 reads only those), so the chart that decides the close holds the seed (B11, B). None of them goes into the lean-proofs leaf's sources. Owner links come first (D R6): the framework seed for #173 is filed before #173 closes, and the operator record for #168, #170 and #184 is written in CHART.md before those close.

### P4. Messages

- t126: #191, #192 and #193 are charted here in seat-suite-fence. Its handoff waits for land-leg-deadline and lean-proofs to land. Ask which of land-light-runs and run-check-truth takes src/run-check.ts first after the fence (C M4 a).
- t4vv: the framework seed for #173 (capture-website.ts ignores AKROGON_EVIDENCE). #191 changes what framework verify-area-lanes brief.md:15 asked for (B).

### Rejected

- Fold #192 into lean-proofs (A, C). That departs from 6a, and :53 needs a decision, not a carried line (B1).
- Close #192 as decided by 6c296391 (B). The harm came after that commit and :53 caused it.
- #175 partly (B). There is no harm and the operator decision covers config only.
- Chart #177 (C, D) and #183 (D). #177's fixes are checks under 1a, and #183's text fix already exists at implement-issue:6.
- Owner seeds for #168 and #170 (D). No Tamdoma repo owns them.
- Open fence, area-stale-ref or run-check-truth leaves with `blocked-by` now. That breaks 6a.
- One small-fixes leaf (A). #167 would wait on land-leg-deadline (C).

### Standing dissent

- B: close #192 as decided earlier.
- B: #175 partly, flag schema leaf.
- C, D: chart #177. D: chart #183.
- D: owner seeds or issues for #168 and #170.
- C: run-check-truth split gives no parallelism (holds unless #174 picks text in a free file).

### Carried into chart forks

- lean-proofs: B L-F1 (one home vs 11 restatements), L-F5 (past-regression clause, standing-design.md:14, check-issue:55), L-F4 (rerun trigger and the command kept in the report, D R8), D R12 (Playwright dependency kept for the one-time run), D R8 (grep is an inventory, the review traces cases), B12 and D R9 (brake: 4 sites reworded, assertions untouched, reworded fixture unproven until the next brake run).
- watch-unstick: B13 (a queued run-check client in the tool cgroup is not ended; unstick path vs 3-turn path), C (Codex "1 background terminal running" coverage), D R2 (delivery of the next action is the proof).
- seat-suite-fence: tests that set AKROGON_RUN_SLICE (C), a holder run-check gets no merge class (D). If #193 picks heavy classification instead of a scope export, framework S3 has no signal to consume (seat-full-verify.md:27), so that branch needs a revised owner contract with t4vv before either door counts the refusal as covered (D F4).
- run-check-truth: pass_env cannot carry the session bus (src/config.ts:117,124-130 refuse it, run-check.ts:99 sets the cut). A credential option needs a non-keyring input agy supports (D F5).

### Check

Focused final-shape check by B, C, D (slots/consolidation-check-B/C/D.md). Every finding was taken, as marked above.

## Needs

none
