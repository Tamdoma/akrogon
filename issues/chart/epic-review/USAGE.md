chart epic-review - operator wait 86.7 min, operator turns 32; A=741282 (subagents 593598), B=22459 (subagents unmeasured), C=143342 (subagents 0) output

window 2026-12-24T08:49:56.000Z to 2026-12-24T15:36:00.615Z (open)

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/0b8d7b79-ca77-48c8-852b-37cec0ac087c.jsonl):
  models claude-opus-5-6
  effort high
  turns 29
  calls 143
  average context per call 195411
  working minutes 86.7
  first turn in window 2026-12-24T08:49:07.926Z 3.6 min (opening reply was split across turns; not the whole map cost)
  input_tokens 303
  output_tokens 147684
  cache_read_input_tokens 27044665
  cache_creation_input_tokens 898852
  subagents calls 360, input_tokens 720, output_tokens 593598, cache_read_input_tokens 51055962, cache_creation_input_tokens 4730098

seat B (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon-issues-chart-faults-before-merge--/2026-12-24T07-48-25-377Z_6f817404-c09e-4b96-b6d4-e3a758240eb0.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon-issues-chart-epic-review--/2026-12-24T08-50-28-557Z_d7312403-f167-4924-a3b5-89f0153b1767.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-24T15-19-11-180Z_7200c326-dc2c-4ece-a714-e37ace3804d2.jsonl):
  models gpt-6.3-astra
  effort high
  turns 6
  calls 91
  average context per call 70092
  working minutes 14.3
  input_tokens 269446
  output_tokens 22459
  cache_read_input_tokens 6108896
  cache_creation_input_tokens 0
  reasoning_output_tokens 2384
  subagents unmeasured (pi)

seat C (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon-issues-chart-epic-review/1693bf02-e321-4af1-bbad-57ae3de4698b.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/e84f2e3b-01f4-4ba1-b2b4-124b6c2ed701.jsonl):
  models claude-fable-5-2
  effort high
  turns 6
  calls unavailable
  working minutes 25.3
  first turn in window 2026-12-24T08:50:29.173Z 2.5 min
  input_tokens 171
  output_tokens 143342
  cache_read_input_tokens 10758736
  cache_creation_input_tokens 627051
  subagents calls 0, input_tokens 0, output_tokens 0, cache_read_input_tokens 0, cache_creation_input_tokens 0
  session /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon-issues-chart-epic-review/1693bf02-e321-4af1-bbad-57ae3de4698b.jsonl totalCostUSD 10.107248499999999 (whole-session figure; can include other charts)

seat C: usage unmeasured (/home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon-issues-chart-faults-before-merge/679e50eb-a292-48eb-8873-8e22427568e7.jsonl: field effort missing)

operator turns
  2026-12-24T08:49:07.926Z 3.6 min, output A=9866 B=3544 C=14421
  2026-12-24T08:54:59.400Z 0.1 min, output A=576 B=0 C=0
  2026-12-24T08:55:58.390Z 2.0 min, output A=7431 B=0 C=0
  2026-12-24T09:05:05.482Z 0.5 min, output A=2569 B=0 C=0
  2026-12-24T09:21:49.270Z 6.9 min, output A=5740 B=0 C=0
  2026-12-24T09:28:40.887Z 0.7 min, output A=28 B=0 C=0
  2026-12-24T09:29:20.788Z 1.3 min, output A=29 B=0 C=0
  2026-12-24T09:30:38.092Z 2.8 min, output A=26 B=0 C=0
  2026-12-24T09:33:27.673Z 2.6 min, output A=26 B=0 C=0
  2026-12-24T09:36:05.115Z 3.3 min, output A=5488 B=0 C=0
  2026-12-24T10:06:20.815Z 0.3 min, output A=1859 B=0 C=0
  2026-12-24T12:37:33.789Z 5.3 min, output A=7420 B=3857 C=22634
  2026-12-24T12:51:41.641Z 2.9 min, output A=5313 B=1707 C=12904
  2026-12-24T12:57:36.383Z 3.7 min, output A=14150 B=0 C=0
  2026-12-24T13:03:22.531Z 0.8 min, output A=1733 B=0 C=0
  2026-12-24T13:20:05.042Z 5.7 min, output A=5962 B=0 C=0
  2026-12-24T13:25:47.249Z 2.1 min, output A=39 B=0 C=0
  2026-12-24T13:27:55.212Z incomplete (reply not finished before the next operator message or the window end), output A=0 B=0 C=0
  2026-12-24T13:28:53.801Z 0.6 min, output A=1950 B=0 C=0
  2026-12-24T13:29:27.655Z incomplete (reply not finished before the next operator message or the window end), output A=0 B=0 C=0
  2026-12-24T13:29:52.130Z 1.9 min, output A=2080 B=0 C=0
  2026-12-24T13:31:44.908Z 3.2 min, output A=33 B=0 C=0
  2026-12-24T13:34:54.295Z incomplete (reply not finished before the next operator message or the window end), output A=0 B=0 C=0
  2026-12-24T13:35:42.321Z 0.1 min, output A=603 B=0 C=0
  2026-12-24T13:39:40.502Z 0.1 min, output A=549 B=0 C=0
  2026-12-24T13:41:09.557Z 10.6 min, output A=3388 B=0 C=0
  2026-12-24T14:52:50.602Z 0.6 min, output A=4440 B=0 C=0
  2026-12-24T14:58:07.827Z 0.1 min, output A=554 B=0 C=0
  2026-12-24T15:01:36.304Z 0.1 min, output A=937 B=0 C=0
  2026-12-24T15:07:58.014Z 0.1 min, output A=896 B=0 C=0
  2026-12-24T15:08:47.144Z 7.6 min, output A=28035 B=2417 C=18348
  2026-12-24T15:18:56.989Z 17.0 min, output A=35964 B=10934 C=75035
  total operator wait 86.7 min
