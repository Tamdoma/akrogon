chart fix-loop-records - operator wait 32.5 min, operator turns 1; A=94733, B=87049, D=12194, C=unmeasured output

window 2026-12-05T19:14:08.000Z to 2026-12-05T19:46:38.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/9a605da1-8d65-4859-92a8-cd3775ce1134.jsonl):
  models claude-opus-5-5
  effort high
  turns 1
  calls 76
  average context per call 200631
  working minutes 32.5
  first turn in window 2026-12-05T19:13:28.019Z 32.5 min
  input_tokens 163
  output_tokens 94733
  cache_read_input_tokens 15053301
  cache_creation_input_tokens 194517

seat B (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/031ffeb4-6e1b-41c7-84cd-b2a23a2ee4fe.jsonl):
  models claude-fable-5-2
  effort high
  turns 6
  calls 45
  average context per call 187664
  working minutes 15.3
  first turn in window 2026-12-05T19:15:09.966Z 4.2 min
  input_tokens 95
  output_tokens 87049
  cache_read_input_tokens 8192647
  cache_creation_input_tokens 252158

seat D (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-05T19-15-13-190Z_7ff9ede2-6842-4085-823b-7bcfa3f01ace.jsonl):
  models gpt-6.2-astra
  effort high
  turns 5
  calls 49
  average context per call 67246
  working minutes 7.3
  first turn in window 2026-12-05T19:15:14.061Z 2.6 min
  input_tokens 99302
  output_tokens 12194
  cache_read_input_tokens 3195776
  cache_creation_input_tokens 0
  reasoning_output_tokens 1411

seat C: usage unmeasured (unknown harness agy)

operator turns
  2026-12-05T19:13:28.019Z 32.5 min, output A=95150 B=87049 D=12194
  total operator wait 32.5 min
