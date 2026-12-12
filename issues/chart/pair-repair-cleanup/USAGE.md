chart pair-repair-cleanup - operator wait 12.9 min, operator turns 1; A=46351, B=8314, C=38482 output

window 2026-12-12T16:38:13.000Z to 2026-12-12T16:51:15.221Z (open)

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/a36d69da-aafb-4a49-b6de-5a9fe075cebf.jsonl):
  models claude-opus-5-5
  effort high
  turns 1
  calls 52
  average context per call 174460
  working minutes 12.9
  first turn in window 2026-12-12T16:37:43.769Z 12.9 min
  input_tokens 105
  output_tokens 46351
  cache_read_input_tokens 8963786
  cache_creation_input_tokens 108035

seat B (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-12T16-38-55-532Z_5ffcc731-cb8a-412b-aefd-a4d46168f2c6.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-12T16-47-14-960Z_9af39c60-a456-40d5-82ba-d9f721dcb9b7.jsonl):
  models gpt-6.3-astra
  effort high
  turns 3
  calls 34
  average context per call 40389
  working minutes 5.7
  first turn in window 2026-12-12T16:38:56.151Z 3.5 min
  input_tokens 103857
  output_tokens 8314
  cache_read_input_tokens 1269376
  cache_creation_input_tokens 0
  reasoning_output_tokens 346

seat C (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/babd0116-e7df-4e4c-a027-f62d20d111dd.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/1a7c894f-7b8c-4a91-a0b5-79f8192cb784.jsonl):
  models claude-fable-5-2
  effort medium
  turns 3
  calls 22
  average context per call 108350
  working minutes 7.3
  first turn in window 2026-12-12T16:38:56.769Z 3.6 min
  input_tokens 44
  output_tokens 38482
  cache_read_input_tokens 2159260
  cache_creation_input_tokens 224396
  session /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/babd0116-e7df-4e4c-a027-f62d20d111dd.jsonl totalCostUSD 3.0671405999999997 (whole-session figure; can include other charts)

operator turns
  2026-12-12T16:37:43.769Z 12.9 min, output A=46351 B=8314 C=38482
  total operator wait 12.9 min
