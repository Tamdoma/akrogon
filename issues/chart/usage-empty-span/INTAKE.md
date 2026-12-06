# Intake: usage-empty-span

## Scope

chart-usage.ts accepts a seats.yaml span with equal bounds as empty and still refuses a reversed one (#167). Consolidated in issues/chart/lean-proofs/forks/consolidation.md.

## Provenance

- GitHub: Tamdoma/akrogon#167
- Operator: 2026-12-06 door t57w switch-on, verbatim in issues/chart/lean-proofs/INTAKE.md

## Source: Tamdoma/akrogon#167

# chart-usage.ts refuses a seats.yaml span whose end equals its start

Source: Tamdoma/akrogon#167
URL: https://github.com/Tamdoma/akrogon/issues/167

Origin repo: Tamdoma/tamdoma-framework

Unverified intake.

## Observation

`bun skills/chart-issues/scripts/chart-usage.ts <chart>` stopped with `spans.<i>.to: to must be after from` on a chart-issues door record. The last span in the framework chart `issues/chart/ownerless-reports/seats.yaml` opened at `2026-12-01T14:37:26Z`, when the door re-entered the chart to write its closing lines, and closed in the same second. The record was valid door state, but the usage table refused it.

## Location

akrogon `skills/chart-issues/scripts/chart-usage.ts:499` (`windowsOf`), release 0ca5d16934, reached through the chart-issues door usage step.

## Reproduction

Give a `seats.yaml` span the same `from` and `to` (a chart re-entered and closed within one second), then run `chart-usage.ts` on that chart. Seen once, 2026-12-01.

## Expected behavior

Not provided.

## Urgency

Low. The usage table can't be produced until the record is changed. Workaround used: `to` was set to `from` + 60 s (`14:38:26Z`), so the record now shows a span about 60 s longer than the real one.

## Suspected cause

Supported hypothesis: line 499 refuses with `Date.parse(s.to) <= from`, so an equal `to` and `from` is an error. The door writes second-precision timestamps, so a span opened and closed within one second has equal values. Line 506 (`if (from < endMs) wins.push(...)`) already skips an empty window, so a zero-length span adds nothing to the totals. The refusal at 499 is what stops the run.
Whose view: both.
Files read: `~/.akrogon/releases/0ca5d16934a828c8b7e261e742166e298192439c/skills/chart-issues/scripts/chart-usage.ts:493-509` (installed copy, same line in the akrogon checkout at 0ca5d169), `skills/chart-issues/assets/shapes.md:272` (spans are half-open `[from, to)` windows, `to` optional only on the last).
Not inspected: whether shapes.md means to forbid empty spans. Not inspected: whether other readers of `spans` assume `to > from`.
Related reports: none found. Searched Tamdoma/akrogon, all states, "chart-usage span" limit 10, and author @me since 2026-11-29 limit 30.
