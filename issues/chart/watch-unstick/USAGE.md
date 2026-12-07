chart watch-unstick - operator wait 32.3 min, operator turns 1; A=61131, B=74651, D=14647, C=unmeasured output

window 2026-12-06T19:10:00.000Z to 2026-12-06T19:42:21.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/e719a962-4c25-4d1b-a7c4-171fa2a23c79.jsonl):
  models claude-opus-5-5
  effort high
  turns 1
  calls 64
  average context per call 185980
  working minutes 32.3
  first turn in window 2026-12-06T19:09:10.392Z 32.3 min
  input_tokens 136
  output_tokens 61131
  cache_read_input_tokens 11740213
  cache_creation_input_tokens 162391

seat B (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/61853597-8784-47e8-9228-cd5e7e5cad1a.jsonl):
  models claude-fable-5-2
  effort high
  turns 10
  calls 56
  average context per call 158402
  working minutes 15.3
  first turn in window 2026-12-06T19:11:21.430Z 1.8 min
  input_tokens 121
  output_tokens 74651
  cache_read_input_tokens 8673875
  cache_creation_input_tokens 196508

seat D (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-06T19-11-24-615Z_4a5057d8-d7e4-4826-8896-154c61c6fcc9.jsonl):
  models gpt-6.2-astra
  effort high
  turns 6
  calls 53
  average context per call 61923
  working minutes 9.5
  first turn in window 2026-12-06T19:11:26.249Z 3.5 min
  input_tokens 83703
  output_tokens 14647
  cache_read_input_tokens 3198208
  cache_creation_input_tokens 0
  reasoning_output_tokens 1849

seat C: usage unmeasured (unknown harness agy)

operator turns
  2026-12-06T19:09:10.392Z 32.3 min, output A=61131 B=74651 D=14647
  total operator wait 32.3 min
