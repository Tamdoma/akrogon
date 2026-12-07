chart run-check-truth - operator wait 31.2 min, operator turns 1; A=71856, B=93901, D=10083, C=unmeasured output

window 2026-12-06T19:44:10.000Z to 2026-12-06T20:15:26.774Z (open)

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/3a9b4745-5583-4a1e-bff7-3d0ca19bff3d.jsonl):
  models claude-opus-5-5
  effort high
  turns 1
  calls 65
  average context per call 191649
  working minutes 31.2
  first turn in window 2026-12-06T19:43:13.335Z 31.2 min
  input_tokens 148
  output_tokens 71856
  cache_read_input_tokens 12298597
  cache_creation_input_tokens 158456

seat B (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/2df259fd-f774-4a86-8474-e69b4ded4730.jsonl):
  models claude-fable-5-2
  effort high
  turns 5
  calls 55
  average context per call 169715
  working minutes 19.3
  first turn in window 2026-12-06T19:45:07.814Z 7.4 min
  input_tokens 110
  output_tokens 93901
  cache_read_input_tokens 9114654
  cache_creation_input_tokens 219573

seat D (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-06T19-45-11-034Z_d98ed957-ed91-4916-b85f-1f7947effd45.jsonl):
  models gpt-6.2-astra
  effort high
  turns 5
  calls 39
  average context per call 52003
  working minutes 6.9
  first turn in window 2026-12-06T19:45:13.939Z 4.0 min
  input_tokens 68187
  output_tokens 10083
  cache_read_input_tokens 1959936
  cache_creation_input_tokens 0
  reasoning_output_tokens 992

seat C: usage unmeasured (unknown harness agy)

operator turns
  2026-12-06T19:43:13.335Z 31.2 min, output A=71856 B=93901 D=10083
  total operator wait 31.2 min
