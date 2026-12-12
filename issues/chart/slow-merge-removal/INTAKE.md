# Intake: slow-merge-removal

## Scope

Remove the slow merge notice completely from akrogon: the whole merge-slow-alarm feature (Tamdoma/akrogon#123, chart issues/chart/merge-slow-alarm). Destination repo akrogon.

## Provenance

- Operator: door t57w, 2026-12-12T19:25:36Z

## Source: operator door t57w 2026-12-12T19:25:36Z

Operator, verbatim: "remove that slow merge notice completely."

The notice it named, from `akrogon status` at 2026-12-12: "Slow merge: akrogon first seen at keyring-launch-rule 587c666c-6fe7-49fb-975f-4f87a9ef577e, last 14m vs normal 1m".

Door question and the operator's answer "1a 2a 3a 4a | you rune prune-issues and learn-issues yourself. | you do everything you can without asking me.", to:
- Q1a: remove the whole feature: the stamp on the verify receipt, verify's printed line, the herdr notification, the `Slow merge:` status line and the `slow` field in `akrogon status --json`, with its tests and docs.
- Q2a: a short chart on Full autopilot, then `akrogon next`.

## Agent findings

- The feature lives mostly in `src/verify.ts` (`slowChecked`, `slowEligible`, `decideSlow`, notices `merge-slow` and `merge-slow-accepted`) and `src/status.ts` (status line, JSON `slow`), with `tests/slow-merge.test.ts`; `src/timing-report.ts`, `src/seat.ts` and `src/AREA.md` mention it.
