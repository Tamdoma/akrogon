chart final-contract-check - operator wait 17.4 min, operator turns 3; A=64815, C=6055, D=37731, E=53672, B=unmeasured output

window 2026-12-11T16:55:42.000Z to 2026-12-11T17:16:12.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/7656772f-04ea-4e90-b365-d7b255779e83.jsonl):
  models claude-opus-5-5
  effort high
  turns 3
  calls 55
  average context per call 248422
  working minutes 17.4
  first turn in window 2026-12-11T16:55:23.102Z 6.6 min
  input_tokens 150
  output_tokens 64815
  cache_read_input_tokens 13451929
  cache_creation_input_tokens 211125

seat C (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-09T11-08-55-740Z_6531cb8f-40ae-43dc-8522-d5825536c094.jsonl):
  models gpt-6.2-astra
  effort high
  turns 6
  calls 29
  average context per call 176123
  working minutes 4.5
  first turn in window 2026-12-11T16:57:41.676Z 1.2 min
  input_tokens 191083
  output_tokens 6055
  cache_read_input_tokens 4916480
  cache_creation_input_tokens 0
  reasoning_output_tokens 1069

seat D (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-10T10-03-38-585Z_18b7c4b7-361a-4dec-958e-7d895a59c7c8.jsonl):
  models muse-wonder-1.0
  effort high
  turns 6
  calls 81
  average context per call 328200
  working minutes 6.8
  first turn in window 2026-12-11T16:57:41.885Z 2.4 min
  input_tokens 766915
  output_tokens 37731
  cache_read_input_tokens 25817292
  cache_creation_input_tokens 0
  reasoning_output_tokens 18416

seat E (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/c6045ef5-e1e2-40a0-99c0-9c989816375c.jsonl):
  models claude-fable-5-2
  effort high
  turns 6
  calls 48
  average context per call 131805
  working minutes 9.2
  first turn in window 2026-12-11T16:57:42.120Z 3.5 min
  input_tokens 102
  output_tokens 53672
  cache_read_input_tokens 6149923
  cache_creation_input_tokens 176632

seat B: usage unmeasured (unknown harness agy)

operator turns
  2026-12-11T16:55:23.102Z 6.6 min, output A=24819 C=1727 D=11190 E=19913
  2026-12-11T17:02:22.387Z 0.3 min, output A=2366 C=0 D=0 E=0
  2026-12-11T17:05:46.845Z 10.4 min, output A=38959 C=4328 D=26541 E=33759
  total operator wait 17.4 min
