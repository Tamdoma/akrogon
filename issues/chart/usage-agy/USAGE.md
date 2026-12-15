chart usage-agy - operator wait 14.6 min, operator turns 1; A=32347 (subagents 0), B=2352 (subagents unmeasured), C=50925 (subagents 18972), D=unmeasured output

window 2026-12-14T22:01:00.000Z to 2026-12-14T22:15:34.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/fc9b466c-224d-448e-a04d-1ff74aeeb3b9.jsonl):
  models claude-opus-5-5
  effort medium
  turns 1
  calls 33
  average context per call 155072
  working minutes 14.6
  first turn in window 2026-12-14T22:00:36.582Z 14.6 min
  input_tokens 62
  output_tokens 32347
  cache_read_input_tokens 4990212
  cache_creation_input_tokens 127105
  subagents calls 0, input_tokens 0, output_tokens 0, cache_read_input_tokens 0, cache_creation_input_tokens 0

seat B (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-14T21-39-52-241Z_db779c83-132d-40b0-aca9-7e0c0361df59.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-14T22-04-37-303Z_86374e32-e653-43e8-bbb4-37c19179a06f.jsonl):
  models gpt-6.3-astra
  effort high
  turns 1
  calls 10
  average context per call 29162
  working minutes 1.2
  input_tokens 40660
  output_tokens 2352
  cache_read_input_tokens 250956
  cache_creation_input_tokens 0
  reasoning_output_tokens 116
  subagents unmeasured (pi)

seat C (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/4eef09a3-dd8d-476d-9311-3fcc88ce713f.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/b9850c77-6e7b-4bca-b0f3-0b65981bddb9.jsonl):
  models claude-fable-5-2
  effort high
  turns 2
  calls 17
  average context per call 93319
  working minutes 5.3
  input_tokens 34
  output_tokens 31953
  cache_read_input_tokens 1483197
  cache_creation_input_tokens 103191
  subagents calls 12, input_tokens 24, output_tokens 18972, cache_read_input_tokens 781121, cache_creation_input_tokens 114132

seat D: usage unmeasured (unknown harness agy)
seat D: usage unmeasured (unknown harness agy)

operator turns
  2026-12-14T22:00:36.582Z 14.6 min, output A=32347 B=2352 C=31953
  total operator wait 14.6 min
