chart collect-wake - operator wait 43.2 min, operator turns 1; A=45776 (subagents 0), B=25228 (subagents unmeasured), C=183030 (subagents 35500), D=unmeasured output

window 2026-12-14T20:07:06.000Z to 2026-12-14T20:50:28.415Z (open)

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/89e2006a-34cc-4e9c-9f6c-0d12a3fa6c4e.jsonl):
  models claude-opus-5-5
  effort medium
  turns 1
  calls 37
  average context per call 278095
  working minutes 43.2
  first turn in window 2026-12-14T20:05:18.743Z 43.2 min
  input_tokens 74
  output_tokens 45776
  cache_read_input_tokens 10173359
  cache_creation_input_tokens 116084
  subagents calls 0, input_tokens 0, output_tokens 0, cache_read_input_tokens 0, cache_creation_input_tokens 0

seat B (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-14T19-49-47-890Z_7158cd57-19fb-40ac-b389-8ddcce3c5683.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-14T20-07-31-252Z_4452380b-a88c-416c-8ba1-e53ab2c0384e.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-14T20-34-42-921Z_c4eb29b6-3f6e-44ec-9cd4-40dfc7ec7788.jsonl):
  models gpt-6.3-astra
  effort high
  turns 4
  calls 80
  average context per call 91340
  working minutes 12.4
  input_tokens 213460
  output_tokens 25228
  cache_read_input_tokens 7093764
  cache_creation_input_tokens 0
  reasoning_output_tokens 2936
  subagents unmeasured (pi)

seat C (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/4d23fd37-1230-4c65-a48d-5da9d387f7ba.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/9e139ec0-b344-4962-8701-d5c6fb811620.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/6757792b-5158-4213-a325-0ec53156fe02.jsonl):
  models claude-fable-5-2
  effort high
  turns 4
  calls 87
  average context per call 185438
  working minutes 29.0
  input_tokens 173
  output_tokens 147530
  cache_read_input_tokens 15706141
  cache_creation_input_tokens 426821
  subagents calls 27, input_tokens 54, output_tokens 35500, cache_read_input_tokens 926622, cache_creation_input_tokens 169811
  session /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/9e139ec0-b344-4962-8701-d5c6fb811620.jsonl totalCostUSD 15.786286799999994 (whole-session figure; can include other charts)

seat D: usage unmeasured (unknown harness agy)
seat D: usage unmeasured (unknown harness agy)
seat D: usage unmeasured (unknown harness agy)

operator turns
  2026-12-14T20:05:18.743Z 43.2 min, output A=45776 B=25228 C=147530
  total operator wait 43.2 min
