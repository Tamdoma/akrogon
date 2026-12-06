chart akrogon-speed - operator wait 52.7 min, operator turns 1; A=110062, B=143098, D=33154, C=unmeasured output

window 2026-12-06T08:35:05.000Z to 2026-12-06T09:31:00.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/9a605da1-8d65-4859-92a8-cd3775ce1134.jsonl):
  models claude-opus-5-5
  effort high
  turns 1
  calls 104
  average context per call 253794
  working minutes 52.7
  first turn in window 2026-12-06T08:33:30.882Z 52.7 min
  input_tokens 209
  output_tokens 110062
  cache_read_input_tokens 26161424
  cache_creation_input_tokens 232900

seat B (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/f178ea42-9dbc-488a-9618-bd462edc8eb1.jsonl):
  models claude-fable-5-2
  effort high
  turns 5
  calls 101
  average context per call 215415
  working minutes 25.9
  first turn in window 2026-12-06T08:36:36.030Z 16.6 min
  input_tokens 199
  output_tokens 143098
  cache_read_input_tokens 21265618
  cache_creation_input_tokens 491108

seat D (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-06T08-36-39-214Z_85c1916d-afd8-4765-ba15-83b0f85537e9.jsonl):
  models gpt-6.2-astra
  effort high
  turns 5
  calls 98
  average context per call 112254
  working minutes 21.5
  first turn in window 2026-12-06T08:36:40.167Z 12.4 min
  input_tokens 170715
  output_tokens 33154
  cache_read_input_tokens 10830208
  cache_creation_input_tokens 0
  reasoning_output_tokens 7577

seat C: usage unmeasured (unknown harness agy)

operator turns
  2026-12-06T08:33:30.882Z 52.7 min, output A=110062 B=143098 D=33154
  total operator wait 52.7 min
