# Chart: seat-isolation

## Destination

#208 is closed with its finding: the leaks were between benchmark trial arms readable by one user, production seats need reads outside their worktree, and no seat-launch code changes. Future trials isolate compared arms before any arm starts.

Route: lifecycle

## Forks taken

- [isolate-or-close](forks/isolate-or-close.md): close #208, A's pick S1a

## Open forks

## Fog

## Off route

- Per-leaf read boundary in src/seat.ts and src/scope.ts: no production harm, required reads outside the worktree, scopes reject path properties (forks/isolate-or-close.md). Reopen evidence: a production leaf whose outcome was wrong because it copied another leaf's work, or a stated access contract.

## Waiting steps

- none

## Done steps

- none

## Mode record

- mode 2026-12-14T19:49:33Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/89e2006a-34cc-4e9c-9f6c-0d12a3fa6c4e.jsonl: on full autopilot; handed tier-runtime (#210 #211 #213), timings-reread (#209), usage-agy (#212), seat-isolation (#208); consultants B start:pi,openai/gpt-6.3-astra,high; C start:claude,claude-fable-5-2,high; D start:agy,gemini-4-neon,xhigh; instructions "When you're done with each chart, run Akrogon next and notify the watcher, which is w-akrogon tab agent" (operator, door t65r, 2026-12-14, every handed chart; w-akrogon agent is t346)

- mode 2026-12-14T20:06:30Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/89e2006a-34cc-4e9c-9f6c-0d12a3fa6c4e.jsonl: changed list; handed collect-wake added (operator words in issues/chart/collect-wake/INTAKE.md), full autopilot

- mode 2026-12-14T20:50:53Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/89e2006a-34cc-4e9c-9f6c-0d12a3fa6c4e.jsonl: handover 2026-12-14T20:50:53Z /home/ivan/Work/infra/akrogon/issues/chart/tier-runtime/door-reset.log: handed tier-runtime, timings-reread, usage-agy, seat-isolation; consultants B t6bs (pi openai/gpt-6.3-astra high), C t6bt (claude claude-fable-5-2 high), D t6bv (agy gemini-4-neon xhigh); signposts issues/chart/tier-runtime/forks/signposts.md; instructions "When you're done with each chart, run Akrogon next and notify the watcher, which is w-akrogon tab agent" (operator, door t65r, 2026-12-14, every handed chart; the w-akrogon agent is t346); "Think about it from the system's perspective. Do not overcomplicate the system. Do not increase the amount of code if not needed, only if it's needed. I always prefer less, more elegant code than more bloat stacked on top of it." (operator, same message, every handed chart)

- mode 2026-12-14T21:36:41Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/4301df3f-93b5-4586-b324-a687d30a2137.jsonl: handover 2026-12-14T21:36:41Z /home/ivan/Work/infra/akrogon/issues/chart/timings-reread/door-reset.log: handed timings-reread, usage-agy, seat-isolation; consultants B t6c4 (pi openai/gpt-6.3-astra high), C t6c2 (claude claude-fable-5-2 high), D t6c3 (agy gemini-4-neon xhigh); signposts issues/chart/tier-runtime/forks/signposts.md; instructions "When you're done with each chart, run Akrogon next and notify the watcher, which is w-akrogon tab agent" (operator, door t65r, 2026-12-14, every handed chart; the w-akrogon agent is t346); "Think about it from the system's perspective. Do not overcomplicate the system. Do not increase the amount of code if not needed, only if it's needed. I always prefer less, more elegant code than more bloat stacked on top of it." (operator, same message, every handed chart)

- mode 2026-12-14T22:00:26Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/4c2bd2ec-59be-4384-b293-731fa3a61775.jsonl: handover 2026-12-14T22:00:26Z /home/ivan/Work/infra/akrogon/issues/chart/usage-agy/door-reset.log: handed usage-agy, seat-isolation; consultants B t6c7 (pi openai/gpt-6.3-astra high), C t6c8 (claude claude-fable-5-2 high), D t6c9 (agy gemini-4-neon xhigh); signposts issues/chart/tier-runtime/forks/signposts.md; instructions "When you're done with each chart, run Akrogon next and notify the watcher, which is w-akrogon tab agent" (operator, door t65r, 2026-12-14, every handed chart; the w-akrogon agent is t346); "Think about it from the system's perspective. Do not overcomplicate the system. Do not increase the amount of code if not needed, only if it's needed. I always prefer less, more elegant code than more bloat stacked on top of it." (operator, same message, every handed chart)

- mode 2026-12-14T22:16:17Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/fc9b466c-224d-448e-a04d-1ff74aeeb3b9.jsonl: handover 2026-12-14T22:16:17Z /home/ivan/Work/infra/akrogon/issues/chart/seat-isolation/door-reset.log: handed seat-isolation; consultants B t6cf (pi openai/gpt-6.3-astra high), C t6ch (claude claude-fable-5-2 high), D t6cg (agy gemini-4-neon xhigh); signposts issues/chart/tier-runtime/forks/signposts.md; instructions "When you're done with each chart, run Akrogon next and notify the watcher, which is w-akrogon tab agent" (operator, door t65r, 2026-12-14, every handed chart; the w-akrogon agent is t346); "Think about it from the system's perspective. Do not overcomplicate the system. Do not increase the amount of code if not needed, only if it's needed. I always prefer less, more elegant code than more bloat stacked on top of it." (operator, same message, every handed chart)

- mode 2026-12-14T22:17:03Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/a2b2cfc7-c2c5-4ad5-9742-8dad7f6f165f.jsonl: continue full autopilot (handover 2026-12-14T22:16:17Z)

## Autopilot

- switch-on: INTAKE.md `## Source: operator 2026-12-14 switch-on`
- consultant: B pi openai/gpt-6.3-astra high, C claude claude-fable-5-2 high, D agy gemini-4-neon xhigh (door-created)
- signposts: A, original in issues/chart/tier-runtime/forks/signposts.md
- route: lifecycle
- closed: Tamdoma/akrogon#208, trial-design fault outside production; production seats need reads outside their worktree; scopes reject path properties (forks/isolate-or-close.md)
- recorded only: seed match #208 confirmed full (the chart's own report)
- consultant: no exchange this chart; the shared map and its rebuttal answered it, no disagreement
- usage: chart seat-isolation - operator wait 1.1 min, operator turns 1; A=5833 (subagents 0) output

## Left open

- none

Closed 2026-12-14
