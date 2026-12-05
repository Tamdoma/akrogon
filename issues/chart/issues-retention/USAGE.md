chart issues-retention - operator wait 42.3 min, operator turns 4; A=116403, B=107687, D=9274, C=unmeasured output

window 2026-12-05T09:48:32.000Z to 2026-12-05T10:39:51.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/4dace0c5-aa4d-487d-918e-f0f17e4c4469.jsonl):
  models claude-opus-5-5
  effort high
  turns 4
  calls 99
  average context per call 173241
  working minutes 42.3
  first turn in window 2026-12-05T09:48:07.878Z 2.6 min
  input_tokens 217
  output_tokens 116403
  cache_read_input_tokens 16956259
  cache_creation_input_tokens 194338

seat B (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/efaeabac-a30f-4be6-bbe1-9b2a84fe337f.jsonl):
  models claude-fable-5-2
  effort high
  turns 8
  calls 48
  average context per call 143178
  working minutes 19.2
  first turn in window 2026-12-05T09:53:12.588Z 2.1 min
  input_tokens 104
  output_tokens 107687
  cache_read_input_tokens 6644343
  cache_creation_input_tokens 228091

seat D (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-05T09-53-15-672Z_af899ced-9f01-4c9e-a445-9cb92c6e2bc4.jsonl):
  models gpt-6.2-astra
  effort high
  turns 5
  calls 44
  average context per call 43138
  working minutes 6.6
  first turn in window 2026-12-05T09:53:18.615Z 1.1 min
  input_tokens 81877
  output_tokens 9274
  cache_read_input_tokens 1816192
  cache_creation_input_tokens 0
  reasoning_output_tokens 453

seat C: usage unmeasured (unknown harness agy)

operator turns
  2026-12-05T09:48:07.878Z 2.6 min, output A=16168 B=0 D=0
  2026-12-05T09:51:54.057Z 10.2 min, output A=14737 B=17367 D=1338
  2026-12-05T10:06:49.513Z 0.3 min, output A=1878 B=0 D=0
  2026-12-05T10:10:28.386Z 29.2 min, output A=83620 B=90320 D=7936
  total operator wait 42.3 min
