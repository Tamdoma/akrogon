chart leftover-chart-reports - operator wait 40.0 min, operator turns 10; A=117278, B=38065, D=13074, C=unmeasured output

window 2026-12-01T11:02:01.000Z to 2026-12-01T12:12:49.835Z (open)

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-tamdoma-framework/85728cfd-4ac2-4ba0-a048-f1e5cc7dc0ea.jsonl):
  models claude-opus-5-5
  effort high
  turns 10
  calls 129
  average context per call 185949
  working minutes 40.0
  first turn in window 2026-12-01T11:01:14.912Z 4.6 min
  input_tokens 287
  output_tokens 117278
  cache_read_input_tokens 23675207
  cache_creation_input_tokens 311901

seat B (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-tamdoma-framework/06cab3c9-d2be-4cac-bce3-6fdcb983a9dd.jsonl):
  models claude-fable-5-2
  effort medium
  turns 6
  calls 40
  average context per call 127021
  working minutes 7.3
  first turn in window 2026-12-01T11:03:13.852Z 1.1 min
  input_tokens 84
  output_tokens 38065
  cache_read_input_tokens 4914404
  cache_creation_input_tokens 166335

seat D (harness codex, sessions /home/ivan/.codex/sessions/2026/12/01/rollout-2026-12-01T12-56-11-01a23176-62a8-7930-a900-ede2633df973.jsonl):
  models gpt-6.2-sol
  effort high
  turns 3, 1 incomplete
  calls 37
  average context per call 95704
  working minutes 5.5
  first turn in window 2026-12-01T11:56:12.099Z 0.3 min
  input_tokens 3541066
  cached_input_tokens 3397248
  output_tokens 13074
  reasoning_output_tokens 3115

seat C: usage unmeasured (unknown harness agy)

operator turns
  2026-12-01T11:01:14.912Z 4.6 min, output A=12013 B=5581 D=0
  2026-12-01T11:09:24.499Z 0.2 min, output A=1077 B=0 D=0
  2026-12-01T11:26:06.401Z 0.4 min, output A=1527 B=0 D=0
  2026-12-01T11:28:58.317Z 0.4 min, output A=2057 B=0 D=0
  2026-12-01T11:31:05.421Z 7.3 min, output A=21427 B=13856 D=0
  2026-12-01T11:39:02.986Z 1.7 min, output A=10543 B=0 D=0
  2026-12-01T11:43:06.928Z 0.1 min, output A=582 B=0 D=0
  2026-12-01T11:43:32.034Z 0.2 min, output A=973 B=0 D=0
  2026-12-01T11:44:21.112Z 4.7 min, output A=11375 B=12551 D=0
  2026-12-01T11:52:20.169Z 20.4 min, output A=55704 B=6077 D=13074
  total operator wait 40.0 min
