# Brief: fresh-eyes review of the framework lean program

## Operator question (2026-12-05, verbatim)

"What I want to focus on right now is looking from your perspective and your consultant's perspective whether everything that is being run in the framework right now is sufficient to cut it down. Look at the actual charting that we are doing actively now in the framework charting slot A. We are actually reducing the number of tests even more, but I just want to see your input and the consultant's input to maybe give a fresh light if possible. The whole goal of this process is cutting down unnecessary things that are no longer valid for modern agents from the past 2-3 months."

## Where to read (framework repo /home/ivan/Work/infra/tamdoma/framework, read-only)

- The program: issues/chart/framework-lean/ (INTAKE.md has the operator's goals verbatim; forks/signposts.md; forks/split.md; slots/map-merged.md lists every lean-* chart).
- Handed off: issues/chart/lean-tests/ (CHART.md, forks/). `akrogon status` in the framework repo shows its leaves.
- Active now in the framework door: issues/chart/lean-check-classes/ (CHART.md, forks/, slots/map-merged.md). Open fork: split.
- Waiting: issues/chart/lean-*/ (walk-control, astro-lane, skill-text, thin-skills, shared-libraries, ship-deletions, batch-context, removals) and lean-scoreboard (baselines).
- What runs: package.json scripts, issues/config.yaml, .claude/hooks/, .claude/settings*.json, .claude/skills/, .claude/workflow/. Records: issues/verify-runs.jsonl, issues/timings.jsonl, learnings/LESSONS.md.

## Your task

Give an independent second opinion; do not re-argue forks the operator already took unless you have a concrete fact against one. For each point cite path:line, commit or a dated outside source.

1. What still runs today (per tool call, per session, per leaf, per merge) that a current coding agent (models and harnesses of 2026-09 to 2026-12) no longer needs, and that no lean-* chart plans to cut? Rank by measured or countable cost: time, tokens, failures or false stops.
2. What do the lean charts plan to keep that you would cut, and why it is no longer needed now?
3. What do they plan to cut that you would keep, because it still catches a real failure (name the failure and its record)?
4. Practitioner evidence from 2026-09 to 2026-12 on what guardrails, hooks, tests and skill text current agents still need versus what has become overhead. Name sources with dates; say when you found nothing.
5. The single change with the largest saving that is not yet on any chart.

Write to /home/ivan/Work/infra/akrogon/issues/chart/solo-leaf-implement/slots/lean-review-<your letter>.md, under 700 words, and report back with its path. Do not message the framework door or its consultants; change no file outside your answer file.
