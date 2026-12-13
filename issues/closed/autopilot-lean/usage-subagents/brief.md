# Brief: usage-subagents

## What

scripts/chart-usage.ts counts each Claude seat's subagent calls and tokens and shows them in every usage table, including the summary line printed at the handoff review, so a saving cannot hide work moved to a subagent.

## Why

The usage table prints "subagent usage is not counted"; Claude subagent transcripts live in `<session folder>/subagents/agent-*.jsonl` and none is read (forks/split.md Charting proofs). The comparison after land counts subagents (forks/bench.md Taken, 5a).

## Done-criteria

1. For each Claude seat, USAGE.md shows one subagent line beside the seat's own figures with calls (deduplicated by message id), input, cache read, cache write and output from the subagent files of the seat's sessions inside the chart's spans, counting their records although each carries `isSidechain: true`, and zero when there are none; the summary line (stdout and USAGE.md line 1) adds the subagent output to each seat's figure and names it; the line "subagent usage is not counted" goes. Proof: the leaf's own tests with fixture transcripts holding a subagent folder; a deliberate break that drops the folder from the read fails.
2. For a codex or pi seat the subagent line says `subagents unmeasured (<harness>)`, and the outcome word stays as today. Proof: the leaf's own tests.
