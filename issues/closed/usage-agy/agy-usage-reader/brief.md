# Brief: agy-usage-reader

## What

In `skills/chart-issues/scripts/chart-usage.ts`, measure a seat whose `recipe.harness` is `agy`. Its recorded `session` is `<root>/conversations/<id>.db`; the reader opens `<root>/brain/<id>/.system_generated/logs/transcript.jsonl`, derived from that path. It counts every record carrying all three of `input_tokens`, `cache_read_tokens` and `output_tokens` once, inside the chart's spans by `created_at`, and builds turns from USER_INPUT records in file order. One harness-to-reader map replaces `locate`'s harness list and the dispatch ternary. `docs/guide/08-hand-off.md`'s usage-summary sentence names agy beside codex and pi as a harness whose subagents show as unmeasured.

## Why

Today `locate` accepts only `claude`, `codex` and `pi`, so every agy seat writes `usage unmeasured (unknown harness agy)` into USAGE.md, its tokens are missing and the chart prints `outcome partial` (Tamdoma/akrogon#212). The dispatch also sends any harness other than claude and codex to the pi reader, so the harness list and the dispatch must be kept in step by hand.

## Done-criteria

1. On a copy of issues/chart/autopilot-lean/seats.yaml in a temporary chart folder, `chart-usage.ts <copy> 2026-12-12T20:45:34Z` writes seat D's rows to USAGE.md from its two agy sessions: calls 135, `input_tokens` 1305141, `cache_read_input_tokens` 34993344, `output_tokens` 367035, turns 13, working minutes 50.5, models `gemini-4-neon-xhigh`, subagents unmeasured; it prints a summary line giving D a number, not `unmeasured`, and prints `outcome done`. With `<until>` 2026-12-12T20:29:19Z (the second session's first record sits exactly at the exclusive end) seat D's rows show calls 111, `input_tokens` 903544, `cache_read_input_tokens` 29521083, `output_tokens` 280915, turns 12. On the base the first run writes `seat D: usage unmeasured (unknown harness agy)` into USAGE.md and prints `outcome partial` (red before, quoted from the recorded run).
2. An agy seat whose transcript has a record carrying only some of the three token fields (inside or outside the spans), a record without a parseable `created_at`, a recorded `session` not shaped `<root>/conversations/<id>.db`, or a missing `transcript.jsonl` gets a `usage unmeasured` line in USAGE.md naming the field or the path, the other seats still measure, and the run prints `outcome partial`. A record carrying none of the token fields (an old CHECKPOINT) is skipped without an error.
3. For a chart with no agy seat, USAGE.md and stdout are byte-identical between the base and the leaf head for the same inputs and `<until>`.
