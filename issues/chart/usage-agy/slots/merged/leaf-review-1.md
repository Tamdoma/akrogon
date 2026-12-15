# Leaf review 1: usage-agy / agy-usage-reader

Batch leaf-review-1, 2026-12-14, returns f3, k5, y3 (key slots/keys/leaf-review-1.b64). Consultants restarted fresh as t6cf, t6cg, t6ch; none dropped. Outcomes checked against chart-usage.ts at origin/main 31464a4c.

- Same-second agy turns dropped by the shared print's zero-length filters and by turnEnd at a span's opening second [f3 F1, k5 F2, y3 F2]: fixed. Design now states the limit (a turn ending in its opening second is not counted, adds zero minutes) and excludes the shared filters and turnEnd; changing them reaches claude, codex and pi output for a count that gates nothing, and every door to date is claude.
- spanOutput `(a, b]` misattributes a turn's first reply that shares its USER_INPUT's second [f3 F2, k5 F1]: fixed. agy's spanOutput counts `a <= created_at < b`, a binding line added at review.
- Recorded command keeps stdout only, while seat rows and the unknown-harness line are in USAGE.md [f3 F3, k5 F3, y3 F1]: fixed. Brief says "writes to USAGE.md" for rows, "prints" for summary and outcome; the run-check command is `sh -c '... && cat <chart>/USAGE.md'` with the chart alone under an empty parent.
- Criterion 3 proven only by selected-field tests [k5 F4]: fixed. Criterion 3 is byte-identical USAGE.md and stdout for a chart with no agy seat, proven by base and head runs on autopilot-lean's seats.yaml without seat D.
- Proof covers only the whole-transcript total, so a span-blind reader passes [k5 F5]: fixed. Criterion 1 adds the `<until>` 2026-12-12T20:29:19Z run: calls 111, 903544 / 29521083 / 280915, turns 12 (A's charting sum: c6fd6963 alone, every record before 20:20:09Z).
- "Every record with created_at" reads two ways; token-check scope unstated; models scope unstated [f3 F4, f3 F6.2, y3 F3]: fixed. Every record must carry a parseable created_at; the field checks run over the whole file before window filtering; models come from in-window token records. Criterion 2 names a bad created_at and a partial record inside or outside the spans.
- "Capped at untilMs" reads two ways [f3 F5, y3 F7]: fixed. The reply end is the last record before the next USER_INPUT with created_at <= untilMs, none when there is none; nothing is clamped.
- agy path derivation home and a non-matching session path [f3 F6.1, y3 F4]: fixed. The map value carries `file(session)`; a session not shaped `<root>/conversations/<id>.db` with a non-empty id is a read error naming the recorded path; criterion 2 covers it.
- splitOpen for agy undecided and unproven [y3 F5, f3 F1 part]: fixed. splitOpen is false for agy, as for codex.
- Criterion 2 input files have no owner; existing tests use committed fixtures [f3 F7, y3 F6]: fixed. The agy case writes its transcript inline in the test's temp folder; tests/fixtures/ is excluded.
- h7 U2 standing dissent missing from the design [f3 F8]: fixed. Added under `## Held disagreements`, decided by A with the charting scan as ground.
- docs/guide/08-hand-off.md lists codex and pi as subagent-unmeasured harnesses [y3 F8]: fixed. That one sentence is owned and named in What.
