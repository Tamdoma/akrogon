chart lean-proofs - operator wait 51.4 min, operator turns 23; A=138667, B=187447, D=37190, C=unmeasured output

window 2026-12-06T17:27:50.000Z to 2026-12-06T18:31:58.777Z (open)

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/4dace0c5-aa4d-487d-918e-f0f17e4c4469.jsonl):
  models claude-opus-5-5
  effort high
  turns 22
  calls 152
  average context per call 216952
  working minutes 51.4
  first turn in window 2026-12-06T17:25:32.853Z 3.7 min
  input_tokens 364
  output_tokens 138667
  cache_read_input_tokens 32580716
  cache_creation_input_tokens 395612

seat B (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/8d2a1abe-4a73-4020-b40c-a45f6f2994fc.jsonl):
  models claude-fable-5-2
  effort high
  turns 15
  calls 113
  average context per call 212022
  working minutes 35.9
  first turn in window 2026-12-06T17:28:46.111Z 2.7 min
  input_tokens 241
  output_tokens 187447
  cache_read_input_tokens 23464638
  cache_creation_input_tokens 493551

seat D (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-06T17-28-49-625Z_27d6d870-59ce-4f37-98f0-f67e33f6407e.jsonl):
  models gpt-6.2-astra
  effort high
  turns 13
  calls 115
  average context per call 118532
  working minutes 20.5
  first turn in window 2026-12-06T17:28:52.713Z 3.3 min
  input_tokens 193608
  output_tokens 37190
  cache_read_input_tokens 13437568
  cache_creation_input_tokens 0
  reasoning_output_tokens 2590

seat C: usage unmeasured (unknown harness agy)

operator turns
  2026-12-06T17:25:32.853Z 3.7 min, output A=11413 B=13279 D=6344
  2026-12-06T17:32:04.645Z 7.2 min, output A=14382 B=16962 D=43
  2026-12-06T17:39:40.218Z 0.3 min, output A=1792 B=0 D=0
  2026-12-06T17:41:26.089Z 32.7 min, output A=73555 B=101839 D=20476
  2026-12-06T18:14:08.789Z 1.0 min, output A=5278 B=3945 D=1218
  2026-12-06T18:15:38.793Z 0.3 min, output A=1751 B=5310 D=1478
  2026-12-06T18:16:25.140Z 0.1 min, output A=516 B=0 D=60
  2026-12-06T18:16:42.282Z 0.9 min, output A=4755 B=497 D=0
  2026-12-06T18:17:34.785Z 0.4 min, output A=1759 B=5802 D=2504
  2026-12-06T18:19:09.580Z 0.1 min, output A=618 B=0 D=75
  2026-12-06T18:19:19.670Z incomplete (reply not finished before the next operator message or the window end), output A=0 B=0 D=0
  2026-12-06T18:19:20.046Z 0.4 min, output A=1800 B=3359 D=48
  2026-12-06T18:19:45.108Z 0.1 min, output A=327 B=126 D=0
  2026-12-06T18:19:51.621Z 0.3 min, output A=869 B=4802 D=2130
  2026-12-06T18:20:42.391Z 0.0 min, output A=24 B=1577 D=71
  2026-12-06T18:21:00.809Z 0.0 min, output A=62 B=574 D=0
  2026-12-06T18:21:14.081Z 0.3 min, output A=1467 B=0 D=0
  2026-12-06T18:24:02.281Z 0.1 min, output A=645 B=0 D=0
  2026-12-06T18:24:44.517Z 2.3 min, output A=12885 B=8740 D=2680
  2026-12-06T18:27:28.866Z 0.0 min, output A=20 B=0 D=0
  2026-12-06T18:27:31.625Z 0.0 min, output A=41 B=0 D=63
  2026-12-06T18:27:54.548Z 0.1 min, output A=18 B=20074 D=0
  2026-12-06T18:31:04.432Z 0.8 min, output A=4690 B=561 D=0
  total operator wait 51.4 min
