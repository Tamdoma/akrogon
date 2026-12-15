# Chart: timings-reread

## Destination

One reconcileHost pass with scratch candidates reads each registered repo's issues/timings.jsonl at most once, and not at all when the repo has no unfinished non-direct leaf; the scratch sweep's keep and delete decisions stay the same (#209).

Route: lifecycle

## Forks taken

- [read-once](forks/read-once.md): lazy once-per-repo readTimings in the scratch sweep, today's earliest-start calculation kept (A, Q1a)

## Open forks

## Fog

## Off route

- Other readTimings callers (status.ts, timing-report.ts, verify.ts, deadline.ts): one read per call or pass, not per leaf; the trigger does not reach them.
- next.ts dispatchSlot finish: one readTimings per reset-finishing leaf, same lesson pattern, different trigger (different mechanism, found at leaf review 1). Filed: https://github.com/Tamdoma/akrogon/issues/215 (Last operation: created https://github.com/Tamdoma/akrogon/issues/215; Next: none intake submitted). The lesson line stays until both sites stop.
- wakeRows swap: rejected at read-once (can allow a wrong delete).

## Waiting steps

- none

## Done steps

- none

## Mode record

- mode 2026-12-14T19:49:33Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/89e2006a-34cc-4e9c-9f6c-0d12a3fa6c4e.jsonl: on full autopilot; handed tier-runtime (#210 #211 #213), timings-reread (#209), usage-agy (#212), seat-isolation (#208); consultants B start:pi,openai/gpt-6.3-astra,high; C start:claude,claude-fable-5-2,high; D start:agy,gemini-4-neon,xhigh; instructions "When you're done with each chart, run Akrogon next and notify the watcher, which is w-akrogon tab agent" (operator, door t65r, 2026-12-14, every handed chart; w-akrogon agent is t346)

- mode 2026-12-14T20:06:30Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/89e2006a-34cc-4e9c-9f6c-0d12a3fa6c4e.jsonl: changed list; handed collect-wake added (operator words in issues/chart/collect-wake/INTAKE.md), full autopilot

- mode 2026-12-14T20:50:53Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/89e2006a-34cc-4e9c-9f6c-0d12a3fa6c4e.jsonl: handover 2026-12-14T20:50:53Z /home/ivan/Work/infra/akrogon/issues/chart/tier-runtime/door-reset.log: handed tier-runtime, timings-reread, usage-agy, seat-isolation; consultants B t6bs (pi openai/gpt-6.3-astra high), C t6bt (claude claude-fable-5-2 high), D t6bv (agy gemini-4-neon xhigh); signposts issues/chart/tier-runtime/forks/signposts.md; instructions "When you're done with each chart, run Akrogon next and notify the watcher, which is w-akrogon tab agent" (operator, door t65r, 2026-12-14, every handed chart; the w-akrogon agent is t346); "Think about it from the system's perspective. Do not overcomplicate the system. Do not increase the amount of code if not needed, only if it's needed. I always prefer less, more elegant code than more bloat stacked on top of it." (operator, same message, every handed chart)

- mode 2026-12-14T21:36:41Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/4301df3f-93b5-4586-b324-a687d30a2137.jsonl: handover 2026-12-14T21:36:41Z /home/ivan/Work/infra/akrogon/issues/chart/timings-reread/door-reset.log: handed timings-reread, usage-agy, seat-isolation; consultants B t6c4 (pi openai/gpt-6.3-astra high), C t6c2 (claude claude-fable-5-2 high), D t6c3 (agy gemini-4-neon xhigh); signposts issues/chart/tier-runtime/forks/signposts.md; instructions "When you're done with each chart, run Akrogon next and notify the watcher, which is w-akrogon tab agent" (operator, door t65r, 2026-12-14, every handed chart; the w-akrogon agent is t346); "Think about it from the system's perspective. Do not overcomplicate the system. Do not increase the amount of code if not needed, only if it's needed. I always prefer less, more elegant code than more bloat stacked on top of it." (operator, same message, every handed chart)

- mode 2026-12-14T21:37:34Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/4c2bd2ec-59be-4384-b293-731fa3a61775.jsonl: continue full autopilot (handover 2026-12-14T21:36:41Z)

## Autopilot

- switch-on: INTAKE.md `## Source: operator 2026-12-14 switch-on`
- consultant: B pi openai/gpt-6.3-astra high, C claude claude-fable-5-2 high, D agy gemini-4-neon xhigh (door-created)
- signposts: A, original in issues/chart/tier-runtime/forks/signposts.md
- route: lifecycle
- consultant: restarted fresh for leaf-review-1 as B t6c7, C t6c8, D t6c9; none dropped
- handed off: timings-reread/sweep-read-once (sources Tamdoma/akrogon#209)
- recorded only: seed match #209 confirmed full (in sources); #215 filed by this chart, a different site
- friction: installed release still waits with hc wait; the first leaf-review collect ended pending with D finished and its marker written (the collect-wake dead-waiter class, fixed on main, not yet in the release); a plain collect rerun settled it
- friction: no second notes batch for read-once; the shared map and its rebuttal answered the one question
- usage: chart timings-reread - operator wait 22.2 min, operator turns 1; A=23265 (subagents 0), B=2241 (subagents unmeasured), C=51095 (subagents 17809), D=unmeasured output

## Left open

- none

Handed off 2026-12-14
