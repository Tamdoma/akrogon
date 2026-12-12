chart slow-merge-removal - operator wait 10.0 min, operator turns 1; A=51499, B=9953, C=33076 output

window 2026-12-12T19:25:36.000Z to 2026-12-12T19:35:42.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/a476483e-119b-4ec6-b760-a72c405f9a65.jsonl):
  models claude-opus-5-5
  effort high
  turns 1
  calls 63
  average context per call 269806
  working minutes 10.0
  first turn in window 2026-12-12T19:25:10.149Z 10.0 min
  input_tokens 132
  output_tokens 51499
  cache_read_input_tokens 16859506
  cache_creation_input_tokens 138149

seat B (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-12T19-25-49-972Z_57a676b3-c9df-46a4-9856-4a545e19c0b6.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-12T19-32-14-113Z_51ae0045-d979-4f3f-9607-271dbe80f49a.jsonl):
  models gpt-6.3-astra
  effort high
  turns 4
  calls 42
  average context per call 43364
  working minutes 6.0
  first turn in window 2026-12-12T19:25:51.137Z 2.9 min
  input_tokens 125535
  output_tokens 9953
  cache_read_input_tokens 1695744
  cache_creation_input_tokens 0
  reasoning_output_tokens 601

seat C (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/da0ba0cc-77d6-433b-af98-a0720dfd1371.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/fdbeffde-0b8e-4da2-afee-e5693c17cd75.jsonl):
  models claude-fable-5-2
  effort medium
  turns 4
  calls 36
  average context per call 98675
  working minutes 6.8
  first turn in window 2026-12-12T19:25:51.797Z 2.8 min
  input_tokens 73
  output_tokens 33076
  cache_read_input_tokens 3360702
  cache_creation_input_tokens 191514
  session /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/da0ba0cc-77d6-433b-af98-a0720dfd1371.jsonl totalCostUSD 2.7587664999999992 (whole-session figure; can include other charts)

operator turns
  2026-12-12T19:25:10.149Z 10.0 min, output A=51499 B=9953 C=33076
  total operator wait 10.0 min
