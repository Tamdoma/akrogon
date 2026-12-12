chart deferred-triggers - operator wait 23.6 min, operator turns 1; A=88888, B=18197, C=51305 output

window 2026-12-12T16:52:19.000Z to 2026-12-12T17:16:09.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/a476483e-119b-4ec6-b760-a72c405f9a65.jsonl):
  models claude-opus-5-5
  effort high
  turns 1
  calls 83
  average context per call 200777
  working minutes 23.6
  first turn in window 2026-12-12T16:51:55.346Z 23.6 min
  input_tokens 169
  output_tokens 88888
  cache_read_input_tokens 16483489
  cache_creation_input_tokens 180819

seat B (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-12T16-53-36-874Z_ebf0ddc9-37a5-4c25-bc39-7d3e5d0ebbe8.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-12T17-11-20-553Z_c2b77486-311f-435d-a6af-0d4f344e57f5.jsonl):
  models gpt-6.3-astra
  effort high
  turns 6
  calls 68
  average context per call 65429
  working minutes 12.6
  first turn in window 2026-12-12T16:53:37.535Z 4.8 min
  input_tokens 141214
  output_tokens 18197
  cache_read_input_tokens 4307968
  cache_creation_input_tokens 0
  reasoning_output_tokens 1509

seat C (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/32371285-38d1-4cc3-b0df-b23e6a45e7b5.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/00128890-60c2-42b7-8e6c-c39939ba95ca.jsonl):
  models claude-fable-5-2
  effort medium
  turns 6
  calls 41
  average context per call 117313
  working minutes 10.5
  first turn in window 2026-12-12T16:53:38.116Z 4.0 min
  input_tokens 83
  output_tokens 51305
  cache_read_input_tokens 4576452
  cache_creation_input_tokens 233315
  session /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/32371285-38d1-4cc3-b0df-b23e6a45e7b5.jsonl totalCostUSD 4.4185368 (whole-session figure; can include other charts)

operator turns
  2026-12-12T16:51:55.346Z 23.6 min, output A=88888 B=18197 C=51305
  total operator wait 23.6 min
