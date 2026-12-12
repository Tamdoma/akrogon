# Chart: test-keep-reason

## Destination

In every repo the shared seat skills reach, a leaf's tests stop growing the suite by default: each done-criterion and fixed bug is proven by a run the leaf itself makes and quotes (red first), and a test case, step or assertion joins the suite, in a new or existing file, only with a stated keep reason and only when no kept test already catches the failure; the reviewer makes a missing or empty reason a Fix and removes this leaf's unsupported addition (Tamdoma/akrogon#197).

Route: lifecycle

## Forks taken

- [Signposts](forks/signposts.md): A's 1a 2a 3a 4a 5a 6a
- [Carriers](forks/carriers.md): A's 1a
- [Recorded run](forks/recorded-run.md): A's 1a
- [Keep reason](forks/keep-reason.md): A's 1a 2a 3a 4a
- [Fix-time](forks/fix-time.md): A's 1a
- [Count step](forks/count-step.md): A's 1a

## Open forks

## Fog

## Off route

- Cutting akrogon's existing tests, the slow cases (13 over 10 s on the suite-waits verify row) and the `--timeout=120000` setting: operator "o1" (2026-12-06), signpost 4a; recorded for the operator, no leaf.
- A count or line gate in `akrogon phase`: signpost 2a.
- Policy text in docs/reference/checks.md: it already delegates to check-issue; editing it would force a wait on run-check-stdin-and-leftovers (carriers fork).
- docs/guide/07-build-route.md and docs/pictures/slot-a-and-b.svg: they state no keep rule (carriers fork).
- akrogon-specific keep kinds in tests/AREA.md: none now, so the count step measures the shared rule (map-merged, recorded only).
- tests/e2e/brake.e2e.ts header may read stale after the leaf (B Q3): signpost 4a, no test edits.

## Pending steps

- 2026-12-12: owed steps here were moved to issues/chart/deferred-triggers/CHART.md `## Waiting steps` (or recorded under its `## Done steps`); this section is history.

- Count step (signpost 6a, forks/count-step.md): owner the chart door. After the test-keep-reason leaf lands, once ten akrogon leaves whose plan.synthesis (or direct start, issues/timings.jsonl `visit_start`) began after the release carrying it have merged, read per leaf from issues/merge-attempts.jsonl `built_on..tested_top` over files whose name matches `*.test.*`, `*.spec.*`, `*.e2e.*` or `*_test.*` (src/test-files.ts `basenames`): cases and lines added and deleted, zeros included, trailers spot-read; leaves landed meanwhile that planned under the old text listed separately and labelled. Compare with the baseline (ten leaves keyring-launch-rule to suite-guard: cases +39/-3, test lines +1,784/-66, taken 2026-12-07). Done when the table is written here for the operator. Evidence only, never a gate.

## Mode record

- mode 2026-12-07T16:53:25Z t57w /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/39e61228-33de-4008-8edc-edc4dffc3446.jsonl: on full autopilot (operator 2026-12-07: "OK, chart it all with consultants on full autopilot (active consultants in this tab), and close everything that needs to be closed"); handed run-check-truth, test-keep-reason (Tamdoma/akrogon#197); consultants B t5p5, C t5p6, D t5p7, supplied, never moved, killed or restarted; instructions: operator 2026-12-07 in door t57w, session scope, verbatim: "when you're done with each chart, run akrogon next"

- mode 2026-12-07T17:09:14Z t57w /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/39e61228-33de-4008-8edc-edc4dffc3446.jsonl: handover 2026-12-07T17:09:14Z /home/ivan/Work/infra/akrogon/issues/chart/test-keep-reason/door-reset.log: handed test-keep-reason (next test-keep-reason); run-check-truth handed off 2026-12-07 (run-check-stdin-and-leftovers, dispatched by akrogon next, seat t5wx); consultants B t5p5 (claude claude-fable-5-2 high), C t5p6 (agy neon xhigh), D t5p7 (pi openai/gpt-6.2-astra high), supplied, never moved, killed or restarted; signposts issues/chart/test-keep-reason/forks/signposts.md; instructions: operator 2026-12-07 in door t57w, session scope, verbatim: "OK, chart it all with consultants on full autopilot (active consultants in this tab), and close everything that needs to be closed" then "when you're done with each chart, run akrogon next" (both in issues/chart/test-keep-reason/INTAKE.md); operator 2026-12-06, akrogon suite trim, answered "o1": no akrogon-suite-trim chart (lean-proofs CHART.md Off route); door notes (A's, not operator words): #196 and #175 closed this session, #198 stays open until 2026-12-21; the run-check-truth leaf owns src/run-check.ts, src/scope.ts, docs/reference/config.md, docs/reference/checks.md, docs/reference/commands.md, src/AREA.md, tests/run-check.test.ts and one learnings/LESSONS.md line, so a test-keep-reason leaf keeps those files out or waits for that leaf to land (signpost 5a; C found docs/reference/checks.md holds 7 Test-Change mentions); installed release dab61187 (code as 63576bc9), leaf designs name /home/ivan/.claude/skills/chart-issues/assets/standing-design.md with the release at handoff; run akrogon next after the handoff

- mode 2026-12-07T17:09:46Z t57w /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/ecb61242-5847-4d06-be86-9c7b04e2f98d.jsonl: continue full autopilot (handover 2026-12-07T17:09:14Z)

- mode 2026-12-07T17:32:48Z t57w /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/ecb61242-5847-4d06-be86-9c7b04e2f98d.jsonl: off (every handed chart handed off: run-check-truth, test-keep-reason; `akrogon next` run after each)

## Autopilot

- switch-on: issues/chart/test-keep-reason/INTAKE.md "Source: operator 2026-12-07 (door t57w, switch-on, verbatim)"
- route: lifecycle
- signposts: A, original issues/chart/test-keep-reason/forks/signposts.md
- consultant: B t5p5 (claude claude-fable-5-2 high), C t5p6 (agy neon xhigh), D t5p7 (pi openai/gpt-6.2-astra high), supplied
- closed: Tamdoma/akrogon#196 (ffd8d1c0 isolates tool-kill scope unit names per fixture), Tamdoma/akrogon#175 (issues/chart/lean-proofs/forks/consolidation.md P1, 30-day bar met 2026-12-07)
- recorded only: Tamdoma/akrogon#198 stays open until 2026-12-21 (its two-week reading); `akrogon flaky` lists only October tests, outside the handed list
- handed off: keep-reason-rule (issues/open/test-keep-reason/keep-reason-rule, sources Tamdoma/akrogon#197), 2026-12-07; `akrogon status` validated it at plan.synthesis
- pending step: after keep-reason-rule lands, open a chart door to finish the count step in `## Pending steps` (signpost 6a)
- standing dissent: B on count-step 1b (a dated report would show in `akrogon status --reports`)
- usage: chart test-keep-reason - operator wait 30.5 min, operator turns 2; A=90990, B=79248, D=0, C=unmeasured output (outcome partial; USAGE.md)

## Left open

- none

Handed off 2026-12-07
