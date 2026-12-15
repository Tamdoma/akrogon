chart fix-rounds-key - operator wait 2.3 min, operator turns 1; A=9107 (subagents 0), B=1786 (subagents unmeasured) output
chart area-stale-ref - operator wait 13.2 min, operator turns 3; A=31971, B=31063, D=3247, C=unmeasured output
chart autopilot-lean - operator wait 102.3 min, operator turns 18; A=224540, B=303225, C=46583, D=unmeasured output
chart blind-merge - operator wait 72.4 min, operator turns 20; A=223020, B=50841, C=199673, D=179962 output
 the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/bcb09ff0-9ebd-455c-92fa-03c2e2e4e6a6.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/14e368e4-f48a-4f8a-a74f-f133d3e1a3dc.jsonl):
  models claude-opus-5-5
  effort medium
  turns 1
  calls 6
  average context per call 138753
  working minutes 2.3
  input_tokens 11
  output_tokens 9107
  cache_read_input_tokens 746529
  cache_creation_input_tokens 85978
  subagents calls 0, input_tokens 0, output_tokens 0, cache_read_input_tokens 0, cache_creation_input_tokens 0

seat B (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-15T11-35-06-609Z_bcf02d1b-b3af-43c2-9e6c-6d5084b67cbe.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-15T11-38-46-127Z_141a8b0a-4e94-461c-94aa-6a213c8cf8aa.jsonl):
  models gpt-6.3-astra
  effort high
  turns 1
  calls 10
  average context per call 24769
  working minutes 1.1
  input_tokens 34852
  output_tokens 1786
  cache_read_input_tokens 212836
  cache_creation_input_tokens 0
  reasoning_output_tokens 108
  subagents unmeasured (pi)

operator turns
  2026-12-15T11:37:23.240Z 2.3 min, output A=9107 B=1786
  total operator wait 2.3 min
