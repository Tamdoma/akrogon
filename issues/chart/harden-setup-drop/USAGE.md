chart harden-setup-drop - operator wait 9.4 min, operator turns 1; A=38320 (subagents 0), B=5093 (subagents unmeasured) output

window 2026-12-24T17:05:53.000Z to 2026-12-24T17:15:16.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/7e46bdfc-b4c4-4531-86f5-910b6b85707e.jsonl):
  models claude-opus-5-6
  effort high
  turns 1
  calls 15
  average context per call 180808
  working minutes 9.4
  first turn in window 2026-12-24T17:05:45.109Z 9.4 min
  input_tokens 27
  output_tokens 38320
  cache_read_input_tokens 2515182
  cache_creation_input_tokens 196909
  subagents calls 0, input_tokens 0, output_tokens 0, cache_read_input_tokens 0, cache_creation_input_tokens 0

seat B (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-24T16-59-53-579Z_e6773108-f094-49bf-9bc3-7c39e50fec6e.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-24T17-10-20-347Z_3eddf314-7fe5-48a5-9866-e71e1455ef54.jsonl):
  models gpt-6.3-astra
  effort high
  turns 1
  calls 22
  average context per call 49723
  working minutes 3.2
  input_tokens 65879
  output_tokens 5093
  cache_read_input_tokens 1028027
  cache_creation_input_tokens 0
  reasoning_output_tokens 761
  subagents unmeasured (pi)

operator turns
  2026-12-24T17:05:45.109Z 9.4 min, output A=38320 B=5093
  total operator wait 9.4 min
