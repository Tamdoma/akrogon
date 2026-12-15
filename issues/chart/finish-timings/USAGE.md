chart finish-timings - operator wait 15.9 min, operator turns 1; A=19881 (subagents 0), B=1527 (subagents unmeasured), C=12675 (subagents 0), D=78143 (subagents unmeasured) output

window 2026-12-15T09:12:07.000Z to 2026-12-15T09:28:10.747Z (open)

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/a7d71b92-df90-4d8c-bf24-604da387937d.jsonl):
  models claude-opus-5-5
  effort medium
  turns 1
  calls 16
  average context per call 156140
  working minutes 15.9
  first turn in window 2026-12-15T09:12:02.239Z 15.9 min
  input_tokens 30
  output_tokens 19881
  cache_read_input_tokens 2349473
  cache_creation_input_tokens 148739
  subagents calls 0, input_tokens 0, output_tokens 0, cache_read_input_tokens 0, cache_creation_input_tokens 0

seat B (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon-issues-chart-tier-no-github--/2026-12-15T08-56-25-283Z_de542cad-1b80-4a70-be97-8872a6652f41.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-15T09-17-13-874Z_71687e6e-7cda-4c76-8290-c21e5eb07670.jsonl):
  models gpt-6.3-astra
  effort high
  turns 1
  calls 9
  average context per call 26190
  working minutes 1.0
  input_tokens 33725
  output_tokens 1527
  cache_read_input_tokens 201987
  cache_creation_input_tokens 0
  reasoning_output_tokens 217
  subagents unmeasured (pi)

seat C (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon-issues-chart-tier-no-github/8cb6e4ec-f9dd-4f2d-a5da-0432a3448ad2.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/6aa92fc1-1c33-445a-a3ce-8994a5c2059d.jsonl):
  models claude-fable-5-2
  effort high
  turns 1
  calls 9
  average context per call 98379
  working minutes 1.9
  input_tokens 18
  output_tokens 12675
  cache_read_input_tokens 771407
  cache_creation_input_tokens 113986
  subagents calls 0, input_tokens 0, output_tokens 0, cache_read_input_tokens 0, cache_creation_input_tokens 0

seat D (harness agy, sessions /home/ivan/.gemini/antigravity-cli/conversations/a9ac9204-3db6-46f4-831d-7ccea2162810.db + /home/ivan/.gemini/antigravity-cli/conversations/096775ce-0a2a-4460-93d3-f9c09be45fc5.db):
  models gemini-4-neon-xhigh
  turns 1
  calls 30
  average context per call 175491
  working minutes 9.9
  input_tokens 278461
  cache_read_input_tokens 4986274
  output_tokens 78143
  subagents unmeasured (agy)

operator turns
  2026-12-15T09:12:02.239Z 15.9 min, output A=19881 B=1527 C=12675 D=78143
  total operator wait 15.9 min
