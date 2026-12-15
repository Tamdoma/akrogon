chart leftover-core - operator wait 9.7 min, operator turns 1; A=21264 (subagents 0), B=11063 (subagents unmeasured) output

window 2026-12-15T11:27:10.000Z to 2026-12-15T11:37:12.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/bcb09ff0-9ebd-455c-92fa-03c2e2e4e6a6.jsonl):
  models claude-opus-5-5
  effort medium
  turns 1
  calls 10
  average context per call 270039
  working minutes 9.7
  first turn in window 2026-12-15T11:25:46.092Z 9.7 min
  input_tokens 18
  output_tokens 21264
  cache_read_input_tokens 2651563
  cache_creation_input_tokens 48806
  subagents calls 0, input_tokens 0, output_tokens 0, cache_read_input_tokens 0, cache_creation_input_tokens 0

seat B (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-15T09-33-32-245Z_b004dc40-618d-4e75-b74c-aa946c84ecf3.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-15T11-27-20-234Z_b767d6c8-3e7a-4bef-9167-f2b33df70612.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-15T11-35-06-609Z_bcf02d1b-b3af-43c2-9e6c-6d5084b67cbe.jsonl):
  models gpt-6.3-astra
  effort high
  turns 4
  calls 51
  average context per call 44884
  working minutes 6.8
  input_tokens 114651
  output_tokens 11063
  cache_read_input_tokens 2174437
  cache_creation_input_tokens 0
  reasoning_output_tokens 1036
  subagents unmeasured (pi)

operator turns
  2026-12-15T11:25:46.092Z 9.7 min, output A=21264 B=11063
  total operator wait 9.7 min
