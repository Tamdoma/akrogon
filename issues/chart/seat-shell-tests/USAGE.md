chart seat-shell-tests - operator wait 17.2 min, operator turns 3; A=31526, B=unmeasured, C=unmeasured output

window 2026-11-28T06:15:30.000Z to 2026-11-28T07:28:43.000Z

- window tokens and minutes show that usage and elapsed time changed; they do not show that dollar cost fell.
- a whole-session dollar figure covers the whole session and can include other charts' work; it is not this chart's cost.
- subagent usage is not counted.
- a turn runs from an operator message to the end of the reply before the next operator message; a codex turn runs from task_started to task_complete; operator wait is the sum of completed operator-turn spans.

seat A (harness claude, sessions /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/cbe6ffb3-cf96-4e61-ac35-95fbfe7b9209.jsonl):
  models claude-opus-5-5
  effort medium
  turns 3
  calls 28
  average context per call 169220
  working minutes 17.2
  first turn in window 2026-11-28T06:14:40.021Z 0.3 min
  input_tokens 59
  output_tokens 31526
  cache_read_input_tokens 4676190
  cache_creation_input_tokens 61899

seat B: usage unmeasured (unknown harness agy)
seat C: usage unmeasured (/home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-11-28T07-12-35-591Z_64cd3db2-b177-489b-8dfd-7b405bb066db.jsonl: field message.usage.reasoning missing)

operator turns
  2026-11-28T06:14:40.021Z 0.3 min, output A=2714
  2026-11-28T06:46:07.873Z 0.2 min, output A=793
  2026-11-28T07:11:55.559Z 16.7 min, output A=28019
  total operator wait 17.2 min
