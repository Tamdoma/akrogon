chart codex-worktree-guard - operator wait 22.1 min, operator turns 2; A=73599, B=15394, C=59841 output

window 2026-12-12T18:04:25.000Z to 2026-12-12T18:26:34.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/a476483e-119b-4ec6-b760-a72c405f9a65.jsonl):
  models claude-opus-5-5
  effort high
  turns 2
  calls 73
  average context per call 231254
  working minutes 22.1
  first turn in window 2026-12-12T18:04:11.050Z 0.5 min
  input_tokens 162
  output_tokens 73599
  cache_read_input_tokens 16643495
  cache_creation_input_tokens 237875

seat B (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-12T18-05-43-494Z_bf08007c-ae8e-40de-9bc3-3323f5596a0b.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-12T18-20-43-502Z_63c6d6e7-ffc2-4421-8913-bf271b19b00a.jsonl):
  models gpt-6.3-astra
  effort high
  turns 6
  calls 57
  average context per call 56634
  working minutes 11.2
  first turn in window 2026-12-12T18:05:44.392Z 3.9 min
  input_tokens 155895
  output_tokens 15394
  cache_read_input_tokens 3072256
  cache_creation_input_tokens 0
  reasoning_output_tokens 1439

seat C (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/4b79fe92-ab1c-4061-b95a-ad26e83f3ba7.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/fc6c7195-48ef-4cb4-a637-c56b07d19795.jsonl):
  models claude-fable-5-2
  effort medium
  turns 6
  calls 50
  average context per call 102990
  working minutes 12.2
  first turn in window 2026-12-12T18:05:44.691Z 3.3 min
  input_tokens 103
  output_tokens 59841
  cache_read_input_tokens 4904753
  cache_creation_input_tokens 244639
  session /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/4b79fe92-ab1c-4061-b95a-ad26e83f3ba7.jsonl totalCostUSD 4.7862469999999995 (whole-session figure; can include other charts)

operator turns
  2026-12-12T18:04:11.050Z 0.5 min, output A=5176 B=0 C=0
  2026-12-12T18:05:02.040Z 21.5 min, output A=69036 B=15394 C=59841
  total operator wait 22.1 min
