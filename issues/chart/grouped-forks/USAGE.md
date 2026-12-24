chart grouped-forks - operator wait 8.6 min, operator turns 4; A=27782 (subagents 0), B=4233 (subagents unmeasured) output

window 2026-12-20T15:56:00.000Z to 2026-12-20T16:06:24.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/3eb92b55-ca8c-4afc-a7f6-1f88e44d5516.jsonl):
  models claude-opus-5-5
  effort high
  turns 3
  calls 25
  average context per call 119940
  working minutes 8.6
  first turn in window 2026-12-20T15:56:39.456Z 7.6 min
  input_tokens 51
  output_tokens 27782
  cache_read_input_tokens 2867927
  cache_creation_input_tokens 130515
  subagents calls 0, input_tokens 0, output_tokens 0, cache_read_input_tokens 0, cache_creation_input_tokens 0

seat B (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-19T19-26-59-897Z_da6ea13f-c1b5-4c0f-bd78-a21b5a7e31b6.jsonl):
  models gpt-6.3-astra
  effort high
  turns 1
  calls 16
  average context per call 59443
  working minutes 4.2
  first turn in window 2026-12-20T15:58:16.815Z 4.2 min
  input_tokens 71066
  output_tokens 4233
  cache_read_input_tokens 880017
  cache_creation_input_tokens 0
  reasoning_output_tokens 168
  subagents unmeasured (pi)

operator turns
  2026-12-20T15:56:23.278Z incomplete (reply not finished before the next operator message or the window end), output A=0 B=0
  2026-12-20T15:56:39.456Z 7.6 min, output A=23661 B=4233
  2026-12-20T16:04:38.135Z 0.5 min, output A=2522 B=0
  2026-12-20T16:05:47.086Z 0.5 min, output A=1599 B=0
  total operator wait 8.6 min
