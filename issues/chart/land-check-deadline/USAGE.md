chart land-check-deadline - operator wait 31.6 min, operator turns 1; A=48788, B=120738, D=7630, C=unmeasured output

window 2026-12-06T14:47:27.000Z to 2026-12-06T15:19:03.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/4dace0c5-aa4d-487d-918e-f0f17e4c4469.jsonl):
  models claude-opus-5-5
  effort high
  turns 1
  calls 47
  average context per call 237516
  working minutes 31.6
  first turn in window 2026-12-06T14:45:23.182Z 31.6 min
  input_tokens 106
  output_tokens 48788
  cache_read_input_tokens 11060204
  cache_creation_input_tokens 102961

seat B (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/c6ecc103-7730-4361-8721-0df9abec1547.jsonl):
  models claude-fable-5-2
  effort high
  turns 4
  calls 49
  average context per call 190654
  working minutes 22.1
  first turn in window 2026-12-06T14:48:09.530Z 11.4 min
  input_tokens 99
  output_tokens 120738
  cache_read_input_tokens 9037748
  cache_creation_input_tokens 304175

seat D (harness pi, sessions /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-06T14-48-16-181Z_76f4ad70-2189-4130-8125-49873316c78b.jsonl):
  models gpt-6.2-astra
  effort high
  turns 2
  calls 17
  average context per call 41404
  working minutes 4.2
  first turn in window 2026-12-06T14:48:24.460Z 1.1 min
  input_tokens 51958
  output_tokens 7630
  cache_read_input_tokens 651904
  cache_creation_input_tokens 0
  reasoning_output_tokens 754

seat C: usage unmeasured (unknown harness agy)

operator turns
  2026-12-06T14:45:23.182Z 31.6 min, output A=48788 B=120738 D=7630
  total operator wait 31.6 min
