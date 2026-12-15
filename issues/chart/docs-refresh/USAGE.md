chart docs-refresh - operator wait 5.8 min, operator turns 2; A=40039 (subagents 0), B=13282 (subagents unmeasured), C=28254 (subagents 0), D=93312 (subagents unmeasured) output

window 2026-12-15T09:28:54.000Z to 2026-12-15T09:48:30.346Z (open)

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/bcb09ff0-9ebd-455c-92fa-03c2e2e4e6a6.jsonl):
  models claude-opus-5-5
  effort medium
  turns 2
  calls 21
  average context per call 225631
  working minutes 5.8
  first turn in window 2026-12-15T09:28:34.097Z 4.6 min (opening reply was split across turns; not the whole map cost)
  input_tokens 41
  output_tokens 40039
  cache_read_input_tokens 4302687
  cache_creation_input_tokens 435521
  subagents calls 0, input_tokens 0, output_tokens 0, cache_read_input_tokens 0, cache_creation_input_tokens 0

seat B (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-15T09-17-13-874Z_71687e6e-7cda-4c76-8290-c21e5eb07670.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-15T09-33-32-245Z_b004dc40-618d-4e75-b74c-aa946c84ecf3.jsonl):
  models gpt-6.3-astra
  effort high
  turns 1
  calls 38
  average context per call 83765
  working minutes 7.0
  input_tokens 128127
  output_tokens 13282
  cache_read_input_tokens 3054949
  cache_creation_input_tokens 0
  reasoning_output_tokens 990
  subagents unmeasured (pi)

seat C (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/6aa92fc1-1c33-445a-a3ce-8994a5c2059d.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/280481ef-ddcc-48c5-a55e-4c5aac9c73d1.jsonl):
  models claude-fable-5-2
  effort high
  turns 1
  calls 15
  average context per call 182911
  working minutes 6.0
  input_tokens 26
  output_tokens 28254
  cache_read_input_tokens 2213254
  cache_creation_input_tokens 530381
  subagents calls 0, input_tokens 0, output_tokens 0, cache_read_input_tokens 0, cache_creation_input_tokens 0

seat D (harness agy, sessions /home/ivan/.gemini/antigravity-cli/conversations/096775ce-0a2a-4460-93d3-f9c09be45fc5.db + /home/ivan/.gemini/antigravity-cli/conversations/80ab2bb8-a12c-43fa-9ed5-b586a6da0942.db):
  models gemini-4-neon-xhigh
  turns 1
  calls 46
  average context per call 296966
  working minutes 13.6
  input_tokens 1239883
  cache_read_input_tokens 12420555
  output_tokens 93312
  subagents unmeasured (agy)

operator turns
  2026-12-15T09:28:34.097Z 4.6 min, output A=32099 B=13282 C=28254 D=93312
  2026-12-15T09:47:18.354Z 1.1 min, output A=7940 B=0 C=0 D=0
  total operator wait 5.8 min
