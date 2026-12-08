chart run-check-truth - operator wait 38.7 min, operator turns 2; A=90679, B=119015, D=10083, C=unmeasured output

window 2026-12-06T19:44:10.000Z to 2026-12-06T20:15:57.000Z, 2026-12-07T17:01:35.000Z to 2026-12-07T17:08:36.495Z (open)

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/3a9b4745-5583-4a1e-bff7-3d0ca19bff3d.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/39e61228-33de-4008-8edc-edc4dffc3446.jsonl):
  models claude-opus-5-5
  effort high
  turns 2
  calls 86
  average context per call 196174
  working minutes 38.7
  first turn in window 2026-12-06T19:43:13.335Z 31.8 min
  input_tokens 192
  output_tokens 90679
  cache_read_input_tokens 16672182
  cache_creation_input_tokens 198615

seat B (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/2df259fd-f774-4a86-8474-e69b4ded4730.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/70ea70b6-e4d8-4d19-819d-7e2c7bf8d2b2.jsonl):
  models claude-fable-5-2
  effort high
  turns 6
  calls 68
  average context per call 174617
  working minutes 24.1
  first turn in window 2026-12-06T19:45:07.814Z 7.4 min
  input_tokens 136
  output_tokens 119015
  cache_read_input_tokens 11597585
  cache_creation_input_tokens 276242
  session /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/2df259fd-f774-4a86-8474-e69b4ded4730.jsonl totalCostUSD 11.606105800000003 (whole-session figure; can include other charts)

seat D (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-06T19-45-11-034Z_d98ed957-ed91-4916-b85f-1f7947effd45.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-06T20-31-08-856Z_3a35e9ea-7c5f-4822-9920-fc40839caa6c.jsonl):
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
seat C: usage unmeasured (unknown harness agy)

operator turns
  2026-12-06T19:43:13.335Z 31.8 min, output A=74832 B=93901 D=10083
  2026-12-07T16:50:30.506Z 7.0 min, output A=17102 B=25114 D=0
  total operator wait 38.7 min
