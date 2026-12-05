chart signposts-format - operator wait 20.7 min, operator turns 1; A=57271, B=68805, D=5792, C=unmeasured output

window 2026-12-05T18:52:02.000Z to 2026-12-05T19:12:42.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/91393e60-c571-415a-9071-4443f29397b4.jsonl):
  models claude-opus-5-5
  effort high
  turns 1
  calls 67
  average context per call 167976
  working minutes 20.7
  first turn in window 2026-12-05T18:51:39.499Z 20.7 min
  input_tokens 150
  output_tokens 57271
  cache_read_input_tokens 11096999
  cache_creation_input_tokens 157265

seat B (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/aa3bcfda-ac16-45bf-b20c-e99222fad0e5.jsonl):
  models claude-fable-5-2
  effort high
  turns 4
  calls 28
  average context per call 163860
  working minutes 11.9
  first turn in window 2026-12-05T18:52:59.018Z 5.4 min
  input_tokens 58
  output_tokens 68805
  cache_read_input_tokens 4349261
  cache_creation_input_tokens 238756

seat D (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-05T18-53-02-253Z_6a183d9e-ffe1-4a91-9f70-b864dc6604c3.jsonl):
  models gpt-6.2-astra
  effort high
  turns 4
  calls 33
  average context per call 42098
  working minutes 4.0
  first turn in window 2026-12-05T18:53:03.059Z 1.7 min
  input_tokens 64449
  output_tokens 5792
  cache_read_input_tokens 1324800
  cache_creation_input_tokens 0
  reasoning_output_tokens 495

seat C: usage unmeasured (unknown harness agy)

operator turns
  2026-12-05T18:51:39.499Z 20.7 min, output A=58351 B=68805 D=5792
  total operator wait 20.7 min
