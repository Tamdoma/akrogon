chart taken-provenance-headings - operator wait 15.4 min, operator turns 1; A=33950 (subagents 0), B=60139 (subagents 0), C=10547 (subagents unmeasured) output

window 2026-12-19T11:19:05.000Z to 2026-12-19T11:34:33.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/46bfc055-e35e-4da6-89f9-5b767e12b3ea.jsonl):
  models claude-opus-5-5
  effort high
  turns 1
  calls 25
  average context per call 256160
  working minutes 15.4
  first turn in window 2026-12-19T11:18:22.802Z 15.4 min
  input_tokens 48
  output_tokens 33950
  cache_read_input_tokens 6333215
  cache_creation_input_tokens 70745
  subagents calls 0, input_tokens 0, output_tokens 0, cache_read_input_tokens 0, cache_creation_input_tokens 0

seat B (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon-issues-chart-chart-markers-revisit/396259be-802b-41ed-a06f-1be9949e85e1.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon-issues-chart-taken-provenance-headings/d6a7bae1-cd04-4591-991d-c87b563de353.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon-issues-chart-taken-provenance-headings/7efaafc7-9561-4b65-b6d6-ff251a6da4fc.jsonl):
  models claude-fable-5-2
  effort medium
  turns 3
  calls 39
  average context per call 104440
  working minutes 10.3
  input_tokens 77
  output_tokens 60139
  cache_read_input_tokens 3823212
  cache_creation_input_tokens 249881
  subagents calls 0, input_tokens 0, output_tokens 0, cache_read_input_tokens 0, cache_creation_input_tokens 0
  session /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon-issues-chart-taken-provenance-headings/d6a7bae1-cd04-4591-991d-c87b563de353.jsonl totalCostUSD 4.154299099999999 (whole-session figure; can include other charts)

seat C (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon-issues-chart-chart-markers-revisit--/2026-12-19T10-16-03-843Z_f9fde250-67ec-4e2c-9238-f4de7d269fa5.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon-issues-chart-taken-provenance-headings--/2026-12-19T11-19-36-771Z_ef625c13-8538-44ec-863b-5566687da13c.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon-issues-chart-taken-provenance-headings--/2026-12-19T11-28-29-858Z_a75dda31-283f-41d9-bfcc-804c448544be.jsonl):
  models gpt-6.3-astra
  effort high
  turns 3
  calls 34
  average context per call 40043
  working minutes 5.3
  input_tokens 99249
  output_tokens 10547
  cache_read_input_tokens 1262204
  cache_creation_input_tokens 0
  reasoning_output_tokens 885
  subagents unmeasured (pi)

operator turns
  2026-12-19T11:18:22.802Z 15.4 min, output A=33950 B=60139 C=10547
  total operator wait 15.4 min
