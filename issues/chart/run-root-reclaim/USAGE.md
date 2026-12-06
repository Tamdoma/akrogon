chart run-root-reclaim - operator wait 52.0 min, operator turns 12; A=104835, B=119961, D=16866, C=unmeasured output

window 2026-12-06T18:32:37.000Z to 2026-12-06T19:43:11.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/9a605da1-8d65-4859-92a8-cd3775ce1134.jsonl):
  models claude-opus-5-5
  effort high
  turns 12
  calls 125
  average context per call 208062
  working minutes 52.0
  first turn in window 2026-12-06T18:31:39.742Z 2.7 min
  input_tokens 259
  output_tokens 104835
  cache_read_input_tokens 25700122
  cache_creation_input_tokens 307409

seat B (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/c1a4eb14-7b4c-45b0-a791-91be52c9355d.jsonl):
  models claude-fable-5-2
  effort high
  turns 6
  calls 56
  average context per call 232720
  working minutes 27.5
  first turn in window 2026-12-06T18:33:10.755Z 10.2 min
  input_tokens 117
  output_tokens 119961
  cache_read_input_tokens 12706245
  cache_creation_input_tokens 325938

seat D (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-06T18-33-12-929Z_a07ef9e2-2d3f-43de-b7cc-5cf4fe20c190.jsonl):
  models gpt-6.2-astra
  effort high
  turns 3
  calls 35
  average context per call 69752
  working minutes 11.0
  first turn in window 2026-12-06T18:33:14.029Z 6.6 min
  input_tokens 107638
  output_tokens 16866
  cache_read_input_tokens 2333696
  cache_creation_input_tokens 0
  reasoning_output_tokens 7043

seat C: usage unmeasured (unknown harness agy)

operator turns
  2026-12-06T18:31:39.742Z 2.7 min, output A=15479 B=26238 D=10200
  2026-12-06T18:39:44.823Z 0.1 min, output A=264 B=17215 D=58
  2026-12-06T18:43:15.248Z 0.0 min, output A=26 B=384 D=0
  2026-12-06T18:48:11.387Z 2.9 min, output A=13397 B=350 D=1232
  2026-12-06T18:51:46.639Z 0.1 min, output A=417 B=10798 D=2914
  2026-12-06T18:53:23.770Z 0.8 min, output A=3720 B=11431 D=66
  2026-12-06T18:55:58.393Z 0.3 min, output A=1531 B=588 D=0
  2026-12-06T18:56:25.610Z 0.8 min, output A=4361 B=152 D=2345
  2026-12-06T18:58:36.161Z 0.4 min, output A=1779 B=0 D=51
  2026-12-06T18:59:00.658Z 0.1 min, output A=626 B=11041 D=0
  2026-12-06T18:59:28.418Z 0.2 min, output A=441 B=0 D=0
  2026-12-06T18:59:37.591Z 43.6 min, output A=62794 B=41764 D=0
  total operator wait 52.0 min
