chart inline-everywhere - operator wait 40.8 min, operator turns 1; A=83924, B=40208, C=99595, D=64264 output

window 2026-12-12T12:29:56.000Z to 2026-12-12T13:10:52.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/2a8dd559-524f-4483-9435-9e56ddb32a0a.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/09b9d688-cafb-42d3-85e3-6c31d857c6ac.jsonl):
  models claude-opus-5-5
  effort high
  turns 1
  calls 104
  average context per call 213040
  working minutes 40.8
  input_tokens 220
  output_tokens 83924
  cache_read_input_tokens 21947151
  cache_creation_input_tokens 208812

seat B (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-12T10-01-18-768Z_e9139ba6-c519-4a2a-a3ff-f1b5da9c7207.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon-issues-chart-inline-everywhere--/2026-12-12T12-30-39-480Z_c4d2028b-45bb-49db-81d3-c15e77ac55b7.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon-issues-chart-inline-everywhere--/2026-12-12T12-51-19-487Z_67b05065-ecb3-42c6-9498-f42eb7384bc6.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon-issues-chart-inline-everywhere--/2026-12-12T12-56-41-367Z_acde95e1-4137-48f8-a95f-1e00289bb10f.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon-issues-chart-inline-everywhere--/2026-12-12T13-01-54-344Z_2ba9b4da-03f0-4f7d-a2f6-e182b1021f5f.jsonl):
  models gpt-6.3-astra
  effort high
  turns 8
  calls 132
  average context per call 75117
  working minutes 24.2
  input_tokens 403330
  output_tokens 40208
  cache_read_input_tokens 9512064
  cache_creation_input_tokens 0
  reasoning_output_tokens 3158

seat C (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/1517869a-a775-44b7-bee7-cdaf6c9df923.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon-issues-chart-inline-everywhere/85f98a3e-d1a5-4cfe-867b-84c7da258926.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon-issues-chart-inline-everywhere/d46fe10f-b742-4db0-b3fd-b322196a091a.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon-issues-chart-inline-everywhere/90186ca0-004e-45ba-a39e-44c76e03eb9c.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon-issues-chart-inline-everywhere/4ec42ed4-8fb1-4378-8a02-1079bb561b95.jsonl):
  models claude-fable-5-2
  effort medium
  turns 8
  calls 84
  average context per call 117790
  working minutes 21.9
  input_tokens 167
  output_tokens 99595
  cache_read_input_tokens 9461745
  cache_creation_input_tokens 432419
  session /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon-issues-chart-inline-everywhere/85f98a3e-d1a5-4cfe-867b-84c7da258926.jsonl totalCostUSD 6.151749400000002 (whole-session figure; can include other charts)
  session /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon-issues-chart-inline-everywhere/d46fe10f-b742-4db0-b3fd-b322196a091a.jsonl totalCostUSD 1.9401680999999997 (whole-session figure; can include other charts)
  session /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon-issues-chart-inline-everywhere/90186ca0-004e-45ba-a39e-44c76e03eb9c.jsonl totalCostUSD 2.5631636000000007 (whole-session figure; can include other charts)

seat D (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-12T10-01-20-950Z_61444c0b-4393-4532-9eb1-189ccca0a6f9.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon-issues-chart-inline-everywhere--/2026-12-12T12-30-41-448Z_58a0de56-0c64-47ef-a1cb-bba9ff540789.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon-issues-chart-inline-everywhere--/2026-12-12T12-51-21-539Z_89c089d9-4a14-4c57-8341-a5559b45c5a3.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon-issues-chart-inline-everywhere--/2026-12-12T12-56-43-118Z_c05c4b81-af38-4290-a68e-21591999c663.jsonl):
  models muse-wonder-full-1.0
  effort high
  turns 7
  calls 100
  average context per call 80413
  working minutes 15.2
  input_tokens 443918
  output_tokens 64264
  cache_read_input_tokens 7597404
  cache_creation_input_tokens 0
  reasoning_output_tokens 27958

operator turns
  2026-12-12T12:29:23.297Z 40.8 min, output A=83924 B=40208 C=99595 D=64264
  total operator wait 40.8 min
