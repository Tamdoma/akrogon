# Chart: catch up on a chart after time away

## Destination

The operator runs `revisit-issues` in a charting tab after time away and gets one short `elid` style answer about that tab's chart: what it is, what is done, what is left, whether landed or lingering work changed it, and one next step, with the waiting fork printed in full. One yes closes a chart that is no longer needed. Charting runs the same check when it picks up an old chart. The docs describe it.

Route: lifecycle

## Forks taken

- [signposts](forks/signposts.md): operator 2026-12-17, 1a, 2 in own words (this tab's chart, all open and handed-off charts as context), 3a plus the waiting fork in full, 4a, 5a, 6a `revisit-issues`
- [which chart](forks/tab-chart.md): A's pick, this tab's newest chart from the existing seat records
- [the check](forks/check.md): A's pick, one shared file, proof for every owed part, a `Checked:` line
- [after the reply](forks/settle.md): A's pick, charting's existing rules do every write
- [the report](forks/report.md): A's pick, five short parts in `elid` style, then the waiting fork in full
- [leaves](forks/leaves.md): A's pick, the skill, then the docs by agy Neon high

## Open forks

none

## Fog

## Off route

- A change to the `akrogon` command, a script, a validity score or an age limit: validity needs reading, and the existing listings are enough.
- A verdict on every open chart, and other repos: the operator chose this tab's chart, the rest is context.
- Marking charts when something merges: needs a dependency list charts do not have.
- Closing the old framework charts: the operator does that by running the skill there.

- `akrogon status --charts` counts an empty `## Taken` as answered: different mechanism, filed as https://github.com/Tamdoma/akrogon/issues/218
- `akrogon status` and `akrogon prune` disagree on a line like `Closed at intake ...`: different mechanism, filed as https://github.com/Tamdoma/akrogon/issues/219
- The autopilot hold rule tells doors apart by address, which a tab reuses: different mechanism, no failure observed, not filed.

## Waiting steps

- none

## Done steps

- Owner: door. Origin: `forks/leaves.md` `## Taken`, operator correction 2026-12-17. Action: update the docs pages listed there with an agy gemini-4-neon high subagent, and read the result against the merged skill. Due check: `git log --oneline -1 origin/main -- skills/revisit-issues/SKILL.md` prints a commit. Done check: the listed pages describe `revisit-issues` on origin/main and the docs tests pass. Done 2026-12-17: be3511e6 on origin/main, docs tests green, nine pictures completed on the operator's words.

## Mode record

- mode 2026-12-17T15:28:33Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/ea5bea25-1d52-4f2c-b154-2973115db007.jsonl: on semi-autopilot; handed chart-catchup; consultants B claude claude-fable-5-2 high, C pi openai/gpt-6.3-astra high (door-created)

## Autopilot

- switch-on: INTAKE.md `## Source: operator note 2026-12-17`
- consultant: B claude claude-fable-5-2 high, C pi openai/gpt-6.3-astra high (door-created)
- signposts: operator, original in forks/signposts.md
- route: lifecycle
- handed off: akrogon/revisit-skill
- removed before start, operator words 2026-12-17: akrogon/revisit-docs, now the waiting step
- friction: a checked run drops `HC_SESSION`, so a session inside it counts as outside hc unless the command sets it
- usage: USAGE.md

## Left open

- none

Handed off 2026-12-17
