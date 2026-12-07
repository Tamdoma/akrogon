chart land-light-runs - operator wait 30.9 min, operator turns 19; A=93137 output

window 2026-12-06T09:47:22.000Z to 2026-12-06T18:32:37.000Z, 2026-12-07T07:29:05.000Z to 2026-12-07T07:31:00.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/9a605da1-8d65-4859-92a8-cd3775ce1134.jsonl):
  models claude-opus-5-5
  effort high
  turns 19
  calls 130
  average context per call 138226
  working minutes 30.9
  first turn in window 2026-12-06T09:46:25.408Z 8.8 min
  input_tokens 285
  output_tokens 93137
  cache_read_input_tokens 17360432
  cache_creation_input_tokens 608642

operator turns
  2026-12-06T09:46:25.408Z 8.8 min, output A=22043
  2026-12-06T09:57:17.568Z 6.6 min, output A=15200
  2026-12-06T10:14:08.981Z 0.5 min, output A=2181
  2026-12-06T11:09:29.901Z 0.9 min, output A=4878
  2026-12-06T11:10:55.106Z 0.6 min, output A=3372
  2026-12-06T12:11:00.605Z 1.0 min, output A=5075
  2026-12-06T14:44:31.738Z 1.7 min, output A=5486
  2026-12-06T14:47:14.051Z 0.2 min, output A=810
  2026-12-06T14:51:03.475Z 0.1 min, output A=399
  2026-12-06T14:51:42.626Z 0.1 min, output A=745
  2026-12-06T14:54:36.463Z 1.0 min, output A=4924
  2026-12-06T15:45:20.414Z 1.2 min, output A=6551
  2026-12-06T16:20:14.680Z 0.1 min, output A=414
  2026-12-06T16:21:08.248Z 4.9 min, output A=8823
  2026-12-06T16:50:38.368Z 0.4 min, output A=1191
  2026-12-06T16:51:07.418Z 0.9 min, output A=3870
  2026-12-06T18:02:25.661Z 0.5 min, output A=2006
  2026-12-06T18:31:39.742Z 1.0 min, output A=4821
  2026-12-07T07:28:33.615Z 0.5 min, output A=2426
  total operator wait 30.9 min
