chart docs-stay-true - operator wait 32.1 min, operator turns 1; A=58599 (subagents 0), B=137756 (subagents 41397), C=32764 (subagents unmeasured) output

window 2026-12-17T16:36:59.000Z to 2026-12-17T17:09:17.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/ea5bea25-1d52-4f2c-b154-2973115db007.jsonl):
  models claude-opus-5-5
  effort high
  turns 1
  calls 24
  average context per call 280604
  working minutes 32.1
  first turn in window 2026-12-17T16:36:27.159Z 32.1 min (opening reply was split across turns; not the whole map cost)
  input_tokens 45
  output_tokens 58599
  cache_read_input_tokens 6472935
  cache_creation_input_tokens 261508
  subagents calls 0, input_tokens 0, output_tokens 0, cache_read_input_tokens 0, cache_creation_input_tokens 0

seat B (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/91b9b1fa-e725-48c9-b0df-0caef63534d8.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/dfbb4ca7-812f-4f7f-a64c-b93860b99a64.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/7558ca44-7212-47b9-94c3-43a87ff316cf.jsonl):
  models claude-fable-5-2
  effort high
  turns 4
  calls 57
  average context per call 181914
  working minutes 14.4
  input_tokens 108
  output_tokens 96359
  cache_read_input_tokens 9921784
  cache_creation_input_tokens 447221
  subagents calls 23, input_tokens 46, output_tokens 41397, cache_read_input_tokens 1768784, cache_creation_input_tokens 287675
  session /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/dfbb4ca7-812f-4f7f-a64c-b93860b99a64.jsonl totalCostUSD 13.699429200000004 (whole-session figure; can include other charts)

seat C (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-17T16-01-09-390Z_6ba2d3cf-8657-4084-ba6c-fbed16cbd983.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-17T16-37-57-848Z_e285b298-53ad-4dca-803f-284c94ba661a.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-17T17-00-37-146Z_169b9b28-0a6e-42c2-8343-ed14a4947855.jsonl):
  models gpt-6.3-astra
  effort high
  turns 4
  calls 85
  average context per call 78191
  working minutes 17.4
  input_tokens 219047
  output_tokens 32764
  cache_read_input_tokens 6427226
  cache_creation_input_tokens 0
  reasoning_output_tokens 3128
  subagents unmeasured (pi)

operator turns
  2026-12-17T16:36:27.159Z 32.1 min, output A=58599 B=96359 C=32764
  total operator wait 32.1 min
