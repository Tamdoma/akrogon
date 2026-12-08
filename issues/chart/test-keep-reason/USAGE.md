chart test-keep-reason - operator wait 30.8 min, operator turns 2; A=92796, B=79248, D=0, C=unmeasured output

window 2026-12-07T16:53:25.000Z to 2026-12-07T17:01:35.000Z, 2026-12-07T17:09:46.000Z to 2026-12-07T17:32:34.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/39e61228-33de-4008-8edc-edc4dffc3446.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/ecb61242-5847-4d06-be86-9c7b04e2f98d.jsonl):
  models claude-opus-5-5
  effort high
  turns 2
  calls 77
  average context per call 187965
  working minutes 30.8
  first turn in window 2026-12-07T16:50:30.506Z 8.2 min (opening reply was split across turns; not the whole map cost)
  input_tokens 159
  output_tokens 92796
  cache_read_input_tokens 14215671
  cache_creation_input_tokens 257513

seat B (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/70ea70b6-e4d8-4d19-819d-7e2c7bf8d2b2.jsonl):
  models claude-fable-5-2
  effort high
  turns 5
  calls 42
  average context per call 222963
  working minutes 14.2
  first turn in window 2026-12-07T16:54:10.085Z 5.0 min
  input_tokens 86
  output_tokens 79248
  cache_read_input_tokens 9097417
  cache_creation_input_tokens 266948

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
  2026-12-07T16:50:30.506Z 8.2 min, output A=19492 B=25671 D=0
  2026-12-07T17:09:25.979Z 22.7 min, output A=74333 B=53577 D=0
  total operator wait 30.8 min
