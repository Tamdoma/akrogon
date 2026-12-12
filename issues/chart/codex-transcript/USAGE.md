chart codex-transcript - operator wait 23.2 min, operator turns 1; A=73540, B=16051, C=50017 output

window 2026-12-12T16:13:51.000Z to 2026-12-12T16:37:06.274Z (open)

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/ac8e6dee-b6eb-4d33-88f3-b975ea136dea.jsonl):
  models claude-opus-5-5
  effort high
  turns 1
  calls 77
  average context per call 229176
  working minutes 23.2
  first turn in window 2026-12-12T16:12:32.634Z 23.2 min
  input_tokens 159
  output_tokens 73540
  cache_read_input_tokens 17502541
  cache_creation_input_tokens 143824

seat B (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-12T16-14-09-486Z_d3e08823-c75d-4556-8723-fb268cd57af2.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-12T16-32-02-784Z_2a120c44-95a2-4083-ac33-bbc994f2d5fa.jsonl):
  models gpt-6.3-astra
  effort high
  turns 5
  calls 60
  average context per call 52386
  working minutes 10.1
  first turn in window 2026-12-12T16:14:11.329Z 2.4 min
  input_tokens 133127
  output_tokens 16051
  cache_read_input_tokens 3010048
  cache_creation_input_tokens 0
  reasoning_output_tokens 1462

seat C (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/fb4eba6c-b168-4a13-801b-528630fd1f02.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/ced25680-f8af-4c26-82ba-c10ab4aa3ce3.jsonl):
  models claude-fable-5-2
  effort medium
  turns 7
  calls 49
  average context per call 108156
  working minutes 10.7
  first turn in window 2026-12-12T16:14:12.227Z 1.8 min
  input_tokens 102
  output_tokens 50017
  cache_read_input_tokens 5045767
  cache_creation_input_tokens 253780
  session /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/fb4eba6c-b168-4a13-801b-528630fd1f02.jsonl totalCostUSD 6.484504099999998 (whole-session figure; can include other charts)

operator turns
  2026-12-12T16:12:32.634Z 23.2 min, output A=73540 B=16051 C=50017
  total operator wait 23.2 min
