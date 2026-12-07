chart area-stale-ref - operator wait 13.2 min, operator turns 3; A=31971, B=31063, D=3247, C=unmeasured output

window 2026-12-06T20:29:51.000Z to 2026-12-06T20:38:29.000Z, 2026-12-07T11:06:06.000Z to 2026-12-07T11:06:40.000Z, 2026-12-07T12:19:14.000Z to 2026-12-07T12:23:24.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/ffa04cc4-97e8-4b53-952b-aeab633cf272.jsonl):
  models claude-opus-5-5
  effort high
  turns 3
  calls 43
  average context per call 152631
  working minutes 13.2
  first turn in window 2026-12-06T20:29:27.655Z 8.6 min
  input_tokens 101
  output_tokens 31971
  cache_read_input_tokens 6451024
  cache_creation_input_tokens 112017

seat B (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/0474f655-0bc7-4269-93eb-c5df5b3a3438.jsonl):
  models claude-fable-5-2
  effort high
  turns 4
  calls 19
  average context per call 106451
  working minutes 5.9
  first turn in window 2026-12-06T20:31:05.422Z 1.0 min
  input_tokens 41
  output_tokens 31063
  cache_read_input_tokens 1793540
  cache_creation_input_tokens 228996

seat D (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-06T20-31-08-856Z_3a35e9ea-7c5f-4822-9920-fc40839caa6c.jsonl):
  models gpt-6.2-astra
  effort high
  turns 3
  calls 20
  average context per call 27637
  working minutes 2.0
  first turn in window 2026-12-06T20:31:09.793Z 0.8 min
  input_tokens 65065
  output_tokens 3247
  cache_read_input_tokens 487680
  cache_creation_input_tokens 0
  reasoning_output_tokens 132

seat C: usage unmeasured (unknown harness agy)

operator turns
  2026-12-06T20:29:27.655Z 8.6 min, output A=17003 B=17794 D=1985
  2026-12-07T11:05:56.862Z 0.6 min, output A=4287 B=0 D=0
  2026-12-07T12:19:02.367Z 4.0 min, output A=12105 B=13269 D=1262
  total operator wait 13.2 min
