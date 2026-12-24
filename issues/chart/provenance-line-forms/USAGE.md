chart provenance-line-forms - operator wait 12.6 min, operator turns 1; A=40361 (subagents 0), C=13660 (subagents unmeasured) output

window 2026-12-19T14:55:14.000Z to 2026-12-19T15:07:59.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/2cf5b202-a4ac-4df5-8f93-4211dff4c032.jsonl):
  models claude-opus-5-5
  effort high
  turns 1
  calls 41
  average context per call 146564
  working minutes 12.6
  first turn in window 2026-12-19T14:54:42.881Z 12.6 min
  input_tokens 77
  output_tokens 40361
  cache_read_input_tokens 5885984
  cache_creation_input_tokens 123073
  subagents calls 0, input_tokens 0, output_tokens 0, cache_read_input_tokens 0, cache_creation_input_tokens 0

seat C (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon-issues-chart-mental-model-page--/2026-12-19T12-40-23-004Z_bd743b59-349b-4063-99fb-c298eb993bf7.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-19T14-56-37-104Z_5be544f5-8634-47cd-b417-af21c5cf9112.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-19T15-05-54-049Z_60654f74-a496-4280-b614-b0af07caf853.jsonl):
  models gpt-6.3-astra
  effort high
  turns 4
  calls 47
  average context per call 38072
  working minutes 7.4
  input_tokens 91644
  output_tokens 13660
  cache_read_input_tokens 1697762
  cache_creation_input_tokens 0
  reasoning_output_tokens 1247
  subagents unmeasured (pi)

operator turns
  2026-12-19T14:54:42.881Z 12.6 min, output A=40361 C=13660
  total operator wait 12.6 min
