chart autopilot-lean - operator wait 102.3 min, operator turns 18; A=224540, B=303225, C=46583, D=unmeasured output

window 2026-12-12T18:29:29.000Z to 2026-12-12T20:45:34.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/8e37947e-329c-4d38-99a7-130144f72d13.jsonl):
  models claude-opus-5-5
  effort high
  turns 18
  calls 214
  average context per call 223479
  working minutes 102.3
  first turn in window 2026-12-12T18:29:11.619Z 3.8 min
  input_tokens 498
  output_tokens 224540
  cache_read_input_tokens 47094880
  cache_creation_input_tokens 729066

seat B (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/6f35cf44-2824-4079-a184-5eec151ef273.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/82f9a140-c4a9-4937-b4e8-79223c5e0c65.jsonl):
  models claude-fable-5-2
  effort high
  turns 13
  calls 104
  average context per call 210617
  working minutes 60.9
  first turn in window 2026-12-12T18:30:57.278Z 11.7 min
  input_tokens 214
  output_tokens 303225
  cache_read_input_tokens 21101495
  cache_creation_input_tokens 802436
  session /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/6f35cf44-2824-4079-a184-5eec151ef273.jsonl totalCostUSD 34.95731010000001 (whole-session figure; can include other charts)

seat C (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-12T18-30-57-539Z_5459bad5-0764-4a12-aec7-ce48b64aa972.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-12T20-29-16-901Z_1e5b2ea5-f853-4078-abdc-0f198911eec7.jsonl):
  models gpt-6.2-astra
  effort high
  turns 13
  calls 130
  average context per call 84117
  working minutes 25.9
  first turn in window 2026-12-12T18:30:58.279Z 2.6 min
  input_tokens 325480
  output_tokens 46583
  cache_read_input_tokens 10609792
  cache_creation_input_tokens 0
  reasoning_output_tokens 6309

seat D: usage unmeasured (unknown harness agy)
seat D: usage unmeasured (unknown harness agy)

operator turns
  2026-12-12T18:29:11.619Z 3.8 min, output A=15837 B=7997 C=5097
  2026-12-12T18:33:28.202Z 11.8 min, output A=20517 B=37406 C=61
  2026-12-12T18:49:02.185Z 0.5 min, output A=3212 B=0 C=0
  2026-12-12T18:55:56.186Z 14.1 min, output A=30238 B=53663 C=10554
  2026-12-12T19:12:30.248Z 0.1 min, output A=821 B=0 C=0
  2026-12-12T19:13:06.369Z 0.4 min, output A=2157 B=0 C=0
  2026-12-12T19:13:29.019Z 0.7 min, output A=4455 B=0 C=0
  2026-12-12T19:14:58.283Z 0.1 min, output A=7 B=0 C=0
  2026-12-12T19:15:23.133Z 7.8 min, output A=19301 B=30645 C=7491
  2026-12-12T19:23:38.231Z 0.3 min, output A=1698 B=0 C=0
  2026-12-12T19:27:44.420Z 14.8 min, output A=19887 B=57467 C=5890
  2026-12-12T19:42:48.170Z 0.1 min, output A=935 B=0 C=0
  2026-12-12T19:43:35.192Z 13.3 min, output A=15036 B=32602 C=4628
  2026-12-12T20:06:06.069Z 0.1 min, output A=640 B=0 C=0
  2026-12-12T20:08:34.832Z 13.1 min, output A=19868 B=29417 C=5916
  2026-12-12T20:22:04.066Z 0.1 min, output A=627 B=0 C=0
  2026-12-12T20:22:56.422Z 4.6 min, output A=29355 B=0 C=0
  2026-12-12T20:28:54.517Z 16.6 min, output A=39949 B=54028 C=6946
  total operator wait 102.3 min
