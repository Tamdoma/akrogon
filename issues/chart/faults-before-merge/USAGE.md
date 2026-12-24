chart faults-before-merge - operator wait 309.2 min, operator turns 123; A=3942624 (subagents 3347106), B=50609 (subagents unmeasured), C=170978 (subagents 0), D=187491 (subagents unmeasured) output

window 2026-12-23T16:45:34.000Z to 2026-12-24T08:02:22.874Z (open)

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/0b8d7b79-ca77-48c8-852b-37cec0ac087c.jsonl):
  models claude-opus-5-6
  effort high
  turns 120
  calls 612
  average context per call 192186
  working minutes 309.2
  first turn in window 2026-12-23T16:45:29.170Z 83.2 min (opening reply was split across turns; not the whole map cost)
  input_tokens 1304
  output_tokens 595518
  cache_read_input_tokens 113729003
  cache_creation_input_tokens 3887541
  subagents calls 2115, input_tokens 4244, output_tokens 3347106, cache_read_input_tokens 259334208, cache_creation_input_tokens 23152660

seat B (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-23T16-46-43-479Z_8c296e86-d29e-44c4-b172-38b926c173b4.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon-issues-chart-faults-before-merge--/2026-12-24T07-48-25-377Z_6f817404-c09e-4b96-b6d4-e3a758240eb0.jsonl):
  models gpt-6.3-astra
  effort high
  turns 9
  calls 171
  average context per call 113854
  working minutes 31.2
  first turn in window 2026-12-23T16:46:44.522Z 5.0 min
  input_tokens 411758
  output_tokens 50609
  cache_read_input_tokens 19057345
  cache_creation_input_tokens 0
  reasoning_output_tokens 7493
  subagents unmeasured (pi)

seat C (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/8eb3b59e-abd0-44af-8900-2d524be44280.jsonl):
  models claude-fable-5-2
  effort high
  turns 9
  calls unavailable
  working minutes 32.2
  first turn in window 2026-12-23T16:46:43.554Z 4.8 min
  input_tokens 191
  output_tokens 170978
  cache_read_input_tokens 14268385
  cache_creation_input_tokens 587242
  subagents calls 0, input_tokens 0, output_tokens 0, cache_read_input_tokens 0, cache_creation_input_tokens 0
  session /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/8eb3b59e-abd0-44af-8900-2d524be44280.jsonl totalCostUSD 20.046149799999995 (whole-session figure; can include other charts)

seat D (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon-issues-chart-faults-before-merge--/2026-12-23T23-59-46-662Z_8fe497ff-835f-4ab5-bec8-23656db384cf.jsonl):
  models gemini-4-neon
  effort xhigh
  turns 2
  calls 78
  average context per call 316916
  working minutes 28.4
  first turn in window 2026-12-23T23:59:48.766Z 0.0 min
  input_tokens 584421
  output_tokens 187491
  cache_read_input_tokens 24135019
  cache_creation_input_tokens 0
  reasoning_output_tokens 120327
  subagents unmeasured (pi)

seat C: usage unmeasured (/home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon-issues-chart-faults-before-merge/679e50eb-a292-48eb-8873-8e22427568e7.jsonl: field effort missing)

