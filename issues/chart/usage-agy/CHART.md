# Chart: usage-agy

## Destination

`chart-usage.ts` measures a seat whose harness is agy: its rows show calls, tokens, turns and working minutes read from the agy transcript, and a chart whose seats all read cleanly prints `outcome done` (#212).

Route: lifecycle

## Forks taken

- [agy-reader](forks/agy-reader.md): count every record with all three token fields; turns by USER_INPUT order; one harness-to-reader map (A, Q1a Q2a Q3a)

## Open forks

## Fog

## Off route

- agy subagent conversations (`brain/<sub-id>/`): left unmeasured like codex and pi subagents; #212 does not ask for them.
- `transcript_full.jsonl`: same records with untruncated content; the reader needs no content.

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

- mode 2026-12-14T22:01:00Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/fc9b466c-224d-448e-a04d-1ff74aeeb3b9.jsonl: continue full autopilot (handover 2026-12-14T22:00:26Z)

## Autopilot

- switch-on: INTAKE.md `## Source: operator 2026-12-14 switch-on`
- consultant: B pi openai/gpt-6.3-astra high, C claude claude-fable-5-2 high, D agy gemini-4-neon xhigh (door-created)
- signposts: A, original in issues/chart/tier-runtime/forks/signposts.md
- route: lifecycle
- consultant: restarted fresh for leaf-review-1 as B t6cf, C t6ch, D t6cg; none dropped
- handed off: usage-agy/agy-usage-reader (sources Tamdoma/akrogon#212)
- recorded only: seed match #212 confirmed full (in sources)
- friction: no second notes batch for agy-reader; the shared map and its rebuttal answered its questions
- friction: leaf review found 12 contract gaps, all fixed (slots/merged/leaf-review-1.md), among them the recorded command keeping stdout while seat rows live in USAGE.md
- usage: chart usage-agy - operator wait 14.6 min, operator turns 1; A=32347 (subagents 0), B=2352 (subagents unmeasured), C=50925 (subagents 18972), D=unmeasured output

## Left open

- none

Handed off 2026-12-14
