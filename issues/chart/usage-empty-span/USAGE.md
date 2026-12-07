chart usage-empty-span - operator wait 11.1 min, operator turns 1; A=25492, B=31303, D=2512, C=unmeasured output

window 2026-12-06T20:17:23.000Z to 2026-12-06T20:28:29.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/d27d0e9b-2814-4b48-b447-6f99b67f7334.jsonl):
  models claude-opus-5-5
  effort high
  turns 1
  calls 37
  average context per call 143319
  working minutes 11.1
  first turn in window 2026-12-06T20:16:40.314Z 11.1 min
  input_tokens 79
  output_tokens 25492
  cache_read_input_tokens 5233654
  cache_creation_input_tokens 69064

seat B (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/b68e4044-319a-437e-a39f-5b9cdb833efa.jsonl):
  models claude-fable-5-2
  effort high
  turns 2
  calls 19
  average context per call 110002
  working minutes 5.8
  first turn in window 2026-12-06T20:18:27.027Z 2.5 min
  input_tokens 39
  output_tokens 31303
  cache_read_input_tokens 1972834
  cache_creation_input_tokens 117172

seat D (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-06T20-18-30-966Z_d8408309-bd42-40ea-8bda-05aad7dee7bd.jsonl):
  models gpt-6.2-astra
  effort high
  turns 2
  calls 15
  average context per call 36079
  working minutes 1.8
  first turn in window 2026-12-06T20:18:32.352Z 0.9 min
  input_tokens 46074
  output_tokens 2512
  cache_read_input_tokens 495104
  cache_creation_input_tokens 0
  reasoning_output_tokens 88

seat C: usage unmeasured (unknown harness agy)

operator turns
  2026-12-06T20:16:40.314Z 11.1 min, output A=25492 B=31303 D=2512
  total operator wait 11.1 min
