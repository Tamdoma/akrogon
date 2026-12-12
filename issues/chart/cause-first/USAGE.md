chart cause-first - operator wait 30.7 min, operator turns 3; A=83424, B=10494, C=55567, D=0 output

window 2026-12-12T13:13:03.000Z to 2026-12-12T13:46:33.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/2a8dd559-524f-4483-9435-9e56ddb32a0a.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/ac8e6dee-b6eb-4d33-88f3-b975ea136dea.jsonl):
  models claude-opus-5-5
  effort high
  turns 3
  calls 89
  average context per call 191587
  working minutes 30.7
  input_tokens 181
  output_tokens 83424
  cache_read_input_tokens 16893889
  cache_creation_input_tokens 157182

seat B (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-12T10-01-18-768Z_e9139ba6-c519-4a2a-a3ff-f1b5da9c7207.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-12T13-13-44-541Z_2a938b83-372e-43c2-aea3-fd8c1bf9036d.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-12T13-40-43-170Z_95d0ae52-d500-496f-b164-88e040ea1bac.jsonl):
  models gpt-6.3-astra
  effort high
  turns 5
  calls 46
  average context per call 43160
  working minutes 6.9
  input_tokens 111588
  output_tokens 10494
  cache_read_input_tokens 1873792
  cache_creation_input_tokens 0
  reasoning_output_tokens 514

seat C (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/1517869a-a775-44b7-bee7-cdaf6c9df923.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/3da842f5-156d-4089-80ab-f440a40e6f82.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/0fc67d5d-a2da-44fd-9b9a-791387fe6d4a.jsonl):
  models claude-fable-5-2
  effort medium
  turns 5
  calls 32
  average context per call 138692
  working minutes 10.7
  input_tokens 67
  output_tokens 55567
  cache_read_input_tokens 4163055
  cache_creation_input_tokens 275031
  session /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/3da842f5-156d-4089-80ab-f440a40e6f82.jsonl totalCostUSD 4.827030800000001 (whole-session figure; can include other charts)

seat D (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-12T10-01-20-950Z_61444c0b-4393-4532-9eb1-189ccca0a6f9.jsonl):
  turns 0
  calls 0
  average context per call n/a
  working minutes 0.0
  input_tokens 0
  output_tokens 0
  cache_read_input_tokens 0
  cache_creation_input_tokens 0
  reasoning_output_tokens 0

operator turns
  2026-12-12T13:12:30.736Z 8.5 min, output A=28415 B=5929 C=31294 D=0
  2026-12-12T13:21:31.123Z 11.4 min, output A=8166 B=38 C=436 D=0
  2026-12-12T13:35:39.520Z 10.8 min, output A=46843 B=4527 C=23837 D=0
  total operator wait 30.7 min