operator turns
  2026-12-23T16:45:29.170Z 83.2 min, output A=169667 B=31202 C=91174 D=0
  2026-12-23T18:19:48.253Z 12.5 min, output A=23773 B=0 C=0 D=0
  2026-12-23T18:36:08.429Z 0.9 min, output A=3168 B=0 C=0 D=0
  2026-12-23T18:42:56.959Z 1.0 min, output A=2327 B=0 C=0 D=0
  2026-12-23T18:44:03.448Z 0.2 min, output A=1347 B=0 C=0 D=0
  2026-12-23T18:59:26.064Z 3.3 min, output A=8424 B=0 C=0 D=0
  2026-12-23T19:02:53.360Z 0.3 min, output A=2355 B=0 C=0 D=0
  2026-12-23T19:04:25.883Z 0.1 min, output A=597 B=0 C=0 D=0
  2026-12-23T19:05:24.450Z 0.1 min, output A=406 B=0 C=0 D=0
  2026-12-23T19:06:46.329Z 5.2 min, output A=18926 B=6264 C=18146 D=0
  2026-12-23T19:13:08.074Z 0.1 min, output A=763 B=0 C=7466 D=0
  2026-12-23T19:13:54.637Z 8.7 min, output A=11388 B=7148 C=19676 D=0
  2026-12-23T19:23:27.028Z 27.3 min, output A=27606 B=0 C=0 D=0
  2026-12-23T19:51:04.360Z 1.7 min, output A=3796 B=0 C=0 D=0
  2026-12-23T19:52:59.622Z 11.8 min, output A=8606 B=0 C=0 D=0
  2026-12-23T20:06:33.206Z 0.5 min, output A=3505 B=0 C=0 D=0
  2026-12-23T20:21:13.745Z 6.5 min, output A=4224 B=0 C=0 D=0
  2026-12-23T20:28:09.376Z 0.1 min, output A=264 B=0 C=0 D=0
  2026-12-23T20:32:33.424Z 4.9 min, output A=9677 B=0 C=0 D=0
  2026-12-23T21:40:05.983Z 5.2 min, output A=4956 B=0 C=0 D=0
  2026-12-23T21:45:16.106Z 0.3 min, output A=56 B=0 C=0 D=0
  2026-12-23T21:45:33.847Z 1.0 min, output A=58 B=0 C=0 D=0
  2026-12-23T21:46:30.922Z 0.4 min, output A=76 B=0 C=0 D=0
  2026-12-23T21:46:52.840Z 0.2 min, output A=98 B=0 C=0 D=0
  2026-12-23T21:47:02.418Z 0.3 min, output A=71 B=0 C=0 D=0
  2026-12-23T21:47:22.982Z 1.3 min, output A=106 B=0 C=0 D=0
  2026-12-23T21:48:38.979Z 1.2 min, output A=75 B=0 C=0 D=0
  2026-12-23T21:49:48.286Z 2.0 min, output A=3348 B=0 C=0 D=0
  2026-12-23T22:40:43.464Z 4.3 min, output A=5528 B=0 C=0 D=0
  2026-12-23T22:45:00.948Z 0.8 min, output A=49 B=0 C=0 D=0
  2026-12-23T22:45:48.461Z 0.7 min, output A=37 B=0 C=0 D=0
  2026-12-23T22:46:30.126Z 0.1 min, output A=104 B=0 C=0 D=0
  2026-12-23T22:46:35.987Z 0.7 min, output A=51 B=0 C=0 D=0
  2026-12-23T22:47:17.994Z 0.2 min, output A=111 B=0 C=0 D=0
  2026-12-23T22:47:27.118Z 0.6 min, output A=89 B=0 C=0 D=0
  2026-12-23T22:48:00.477Z 0.3 min, output A=64 B=0 C=0 D=0
  2026-12-23T22:48:19.549Z 0.6 min, output A=42 B=0 C=0 D=0
  2026-12-23T22:48:57.151Z 4.4 min, output A=8021 B=0 C=0 D=0
  2026-12-23T23:02:40.113Z 2.2 min, output A=8565 B=0 C=0 D=0
  2026-12-23T23:05:47.464Z 5.5 min, output A=17446 B=0 C=0 D=0
  2026-12-23T23:11:43.556Z 0.1 min, output A=670 B=0 C=0 D=0
  2026-12-23T23:12:49.834Z 0.0 min, output A=45 B=0 C=0 D=0
  2026-12-23T23:13:15.426Z 0.3 min, output A=1748 B=0 C=0 D=0
  2026-12-23T23:13:57.501Z 0.0 min, output A=41 B=0 C=0 D=0
  2026-12-23T23:14:06.816Z 0.2 min, output A=1479 B=0 C=0 D=0
  2026-12-23T23:14:35.028Z 0.7 min, output A=2745 B=0 C=0 D=0
  2026-12-23T23:15:18.097Z 0.0 min, output A=38 B=0 C=0 D=0
  2026-12-23T23:15:48.926Z 0.0 min, output A=41 B=0 C=0 D=0
  2026-12-23T23:15:52.715Z 0.5 min, output A=3143 B=0 C=0 D=0
  2026-12-23T23:16:22.857Z 0.0 min, output A=38 B=0 C=0 D=0
  2026-12-23T23:16:34.432Z 0.0 min, output A=29 B=0 C=0 D=0
  2026-12-23T23:16:57.214Z 0.0 min, output A=41 B=0 C=0 D=0
  2026-12-23T23:19:03.143Z 0.0 min, output A=31 B=0 C=0 D=0
  2026-12-23T23:20:57.378Z 0.0 min, output A=32 B=0 C=0 D=0
  2026-12-23T23:21:06.421Z 0.2 min, output A=1394 B=0 C=0 D=0
  2026-12-23T23:21:54.712Z 1.9 min, output A=5633 B=0 C=0 D=0
  2026-12-23T23:24:46.173Z 0.0 min, output A=89 B=0 C=0 D=0
  2026-12-23T23:25:00.457Z 0.0 min, output A=37 B=0 C=0 D=0
  2026-12-23T23:25:13.652Z 0.0 min, output A=31 B=0 C=0 D=0
  2026-12-23T23:25:33.040Z 0.0 min, output A=33 B=0 C=0 D=0
  2026-12-23T23:26:45.774Z 0.2 min, output A=1072 B=0 C=0 D=0
  2026-12-23T23:27:13.660Z 0.0 min, output A=72 B=0 C=0 D=0
  2026-12-23T23:27:38.490Z 0.0 min, output A=36 B=0 C=0 D=0
  2026-12-23T23:27:40.212Z 0.4 min, output A=3055 B=0 C=0 D=0
  2026-12-23T23:28:07.168Z 0.3 min, output A=1607 B=0 C=0 D=0
  2026-12-23T23:28:42.905Z 0.0 min, output A=33 B=0 C=0 D=0
  2026-12-23T23:29:04.191Z 0.0 min, output A=30 B=0 C=0 D=0
  2026-12-23T23:29:07.143Z 0.2 min, output A=1498 B=0 C=0 D=0
  2026-12-23T23:29:41.273Z 0.0 min, output A=65 B=0 C=0 D=0
  2026-12-23T23:29:51.526Z 5.2 min, output A=8679 B=0 C=0 D=0
  2026-12-23T23:35:05.335Z 1.6 min, output A=160 B=0 C=0 D=0
  2026-12-23T23:36:41.403Z 0.4 min, output A=152 B=0 C=0 D=0
  2026-12-23T23:37:03.942Z 0.5 min, output A=206 B=0 C=0 D=0
  2026-12-23T23:37:30.992Z 2.7 min, output A=10336 B=0 C=0 D=0
  2026-12-23T23:43:23.391Z 3.5 min, output A=9195 B=0 C=19808 D=0
  2026-12-23T23:48:13.150Z 3.0 min, output A=10428 B=0 C=14708 D=0
  2026-12-23T23:53:13.385Z 0.1 min, output A=848 B=0 C=0 D=0
  2026-12-23T23:54:24.141Z 0.3 min, output A=1468 B=0 C=0 D=0
  2026-12-23T23:55:12.701Z 1.4 min, output A=2454 B=0 C=0 D=0
  2026-12-23T23:56:39.451Z 1.6 min, output A=3606 B=0 C=0 D=0
  2026-12-23T23:58:15.426Z 0.7 min, output A=4221 B=0 C=0 D=0
  2026-12-23T23:59:13.664Z 0.9 min, output A=5614 B=0 C=0 D=6135
  2026-12-24T00:02:19.036Z 0.4 min, output A=2771 B=0 C=0 D=8457
  2026-12-24T00:04:52.764Z 0.3 min, output A=1880 B=0 C=0 D=12874
  2026-12-24T00:06:21.131Z 0.1 min, output A=893 B=0 C=0 D=17870
  2026-12-24T00:09:03.379Z 0.2 min, output A=1032 B=0 C=0 D=0
  2026-12-24T00:09:13.206Z 0.1 min, output A=883 B=0 C=0 D=8232
  2026-12-24T00:10:01.643Z 0.4 min, output A=2526 B=0 C=0 D=7269
  2026-12-24T00:11:40.851Z 0.2 min, output A=1044 B=0 C=0 D=0
  2026-12-24T00:14:12.298Z 1.9 min, output A=6069 B=0 C=0 D=57867
  2026-12-24T00:19:29.205Z 0.3 min, output A=1704 B=0 C=0 D=14159
  2026-12-24T00:20:51.810Z 0.1 min, output A=773 B=0 C=0 D=1300
  2026-12-24T00:21:30.796Z 0.1 min, output A=7 B=0 C=0 D=4662
  2026-12-24T00:21:38.824Z 0.1 min, output A=449 B=0 C=0 D=0
  2026-12-24T00:21:46.504Z 0.2 min, output A=1093 B=0 C=0 D=5149
  2026-12-24T00:23:07.749Z 3.1 min, output A=11092 B=0 C=0 D=35524
  2026-12-24T00:27:46.965Z 4.1 min, output A=17444 B=0 C=0 D=7993
  2026-12-24T00:32:47.633Z 3.7 min, output A=13470 B=0 C=0 D=0
  2026-12-24T00:37:36.341Z 3.7 min, output A=11459 B=0 C=0 D=0
  2026-12-24T00:42:18.285Z 0.3 min, output A=2071 B=0 C=0 D=0
  2026-12-24T00:44:04.967Z 4.0 min, output A=14257 B=0 C=0 D=0
  2026-12-24T00:51:35.889Z 2.5 min, output A=3087 B=0 C=0 D=0
  2026-12-24T00:54:07.846Z incomplete (reply not finished before the next operator message or the window end), output A=0 B=0 C=0 D=0
  2026-12-24T00:56:11.768Z 0.4 min, output A=2561 B=0 C=0 D=0
  2026-12-24T00:57:25.403Z 6.2 min, output A=7536 B=0 C=0 D=0
  2026-12-24T01:03:40.198Z 1.0 min, output A=506 B=0 C=0 D=0
  2026-12-24T01:04:37.907Z incomplete (reply not finished before the next operator message or the window end), output A=0 B=0 C=0 D=0
  2026-12-24T01:05:50.580Z 2.3 min, output A=1812 B=0 C=0 D=0
  2026-12-24T01:08:11.288Z incomplete (reply not finished before the next operator message or the window end), output A=0 B=0 C=0 D=0
  2026-12-24T01:09:21.428Z 0.1 min, output A=553 B=0 C=0 D=0
  2026-12-24T01:10:52.684Z 2.9 min, output A=5294 B=0 C=0 D=0
  2026-12-24T01:14:59.998Z 3.1 min, output A=12049 B=0 C=0 D=0
  2026-12-24T01:53:51.164Z 4.9 min, output A=5077 B=0 C=0 D=0
  2026-12-24T01:58:48.046Z 2.3 min, output A=28 B=0 C=0 D=0
  2026-12-24T02:01:05.675Z 0.5 min, output A=15 B=0 C=0 D=0
  2026-12-24T02:01:37.763Z 0.2 min, output A=14 B=0 C=0 D=0
  2026-12-24T02:01:47.786Z 1.3 min, output A=17 B=0 C=0 D=0
  2026-12-24T02:03:06.169Z 0.4 min, output A=14 B=0 C=0 D=0
  2026-12-24T02:03:29.055Z 0.1 min, output A=15 B=0 C=0 D=0
  2026-12-24T02:03:38.042Z 0.9 min, output A=34 B=0 C=0 D=0
  2026-12-24T02:04:33.210Z 0.6 min, output A=29 B=0 C=0 D=0
  2026-12-24T02:05:11.590Z 7.9 min, output A=18834 B=0 C=0 D=0
  2026-12-24T07:41:47.231Z 20.5 min, output A=15183 B=5995 C=0 D=0
  total operator wait 309.2 min
