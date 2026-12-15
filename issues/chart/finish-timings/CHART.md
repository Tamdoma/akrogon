# Chart: finish-timings

## Destination

Finishing slot A resets no longer re-reads the whole issues/timings.jsonl per leaf, and each visit's prompt row is still written once.

Shared map and rebuttals: ../tier-no-github/slots/merged/map.md

Route: lifecycle

## Forks taken

- [Signposts](forks/signposts.md): the session's signposts, copy
- [How finish looks up this visit's prompt row](forks/reader.md): the cached reader `wakeRows` at the same point, and the lesson line stays

## Open forks

## Fog

## Off route

- The other `readTimings` callers: none reads once per leaf.
- Retiring the lesson "Per-leaf timings.jsonl re-reads": `readTimings` stays exported and uncached, so the lesson rule keeps the line.

## Waiting steps

- none

## Done steps

- none

## Mode record

- mode 2026-12-15T08:19:45Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/a2b2cfc7-c2c5-4ad5-9742-8dad7f6f165f.jsonl: on full autopilot; handed tier-no-github (#214), finish-timings (#215); consultants B pi openai/gpt-6.3-astra high, C claude claude-fable-5-2 high, D agy gemini-4-neon xhigh (the same door-created consultants, t6cf t6ch t6cg, restarted); instruction "Run Akrogon next when you're done with every chart." (operator, door t65r, 2026-12-15, every handed chart)
- mode 2026-12-15T08:24:59Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/a2b2cfc7-c2c5-4ad5-9742-8dad7f6f165f.jsonl: changed list; handed docs-refresh added after tier-no-github (#214) and finish-timings (#215), full autopilot; docs-refresh takes the direct route and its text is written by agy gemini-4-neon high, both by the operator's words (issues/chart/docs-refresh/INTAKE.md `## Source: operator 2026-12-15 changed list`)
- mode 2026-12-15T09:11:51Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/a2b2cfc7-c2c5-4ad5-9742-8dad7f6f165f.jsonl: handover 2026-12-15T09:11:51Z /home/ivan/Work/infra/akrogon/issues/chart/finish-timings/door-reset.log: handed finish-timings (#215), docs-refresh; consultants B pi openai/gpt-6.3-astra high t6cz, C claude claude-fable-5-2 high t6d0, D agy gemini-4-neon xhigh t6d1 (door-created; restart each at its first exchange in a chart); signposts issues/chart/tier-no-github/forks/signposts.md; instructions "Run Akrogon next when you're done with every chart." (operator, door t65r, 2026-12-15, every handed chart) and "You also need to chart one more thing. We need to update the documentation for the entire Akrogon factory based on what we've done in the past 3 days. All of the updates, cost cuts, etc. Do not mention the cost cuts or updates themselves, just update the documentation where needed. Use AGY neon high to rewrite, and you can do this in manual route here." (operator, door t65r, 2026-12-15, docs-refresh only; A reads "manual route" as Direct, which wins over the autopilot rule)
- mode 2026-12-15T09:12:07Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/a7d71b92-df90-4d8c-bf24-604da387937d.jsonl: continue full autopilot (handover 2026-12-15T09:11:51Z)

## Autopilot

- switch-on: INTAKE.md `## Source: operator 2026-12-15 switch-on`
- consultant: B pi openai/gpt-6.3-astra high, C claude claude-fable-5-2 high, D agy gemini-4-neon xhigh (door-created)
- signposts: A, original in issues/chart/tier-no-github/forks/signposts.md
- route: lifecycle
- state (A, 2026-12-15T09:11:51Z): the session's map and its rebuttal round are done and shared: ../tier-no-github/slots/merged/map.md, with A's accepted corrections under `## Rebuttals`. No second map is needed.
- handed off: finish-timings/finish-wake-rows (issues/open/finish-timings/finish-wake-rows), 2026-12-15
- closed: none
- handoff review (A, 2026-12-15): one leaf, repo akrogon; seed-decision forks none; grants none; seats from machine config, no slots block; waiting steps none, drops none; no live run; pre-existing key parts: two resets finishing in one pass, the warning counts and the one-row replay, each with a readiness proof; leaf review 1 findings all fixed, no tree or scope change (slots/merged/leaf-review-1.md)
- friction: two probe runs failed on a `zod` import from outside the copy; their logs stay in direct/ because the harness refused the delete
- usage: USAGE.md (outcome done)

## Left open

- none

Handed off 2026-12-15
