# Brief: empty-span-accept

## What

In `skills/chart-issues/scripts/chart-usage.ts` `windowsOf`, accept a seats.yaml span whose `to` equals its `from` as an empty window that counts nothing, and keep refusing a closed span whose `to` is before its `from`, with the message `to must be at or after from` naming `spans.<i>.to`. Update `tests/chart-usage.test.ts` so it pins both behaviors. No other file changes.

## Why

The door writes second-precision times, so a span opened and closed in one second has `from == to`. Spans are half-open `[from, to)`, so that span is valid and empty, but `windowsOf` refuses it with `to must be after from` and the usage table cannot be produced until someone edits the record (Tamdoma/akrogon#167; the reporter stretched `to` by 60 s, which made the record false).

## Done-criteria

1. `bun skills/chart-issues/scripts/chart-usage.ts <chart> <until>` on a seats.yaml whose spans hold one span with `from == to` exits 0 and writes USAGE.md with that span counting no calls, tokens or minutes: alone (calls 0, working minutes 0.0) and as a trailing span after a real span (totals equal to the real span alone). The span's instant equals the timestamp of a counted call's final transcript record, and that call is not counted. (B,C,D)
2. The same command on a closed span whose `to` is before its `from` (D) exits non-zero, writes no USAGE.md, and its stderr names `spans.<i>.to` and says `to must be at or after from`.
