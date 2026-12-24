chart chart-catchup - operator wait 27.9 min, operator turns 3; A=88587 (subagents 0), B=93266 (subagents 6832), C=25568 (subagents unmeasured) output

window 2026-12-17T15:27:29.000Z to 2026-12-17T16:07:19.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/ea5bea25-1d52-4f2c-b154-2973115db007.jsonl):
  models claude-opus-5-5
  effort high
  turns 3
  calls 42
  average context per call 243968
  working minutes 27.9
  first turn in window 2026-12-17T15:27:23.005Z 8.3 min
  input_tokens 85
  output_tokens 88587
  cache_read_input_tokens 9908428
  cache_creation_input_tokens 338153
  subagents calls 0, input_tokens 0, output_tokens 0, cache_read_input_tokens 0, cache_creation_input_tokens 0

seat B (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/0c0e584a-cb10-4052-a944-c3c30a922237.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/91b9b1fa-e725-48c9-b0df-0caef63534d8.jsonl):
  models claude-fable-5-2
  effort high
  turns 4
  calls 37
  average context per call 221387
  working minutes 14.0
  first turn in window 2026-12-17T15:28:34.318Z 5.0 min
  input_tokens 70
  output_tokens 86434
  cache_read_input_tokens 7600513
  cache_creation_input_tokens 590735
  subagents calls 5, input_tokens 10, output_tokens 6832, cache_read_input_tokens 93723, cache_creation_input_tokens 122139
  session /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/0c0e584a-cb10-4052-a944-c3c30a922237.jsonl totalCostUSD 11.259102799999999 (whole-session figure; can include other charts)

seat C (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-17T15-28-33-969Z_da7803ba-0d32-4ab7-9cce-96ef7264f9ca.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-17T16-01-09-390Z_6ba2d3cf-8657-4084-ba6c-fbed16cbd983.jsonl):
  models gpt-6.3-astra
  effort high
  turns 4
  calls 65
  average context per call 71906
  working minutes 14.4
  first turn in window 2026-12-17T15:28:36.086Z 5.4 min
  input_tokens 179190
  output_tokens 25568
  cache_read_input_tokens 4494680
  cache_creation_input_tokens 0
  reasoning_output_tokens 1276
  subagents unmeasured (pi)

operator turns
  2026-12-17T15:27:23.005Z 8.3 min, output A=26324 B=26767 C=9464
  2026-12-17T15:43:50.332Z 0.3 min, output A=1803 B=0 C=0
  2026-12-17T15:47:54.178Z 19.2 min, output A=60460 B=59667 C=16104
  total operator wait 27.9 min
