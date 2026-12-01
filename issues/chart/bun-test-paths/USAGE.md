chart bun-test-paths - operator wait 2.3 min, operator turns 1; B=7142, A=4723, C=unmeasured output

window 2026-12-01T14:34:55.000Z to 2026-12-01T14:37:11.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat B (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-tamdoma-framework/06cab3c9-d2be-4cac-bce3-6fdcb983a9dd.jsonl):
  models claude-fable-5-2
  effort medium
  turns 1
  calls 8
  average context per call 225813
  working minutes 1.3
  first turn in window 2026-12-01T14:34:56.061Z 1.3 min
  input_tokens 17
  output_tokens 7142
  cache_read_input_tokens 1789218
  cache_creation_input_tokens 17269

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-tamdoma-framework/82bdece8-3026-499e-b118-70aa9bcfee91.jsonl):
  models claude-opus-5-5
  effort high
  turns 1
  calls 7
  average context per call 191430
  working minutes 2.3
  first turn in window 2026-12-01T14:11:31.308Z 2.3 min (opening reply was split across turns; not the whole map cost)
  input_tokens 17
  output_tokens 4723
  cache_read_input_tokens 1332461
  cache_creation_input_tokens 7532

seat C: usage unmeasured (unknown harness agy)

operator turns
  2026-12-01T14:11:31.308Z 2.3 min, output B=7142 A=5524
  total operator wait 2.3 min
