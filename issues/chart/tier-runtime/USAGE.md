chart tier-runtime - operator wait 61.2 min, operator turns 8; A=95352 (subagents 0), B=22775 (subagents unmeasured), C=158536 (subagents 0), D=unmeasured output

window 2026-12-14T19:49:33.000Z to 2026-12-14T20:07:06.000Z, 2026-12-14T20:51:34.000Z to 2026-12-14T21:36:06.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/89e2006a-34cc-4e9c-9f6c-0d12a3fa6c4e.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/4301df3f-93b5-4586-b324-a687d30a2137.jsonl):
  models claude-opus-5-5
  effort medium
  turns 7
  calls 87
  average context per call 178049
  working minutes 61.2
  first turn in window 2026-12-14T19:47:30.829Z 13.8 min
  input_tokens 177
  output_tokens 95352
  cache_read_input_tokens 15216500
  cache_creation_input_tokens 273578
  subagents calls 0, input_tokens 0, output_tokens 0, cache_read_input_tokens 0, cache_creation_input_tokens 0

seat B (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-14T19-49-47-890Z_7158cd57-19fb-40ac-b389-8ddcce3c5683.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-14T20-57-58-562Z_75a5a0ca-3741-4610-b3a0-0cdb1ab3bcc4.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-14T21-14-03-468Z_031624c6-adee-4a3a-9f41-fddf1daabffd.jsonl):
  models gpt-6.3-astra
  effort high
  turns 3
  calls 73
  average context per call 58413
  working minutes 11.2
  first turn in window 2026-12-14T19:49:49.044Z 5.7 min
  input_tokens 256219
  output_tokens 22775
  cache_read_input_tokens 4007931
  cache_creation_input_tokens 0
  reasoning_output_tokens 2328
  subagents unmeasured (pi)

seat C (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/4d23fd37-1230-4c65-a48d-5da9d387f7ba.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/92f33f5d-73f3-422c-83cf-fd78a0c81a59.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/dec18f30-eba3-4ff1-9ac8-35e2b9f6bac3.jsonl):
  models claude-fable-5-2
  effort high
  turns 3
  calls 106
  average context per call 132314
  working minutes 26.8
  first turn in window 2026-12-14T19:49:47.936Z 7.4 min
  input_tokens 203
  output_tokens 158536
  cache_read_input_tokens 13464015
  cache_creation_input_tokens 561013
  subagents calls 0, input_tokens 0, output_tokens 0, cache_read_input_tokens 0, cache_creation_input_tokens 0
  session /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/4d23fd37-1230-4c65-a48d-5da9d387f7ba.jsonl totalCostUSD 5.385028299999999 (whole-session figure; can include other charts)
  session /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/92f33f5d-73f3-422c-83cf-fd78a0c81a59.jsonl totalCostUSD 6.657856000000002 (whole-session figure; can include other charts)

seat D: usage unmeasured (unknown harness agy)
seat D: usage unmeasured (unknown harness agy)
seat D: usage unmeasured (unknown harness agy)

operator turns
  2026-12-14T19:47:30.829Z 13.8 min, output A=9412 B=12617 C=43140
  2026-12-14T20:03:29.932Z incomplete (reply not finished before the next operator message or the window end), output A=0 B=0 C=0
  2026-12-14T20:03:29.947Z 0.6 min, output A=3700 B=0 C=0
  2026-12-14T20:04:07.635Z 0.1 min, output A=760 B=0 C=0
  2026-12-14T20:04:17.857Z 0.4 min, output A=1984 B=0 C=0
  2026-12-14T20:05:12.336Z 0.0 min, output A=246 B=0 C=0
  2026-12-14T20:05:18.743Z 1.8 min, output A=10382 B=0 C=0
  2026-12-14T20:51:10.067Z 44.5 min, output A=70042 B=10158 C=115396
  total operator wait 61.2 min
