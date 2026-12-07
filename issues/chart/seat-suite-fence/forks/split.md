# Leaf split, owners and holds

## Question

How the chart's work splits into leaves and completion owners, and what each waits on.

### Carries

- Signpost 6a (no two open leaves edit one file). Consolidation P2 item 2 (held until land-leg-deadline and suite-waits land; lean-proofs if plan-issue is edited).

## Findings

- #191 and #193 share src/run-check.ts and src/verify.ts: one leaf (A,B,C,D).
- The guard shares no file with the producer and consumes its output: its own leaf, blocked by the producer (suite-guard.md).
- #192 shares no file with the code leaves (A,B,C,D).
- land-leg-deadline (implement) owns src/run-check.ts, src/verify.ts, src/land.ts, src/config.ts, src/AREA.md, docs/reference/checks.md, config.md, tests/green-merge, run-units, verify, config, helpers, tests/AREA.md. suite-waits (implement) owns src/AREA.md, src/shell.ts. lean-proof-rules (plan.synthesis) owns skills/plan-issue/SKILL.md and skills/chart-issues/assets/shapes.md (B, C).
- Code points move when land-leg-deadline lands: the door re-reads them before writing leaves (B).

## Taken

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
