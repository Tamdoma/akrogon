chart state-home-scratch - operator wait 28.3 min, operator turns 1; A=61639, B=91932, D=0, C=unmeasured output

window 2026-12-07T17:56:55.000Z to 2026-12-07T18:25:21.485Z (open)

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/ecb61242-5847-4d06-be86-9c7b04e2f98d.jsonl):
  models claude-opus-5-5
  effort high
  turns 1
  calls 61
  average context per call 201889
  working minutes 28.3
  first turn in window 2026-12-07T17:56:11.562Z 28.3 min (opening reply was split across turns; not the whole map cost)
  input_tokens 120
  output_tokens 61639
  cache_read_input_tokens 12131040
  cache_creation_input_tokens 184043

seat B (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/70ea70b6-e4d8-4d19-819d-7e2c7bf8d2b2.jsonl):
  models claude-fable-5-2
  effort high
  turns 4
  calls 47
  average context per call 196122
  working minutes 16.3
  first turn in window 2026-12-07T17:57:47.374Z 4.2 min
  input_tokens 94
  output_tokens 91932
  cache_read_input_tokens 8989474
  cache_creation_input_tokens 228145

seat D (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-06T20-31-08-856Z_3a35e9ea-7c5f-4822-9920-fc40839caa6c.jsonl):
  turns 0
  calls 0
  average context per call n/a
  working minutes 0.0
  input_tokens 0
  output_tokens 0
  cache_read_input_tokens 0
  cache_creation_input_tokens 0
  reasoning_output_tokens 0

seat C: usage unmeasured (unknown harness agy)

operator turns
  2026-12-07T17:56:11.562Z 28.3 min, output A=61639 B=91932 D=0
  total operator wait 28.3 min
