# Chart: akrogon-speed

## Destination

akrogon spends less wall time and fewer model turns per leaf without weaker checks: a review whose every Fix goes to A skips the empty B repair turn; a merge rerun reruns `<describe> > (unnamed)` failures instead of crashing; leaf seats batch independent reads under one shared rule (only if the charting probe shows fewer turns); akrogon's own test suite stops waiting out fixed 10-45 s deadlines. Each change is measured at charting and proves its gain against a same-host baseline.

## Forks taken

- [Scope](forks/scope.md): A's pick 1a
- [Review routing](forks/review-routing.md): A's pick 1b (corrected from 1a 2026-12-06)
- [Rerun of unnamed failures](forks/rerun-unnamed.md): A's pick 1a, corrected 2026-12-06
- [Suite sleeps](forks/suite-sleeps.md): A's pick 1a, corrected 2026-12-06
- [Reading rule](forks/read-batching.md): A's pick 1a, corrected 2026-12-06
- [Session signposts (copy)](forks/signposts.md)

## Open forks

- none

## Fog

## Off route

- K1 light runs pass beside a land run: the largest measured waste (B: 22.5 min of slot-held time per merged framework leaf; C: 33 h in 11 days), held by merge-speed (door t57w, open) as Open fork Q2, an operator question asked 2026-12-05; this chart's measurements go to that answer (slots/map-B.md S1, map-C.md S4).
- K9 hung land watchdog: one hang in 322 attempts; a clock the operator has rejected before (verify-lifetime, long-implement); recorded only.
- K10 smallest leaf dispatched first: reverses the operator's repo-caps pick "oldest-waiting refill, no priority key" (B withdrew it).
- K4 wider rerun (akrogon rerun, leaf-scope rerun, cap 6): masks flakes the seat should judge (forks/scope.md).
- K7 receipts ignoring `issues/`: under 1% of line time against an equal-base risk (forks/scope.md); C dissents.
- K8 pre-review mechanical checks: seat-rounds rejected a mechanical implement-exit check; 8 of 53 Fixes were proof-record (B).
- K11 B writes tests while A implements: a new lifecycle shape larger than this chart's size limit (forks/scope.md); C dissents.
- K12 stop a stale land pass, K13 leaf credential route: about 34 min and one case in the window (D).
- K14 full merge suite at review: rejected three times before (merge-lanes, verify-waste, merge-throughput) and 80-86% of leaves fail round-0 review (B, C).
- A killed first leg rescued green by rerun (framework attempt b940066b, rerun.exit 143; C): a correctness defect outside this chart's speed scope; recorded for the operator.

## Pending steps

none

## Mode record
- mode 2026-12-06T08:35:05Z t126 /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/9a605da1-8d65-4859-92a8-cd3775ce1134.jsonl: on semi-autopilot; handed akrogon-speed (operator 2026-12-06 door message, INTAKE.md); consultants B t5fh (claude claude-fable-5-2 high), C t5fj (agy neon high), D t5fk (pi openai/gpt-6.2-astra high); signposts issues/chart/solo-leaf-implement/forks/signposts.md (answered by the operator 2026-12-05, same door session, not asked again)

## Autopilot

- switch-on: INTAKE.md "Source: operator 2026-12-06 door message"
- consultant: B t5fh claude claude-fable-5-2 high; C t5fj agy neon high; D t5fk pi openai/gpt-6.2-astra high (door-created, restarted at chart entry)
- signposts: operator — original in issues/chart/solo-leaf-implement/forks/signposts.md
- route: lifecycle
- handed off: review-skip-empty-repair/review-to-fix, rerun-unnamed-script/rerun-unnamed-selector, suite-wait-cuts/suite-waits, seat-reading-rule/read-batch-rule (no GitHub sources; operator note only)
- pick against recommendation: none; review routing was corrected from 1a to 1b after the final-shape check (B: 1a narrowed the operator's 2026-11-23 pick "B fixes one-line test and proof mistakes")
- recorded only: K1 (light runs beside a land, the largest measured waste) waits on merge-speed's open operator question Q2 in door t57w; B: 22.5 min of slot-held time per merged framework leaf, replay mean -15%, median -25%
- recorded only: a killed first leg rescued green by rerun (framework attempt b940066b, rerun.exit 143; C); a correctness defect, not filed
- recorded only: no akrogon seed matches the handed work; flaky lists 21+ tests, none in scope
- closed: none
- friction: the charting reading probe launched 4 paid pi sessions at once instead of one first (lifecycle-rules paid-launch order); all four ran green; the leaf's own proof runs one first
- usage: USAGE.md

## Left open

- none

Handed off 2026-12-06
