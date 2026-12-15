chart tier-no-github - operator wait 49.8 min, operator turns 1; A=43405 (subagents 0), B=29830 (subagents unmeasured), C=232091 (subagents 127553), D=298572 (subagents unmeasured) output

window 2026-12-15T08:19:45.000Z to 2026-12-15T09:11:22.049Z (open)

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/a2b2cfc7-c2c5-4ad5-9742-8dad7f6f165f.jsonl):
  models claude-opus-5-5
  effort medium
  turns 1
  calls 27
  average context per call 241211
  working minutes 49.8
  first turn in window 2026-12-15T08:19:40.017Z 49.8 min (opening reply was split across turns; not the whole map cost)
  input_tokens 49
  output_tokens 43405
  cache_read_input_tokens 5977750
  cache_creation_input_tokens 534904
  subagents calls 0, input_tokens 0, output_tokens 0, cache_read_input_tokens 0, cache_creation_input_tokens 0

seat B (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-14T22-04-37-303Z_86374e32-e653-43e8-bbb4-37c19179a06f.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon-issues-chart-tier-no-github--/2026-12-15T08-21-37-759Z_ede7677f-49e5-480c-9e7c-3664e7002c96.jsonl + /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon-issues-chart-tier-no-github--/2026-12-15T08-56-25-283Z_de542cad-1b80-4a70-be97-8872a6652f41.jsonl):
  models gpt-6.3-astra
  effort high
  turns 4
  calls 75
  average context per call 96824
  working minutes 16.4
  input_tokens 253038
  output_tokens 29830
  cache_read_input_tokens 7008749
  cache_creation_input_tokens 0
  reasoning_output_tokens 1976
  subagents unmeasured (pi)

seat C (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/b9850c77-6e7b-4bca-b0f3-0b65981bddb9.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon-issues-chart-tier-no-github/4da77f9f-231e-4d4b-9e61-baf0e9bcf0e6.jsonl + /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon-issues-chart-tier-no-github/8cb6e4ec-f9dd-4f2d-a5da-0432a3448ad2.jsonl):
  models claude-fable-5-2
  effort high
  turns 9
  calls 67
  average context per call 184617
  working minutes 15.9
  input_tokens 140
  output_tokens 104538
  cache_read_input_tokens 11437614
  cache_creation_input_tokens 931595
  subagents calls 54, input_tokens 108, output_tokens 127553, cache_read_input_tokens 6449824, cache_creation_input_tokens 2004836
  session /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon-issues-chart-tier-no-github/4da77f9f-231e-4d4b-9e61-baf0e9bcf0e6.jsonl totalCostUSD 48.9902442 (whole-session figure; can include other charts)

seat D (harness agy, sessions /home/ivan/.gemini/antigravity-cli/conversations/04f83ddb-4530-4f6a-abb7-5b44e72c360c.db + /home/ivan/.gemini/antigravity-cli/conversations/9c4fb983-5619-4295-a8e6-53b4beaf90f0.db + /home/ivan/.gemini/antigravity-cli/conversations/a9ac9204-3db6-46f4-831d-7ccea2162810.db):
  models gemini-4-neon-xhigh
  turns 4
  calls 153
  average context per call 195115
  working minutes 43.0
  input_tokens 1936039
  cache_read_input_tokens 27916532
  output_tokens 298572
  subagents unmeasured (agy)

operator turns
  2026-12-15T08:19:40.017Z 49.8 min, output A=43405 B=29830 C=104538 D=298572
  total operator wait 49.8 min
