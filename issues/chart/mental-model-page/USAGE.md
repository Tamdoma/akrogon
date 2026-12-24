chart mental-model-page - operator wait 14.7 min, operator turns 4; A=71278 (subagents 24372), B=156064 (subagents 66508), C=24108 (subagents unmeasured) output

window 2026-12-19T10:39:36.000Z to 2026-12-19T11:19:05.000Z, 2026-12-19T11:36:02.000Z to 2026-12-19T12:51:48.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/46bfc055-e35e-4da6-89f9-5b767e12b3ea.jsonl):
  models claude-opus-5-5
  effort high
  turns 4
  calls unavailable
  working minutes 14.7
  first turn in window 2026-12-19T10:37:43.882Z 10.1 min
  input_tokens 68
  output_tokens 46906
  cache_read_input_tokens 5643360
  cache_creation_input_tokens 81948
  subagents calls 7, input_tokens 14, output_tokens 24372, cache_read_input_tokens 457358, cache_creation_input_tokens 102115

seat B (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon-issues-chart-chart-markers-revisit/396259be-802b-41ed-a06f-1be9949e85e1.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon-issues-chart-mental-model-page/e31306b5-f56b-4d5a-92e1-8ef523cdca6f.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon-issues-chart-mental-model-page/9ed2a49c-9527-4081-85d4-2c6130b5fc37.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon-issues-chart-mental-model-page/7b4146ee-d41b-458c-8c00-ea17ece0a1f3.jsonl):
  models claude-fable-5-2
  effort medium
  turns 10
  calls 49
  average context per call 91820
  working minutes 16.6
  input_tokens 105
  output_tokens 89556
  cache_read_input_tokens 4177203
  cache_creation_input_tokens 321857
  subagents calls 35, input_tokens 70, output_tokens 66508, cache_read_input_tokens 1685309, cache_creation_input_tokens 374128
  session /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon-issues-chart-mental-model-page/e31306b5-f56b-4d5a-92e1-8ef523cdca6f.jsonl totalCostUSD 3.8484800000000003 (whole-session figure; can include other charts)
  session /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon-issues-chart-mental-model-page/9ed2a49c-9527-4081-85d4-2c6130b5fc37.jsonl totalCostUSD 6.628787999999999 (whole-session figure; can include other charts)

seat C (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon-issues-chart-chart-markers-revisit--/2026-12-19T10-16-03-843Z_f9fde250-67ec-4e2c-9238-f4de7d269fa5.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon-issues-chart-mental-model-page--/2026-12-19T10-40-31-672Z_b2fff803-9666-48eb-b925-09b3051ceb31.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon-issues-chart-mental-model-page--/2026-12-19T11-37-16-695Z_d1f4a4e3-1182-4f6b-93b1-a279467b4786.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon-issues-chart-mental-model-page--/2026-12-19T12-40-23-004Z_bd743b59-349b-4063-99fb-c298eb993bf7.jsonl):
  models gpt-6.3-astra
  effort high
  turns 6
  calls 85
  average context per call 53653
  working minutes 13.4
  input_tokens 219799
  output_tokens 24108
  cache_read_input_tokens 4340709
  cache_creation_input_tokens 0
  reasoning_output_tokens 1432
  subagents unmeasured (pi)

seat A: usage unmeasured (/home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/7a0e14b1-34d5-4534-8516-ace64820b358.jsonl: field effort missing)

operator turns
  2026-12-19T10:37:43.882Z 10.1 min, output A=30201 B=27988 C=7554
  2026-12-19T11:05:34.895Z 0.3 min, output A=8 B=0 C=0
  2026-12-19T11:05:53.363Z 3.7 min, output A=13634 B=0 C=0
  2026-12-19T11:18:22.802Z 0.7 min, output A=3738 B=61568 C=16554
  total operator wait 14.7 min
