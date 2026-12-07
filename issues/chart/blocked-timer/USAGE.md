chart blocked-timer - operator wait 13.2 min, operator turns 1; A=14442, B=17872 output

window 2026-12-07T10:35:22.000Z to 2026-12-07T10:48:40.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/9a605da1-8d65-4859-92a8-cd3775ce1134.jsonl):
  models claude-opus-5-5
  effort high
  turns 1
  calls 26
  average context per call 253256
  working minutes 13.2
  first turn in window 2026-12-07T10:34:40.995Z 13.2 min
  input_tokens 50
  output_tokens 14442
  cache_read_input_tokens 6560217
  cache_creation_input_tokens 24392

seat B (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/de9bd446-d248-4de7-aea8-9f2a837e02e4.jsonl):
  models claude-fable-5-2
  effort high
  turns 3
  calls 23
  average context per call 106344
  working minutes 4.0
  first turn in window 2026-12-07T10:35:54.928Z 0.3 min
  input_tokens 52
  output_tokens 17872
  cache_read_input_tokens 2310625
  cache_creation_input_tokens 135225

operator turns
  2026-12-07T10:34:40.995Z 13.2 min, output A=14442 B=17872
  total operator wait 13.2 min
