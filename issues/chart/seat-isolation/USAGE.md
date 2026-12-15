chart seat-isolation - operator wait 1.1 min, operator turns 1; A=5833 (subagents 0) output

window 2026-12-14T22:17:03.000Z to 2026-12-14T22:18:25.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/a2b2cfc7-c2c5-4ad5-9742-8dad7f6f165f.jsonl):
  models claude-opus-5-5
  effort medium
  turns 1
  calls 11
  average context per call 102028
  working minutes 1.1
  first turn in window 2026-12-14T22:16:38.010Z 1.1 min
  input_tokens 21
  output_tokens 5833
  cache_read_input_tokens 1078060
  cache_creation_input_tokens 44232
  subagents calls 0, input_tokens 0, output_tokens 0, cache_read_input_tokens 0, cache_creation_input_tokens 0

operator turns
  2026-12-14T22:16:38.010Z 1.1 min, output A=5833
  total operator wait 1.1 min
