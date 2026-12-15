chart timings-reread - operator wait 22.2 min, operator turns 1; A=23265 (subagents 0), B=2241 (subagents unmeasured), C=51095 (subagents 17809), D=unmeasured output

window 2026-12-14T21:37:34.000Z to 2026-12-14T21:59:56.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/4c2bd2ec-59be-4384-b293-731fa3a61775.jsonl):
  models claude-opus-5-5
  effort medium
  turns 1
  calls 30
  average context per call 136552
  working minutes 22.2
  first turn in window 2026-12-14T21:37:02.121Z 22.2 min
  input_tokens 58
  output_tokens 23265
  cache_read_input_tokens 3996889
  cache_creation_input_tokens 99612
  subagents calls 0, input_tokens 0, output_tokens 0, cache_read_input_tokens 0, cache_creation_input_tokens 0

seat B (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-14T21-14-03-468Z_031624c6-adee-4a3a-9f41-fddf1daabffd.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-14T21-39-52-241Z_db779c83-132d-40b0-aca9-7e0c0361df59.jsonl):
  models gpt-6.3-astra
  effort high
  turns 1
  calls 12
  average context per call 22978
  working minutes 1.3
  input_tokens 31925
  output_tokens 2241
  cache_read_input_tokens 243810
  cache_creation_input_tokens 0
  reasoning_output_tokens 231
  subagents unmeasured (pi)

seat C (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/dec18f30-eba3-4ff1-9ac8-35e2b9f6bac3.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/4eef09a3-dd8d-476d-9311-3fcc88ce713f.jsonl):
  models claude-fable-5-2
  effort high
  turns 1
  calls 24
  average context per call 92478
  working minutes 5.6
  input_tokens 47
  output_tokens 33286
  cache_read_input_tokens 2113148
  cache_creation_input_tokens 106286
  subagents calls 16, input_tokens 32, output_tokens 17809, cache_read_input_tokens 786973, cache_creation_input_tokens 88000

seat D: usage unmeasured (unknown harness agy)
seat D: usage unmeasured (unknown harness agy)

operator turns
  2026-12-14T21:37:02.121Z 22.2 min, output A=23265 B=2241 C=33286
  total operator wait 22.2 min
