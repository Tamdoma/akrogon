# How chart-usage reads an agy seat

## Question

Decision record under Full autopilot. Notes batch: the shared map (issues/chart/collect-wake/slots/merged/map.md `## usage-agy`, returns h0, l6, x2, z8) and its rebuttal (map-rebuttal, h7, q4, v5), both taken blind before this fork was written. They answered these questions, so no second notes batch was run (recorded under Autopilot friction).

### Q1 · Which agy records count, and how strictly are they parsed?

Research: better-than-training · skills/chart-issues/scripts/chart-usage.ts:115-124 and :607-612 at origin/main 31464a4c (read 2026-12-14); A's scan of all 598 `~/.gemini/antigravity-cli/brain/*/.system_generated/logs/transcript.jsonl` files on this host, 2026-12-14 (`## Charting proofs`); e0 and q4 scans (map-rebuttal) · token fields appear only on PLANNER_RESPONSE (18,981) and CHECKPOINT (65); no record carries some but not all of `input_tokens`, `cache_read_tokens`, `output_tokens`; 36 old CHECKPOINTs (all at or before 2026-11-03) carry none; token-bearing statuses are DONE, CANCELED (6) and ERROR (2), never RUNNING; CHECKPOINT is its own generation (its cache read equals the previous response's input plus cache read, and the next response reads 0 from cache, q4 R6); the jsonl holds no response id, and `step_index` never goes backwards in file order · it removed h7's "provisional counters" concern (no running record carries tokens) and replaced a type list with a field rule.
- Q1a: count every record that carries the three token fields once, whatever its type or status; a record carrying only some of them is a read error naming the field; a record carrying none is skipped. `cache_read_tokens` sums under the shared key `cache_read_input_tokens`; context per call is input plus cache read. `model` is optional (absent on CHECKPOINT), as in piSession. Timestamps come from `created_at`, read through `tsOf`, which today ignores its field argument and is fixed to read it. Reason: one rule covers both token types and old files without a type list. Cost: none beyond the reader.
- Q1b: count PLANNER_RESPONSE and CHECKPOINT by type, DONE only. Reason: narrower. Cost: drops 8 terminal records whose tokens were spent, and a type list to keep in step with agy.

### Q2 · Does an agy seat report turns and working minutes?

Research: better-than-training · chart-usage.ts:685-712 (every measured seat prints `turns` and `working minutes` from `SessionResult.turns`), :619-640 (operator turns read from seat A) · `created_at` is a whole-second start time, so 208 of 1,840 turns end in the same second they start (z8, e0); ordering by record position needs no time comparison (q4 R5, v5 3) · it withdrew the map's first leaning U1a.
- Q2a: a turn opens at each USER_INPUT and ends at the `created_at` of the last record before the next USER_INPUT, in file order (step_index order); operator turns use the same rule; the reply end is the start time of that last record, a stated limit. Reason: true turn counts and minutes from a few lines inside the reader. Cost: the final call's own duration is not seen.
- Q2b: no per-turn timing (U1a). Reason: #212 asks for tokens. Cost: the shared print shows `turns 0` and `working minutes 0.0` beside real tokens, a false measured zero; avoiding it needs a nullable field and a print branch, more code than Q2a.

### Q3 · How does chart-usage pick the reader for a harness?

Research: better-than-training · chart-usage.ts:121-124 (`locate` keeps its own harness list) and :607-612 (a ternary sends every non-claude, non-codex harness to piSession) · adding agy means touching both places; a harness in the list but not the ternary would be read as pi · it named the duplicate list as the fragile part.
- Q3a: one harness-to-reader map that both the known-harness check and the dispatch read; agy is one entry. Reason: removes the list-and-dispatch mismatch and the pi fall-through by construction (signpost 3a). Cost: a small reshape of two existing spots, about the same line count.
- Q3b: add agy to the list and one more ternary arm. Reason: smallest diff. Cost: keeps two lists that must agree.

### Carries

- Signposts (forks/signposts.md copy): 1a, 3a, 4a, 5a, 7a.
- Operator (switch-on, every handed chart): "Think about it from the system's perspective. Do not overcomplicate the system. Do not increase the amount of code if not needed, only if it's needed. I always prefer less, more elegant code than more bloat stacked on top of it."

## Findings

Merged notes and rebuttal outcomes: issues/chart/collect-wake/slots/merged/map.md (`## usage-agy`, `## Rebuttal: map-rebuttal`). Carried from the rebuttal: U1b turn ordering (q4 R5, v5 3, h7 U1), `tsOf` fix, shared cache-read key, optional model, tokenless old CHECKPOINTs skipped (v5 3), each token-bearing record counted once with no id (q4 R6), and a proof against an independent sum over the same spans (q4 R7). Subagents stay `null` (unmeasured), as for codex and pi (h0 x2 z8).

h7 U2 (keep non-DONE statuses as unknown): answered by the charting scan below. No token-bearing record is RUNNING; CANCELED and ERROR are final states, so their counters are what was spent. Not carried; standing dissent recorded (collect-wake map-rebuttal, h7).

Location: the seat's recorded `session` is `<root>/conversations/<id>.db`; the reader opens `<root>/brain/<id>/.system_generated/logs/transcript.jsonl`, derived from that path, never from the home directory. A missing transcript file is a seat read error naming the path.

## Charting proofs

- 2026-12-14, A, local read-only, no identity needed beyond the operator's user account. Command: a python scan of every `~/.gemini/antigravity-cli/brain/*/.system_generated/logs/transcript.jsonl` (598 files) counting, per (type, status), records with all three token fields and records with only some, CHECKPOINT records with and without tokens, and `step_index` going backwards in file order. Result: PLANNER_RESPONSE DONE 18,973, CANCELED 6, ERROR 2; CHECKPOINT DONE 65 with tokens, 36 without; 0 partial; 0 backwards steps. Cleanup: none (read only). Limits: agy's format is undocumented and third-party; this observes the files on this host on this date, not future agy versions; it does not read subagent conversations or `transcript_full.jsonl`.
- 2026-12-14, A, same identity. Command: a python sum over the two agy transcripts of issues/chart/autopilot-lean/seats.yaml (c6fd6963-2840-4da2-8588-5015a2b0bcd6, 964c6902-cdbf-4131-b82a-0191194501f7) of records with token fields whose `created_at` falls in that chart's span [2026-12-12T18:29:29Z, 2026-12-12T20:45:34Z), plus USER_INPUT counts. Result: c6fd6963 111 records, 903,544 input, 29,521,083 cache read, 280,915 output, 12 USER_INPUT; 964c6902 24 records, 401,597 input, 5,472,261 cache read, 86,120 output, 1 USER_INPUT; together 135 records, 1,305,141 / 34,993,344 / 367,035, 13 USER_INPUT, every record inside the span; models `gemini-4-neon-xhigh` plus absent on the CHECKPOINT. Turns by the Q2a rule: 12 in c6fd6963 (2,391 s) and 1 in 964c6902 (641 s), none zero-length, together 13 turns and 3,032 s (50.5 min). Cleanup: none. Limits: an independent target for this one chart.

## Taken

A's picks (Full autopilot), 2026-12-14:
1. Q1a. Decided by the charting scan and signpost 7a (depend only on observed behaviour, parse strictly at the boundary). Rejected Q1b: drops spent tokens and adds a type list.
2. Q2a. Decided by evidence (Q2b prints false zeros and costs more code) and the operator's less-code value. Rejected Q2b.
3. Q3a. Decided by signpost 3a (remove the problem class by construction). Rejected Q3b: keeps two lists that must agree.
