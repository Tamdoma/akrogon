# Chart: tier-runtime

## Destination

Each e2e tier session runs in one short hc runtime under the real runtime dir. Its core starts there with the tier home, so every program it starts sees the tier's runtime, home and a matching hc socket. The socket path no longer grows with AKROGON_E2E_ROOT, caller-aware hc calls name their caller, and no harness shim or settings env is needed (#210, #211, #213).

Route: lifecycle

## Forks taken

- [Signposts](forks/signposts.md): the session's signposts (original)
- [Runtime](forks/runtime.md): one runtime per tier session, core started in it; watch link runtime at `<coreRuntime>/rt`

## Open forks

## Fog

## Off route

- exchange.ts collect's `hc wait --children any` parse (#210's crash site): replaced by collect-wake/event-wake, merged 2026-12-14.
- tier.ts hc stdout parses without an exit check: no reported trigger reaches them.
- Merging startTier and startWatchTier: adjacent refactor.
- Live tier door's gh wrote a real issue from the scratch repo (learnings/history/2026-12-13-live-tier-external-effects.md): different mechanism, filed. Last operation: https://github.com/Tamdoma/akrogon/issues/214. Next: none intake submitted.

## Waiting steps

- none

## Done steps

- 2026-12-15 done (origin: forks/runtime.md and slots/merged/leaf-review-1.md, notices run cut from one-runtime): the free notices tier ran on main at 6a0adadb with the operator's go-ahead, 08:45:35Z to 08:45:41Z, exit 0, 1 pass, 22 expects. The toast checks passed for the closed-window and open-window notices, the attention notice opened a new sink-input on an unmuted sink at 85%, the silent one opened none, and the session left nothing behind. Operator words, given before the run: "yes, and then close it". The operator has not separately confirmed hearing the sound.

## Mode record

- mode 2026-12-14T19:49:33Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/89e2006a-34cc-4e9c-9f6c-0d12a3fa6c4e.jsonl: on full autopilot; handed tier-runtime (#210 #211 #213), timings-reread (#209), usage-agy (#212), seat-isolation (#208); consultants B start:pi,openai/gpt-6.3-astra,high; C start:claude,claude-fable-5-2,high; D start:agy,gemini-4-neon,xhigh; instructions "When you're done with each chart, run Akrogon next and notify the watcher, which is w-akrogon tab agent" (operator, door t65r, 2026-12-14, every handed chart; w-akrogon agent is t346)

- mode 2026-12-14T20:06:30Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/89e2006a-34cc-4e9c-9f6c-0d12a3fa6c4e.jsonl: changed list; handed collect-wake added (operator words in issues/chart/collect-wake/INTAKE.md), full autopilot

- mode 2026-12-14T20:50:53Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/89e2006a-34cc-4e9c-9f6c-0d12a3fa6c4e.jsonl: handover 2026-12-14T20:50:53Z /home/ivan/Work/infra/akrogon/issues/chart/tier-runtime/door-reset.log: handed tier-runtime, timings-reread, usage-agy, seat-isolation; consultants B t6bs (pi openai/gpt-6.3-astra high), C t6bt (claude claude-fable-5-2 high), D t6bv (agy gemini-4-neon xhigh); signposts issues/chart/tier-runtime/forks/signposts.md; instructions "When you're done with each chart, run Akrogon next and notify the watcher, which is w-akrogon tab agent" (operator, door t65r, 2026-12-14, every handed chart; the w-akrogon agent is t346); "Think about it from the system's perspective. Do not overcomplicate the system. Do not increase the amount of code if not needed, only if it's needed. I always prefer less, more elegant code than more bloat stacked on top of it." (operator, same message, every handed chart)

- mode 2026-12-14T20:51:34Z t65r /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/4301df3f-93b5-4586-b324-a687d30a2137.jsonl: continue full autopilot (handover 2026-12-14T20:50:53Z)

## Autopilot

- switch-on: INTAKE.md `## Source: operator 2026-12-14 switch-on`
- consultant: B pi openai/gpt-6.3-astra high, C claude claude-fable-5-2 high, D agy gemini-4-neon xhigh (door-created)
- signposts: A, original in issues/chart/tier-runtime/forks/signposts.md
- route: lifecycle
- consultant: restarted at chart entry (B t6by, C t6bz, D t6c0) and before leaf review (B t6c4, C t6c2, D t6c3); none dropped
- handed off: tier-runtime/one-runtime (issues/open/tier-runtime/one-runtime), 2026-12-14
- closed: none
- recorded only: none
- friction: the release's exchange.ts (pre event-wake) twice returned `pending` with a seat already done (runtime-final-check-1 and leaf-review-1, the agy seat); a rerun collected it. The map missed that window and notices tiers open herdr windows on the tier core; A found it at the fork and the final check narrowed it.
- handoff review (A, 2026-12-14): tree issues/open/tier-runtime/one-runtime, standalone issue, repo akrogon, sources #210 #211 #213; seed-decision forks none; grants none (no paid run; free local hc cores and a headless window session only; the notices run with a visible window and sound was cut to an operator waiting step); effective seats: repo and machine config, no slots block (not model-sensitive); route lifecycle (direct not offered under autopilot); waiting steps: one, operator notices run after land; drops none; live-run line: none; pre-existing key parts: hc server start in a session runtime, terminal env inheritance and caller-aware wait (readiness proof 1), herdr launcher on a session runtime (proof 2), absolute WAYLAND_DISPLAY and PULSE_SERVER (proof 3), watch link runtime at <coreRuntime>/rt (proof 4); leaf review 1: slots/merged/leaf-review-1.md, all fixed (one by cut: notices run to a waiting step); different mechanism filed: #214.
- usage: chart tier-runtime, operator wait 60.0 min, operator turns 8; A=91772, B=22775, C=158536, D unmeasured output (outcome partial: agy seat unmeasured, #212)

## Left open

- none

Handed off 2026-12-14
