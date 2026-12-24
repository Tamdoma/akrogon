chart status-current-repo - operator wait 14.7 min, operator turns 1; A=43982 (subagents 0), B=12045 (subagents unmeasured) output

window 2026-12-19T19:15:00.000Z to 2026-12-19T19:29:52.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/2cf5b202-a4ac-4df5-8f93-4211dff4c032.jsonl):
  models claude-opus-5-5
  effort high
  turns 1
  calls 55
  average context per call 153968
  working minutes 14.7
  first turn in window 2026-12-19T19:14:57.561Z 14.7 min
  input_tokens 104
  output_tokens 43982
  cache_read_input_tokens 8273248
  cache_creation_input_tokens 194865
  subagents calls 0, input_tokens 0, output_tokens 0, cache_read_input_tokens 0, cache_creation_input_tokens 0

seat B (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-19T19-18-07-817Z_cb08c240-4945-4cc2-b71c-ae919031d737.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-19T19-26-59-897Z_da6ea13f-c1b5-4c0f-bd78-a21b5a7e31b6.jsonl):
  models gpt-6.3-astra
  effort high
  turns 4
  calls 44
  average context per call 41318
  working minutes 6.5
  first turn in window 2026-12-19T19:18:09.706Z 2.4 min
  input_tokens 108338
  output_tokens 12045
  cache_read_input_tokens 1709651
  cache_creation_input_tokens 0
  reasoning_output_tokens 460
  subagents unmeasured (pi)

operator turns
  2026-12-19T19:14:57.561Z 14.7 min, output A=43982 B=12045
  total operator wait 14.7 min
