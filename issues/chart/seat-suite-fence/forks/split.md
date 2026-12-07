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
