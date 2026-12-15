# Intake: usage-agy

## Scope

chart-usage.ts measures agy seats (#212), in Tamdoma/akrogon.

## Provenance

- GitHub: Tamdoma/akrogon#212
- Operator: door session 2026-12-14, switch-on words below

## Source: Tamdoma/akrogon#212

# chart-usage.ts reports agy seats as unknown harness, so their tokens are missing from USAGE.md and the outcome is partial

Source: Tamdoma/akrogon#212
URL: https://github.com/Tamdoma/akrogon/issues/212

Origin repo: Tamdoma/akrogon

Unverified intake.

## Observation

`skills/chart-issues/scripts/chart-usage.ts` returns `unknown harness agy` for a seat whose harness is agy, so a chart with an agy consultant prints `outcome partial` and that seat's tokens are missing from USAGE.md. Seen 2026-12-13 in chart autopilot-lean, seat D (agy, gemini-4-neon).

## Location

chart-issues usage table: `bun skills/chart-issues/scripts/chart-usage.ts <chart-folder>`, run before the handoff review and at each end marker.

## Reproduction

Run chart-usage.ts on a chart whose seats.yaml holds a seat with `harness: agy`. Every such seat prints `usage unmeasured (unknown harness agy)`.

## Expected behavior

Not provided.

## Urgency

The usage table under-reports every chart that uses an agy consultant. Workaround: read the agy transcript by hand.

## Suspected cause

`locate()` accepts only `claude`, `codex` and `pi` (`skills/chart-issues/scripts/chart-usage.ts:122`), so agy never reaches a reader. The agy session recorded in seats.yaml is `~/.gemini/antigravity-cli/conversations/<id>.db`; its token records are in `~/.gemini/antigravity-cli/brain/<id>/.system_generated/logs/transcript.jsonl`, with fields `input_tokens`, `cache_read_tokens`, `output_tokens` and the clock field `created_at`, not the `timestamp` that `tsOf` reads (`chart-usage.ts:115-119`).

Open evidence gap: records of type `CHECKPOINT` carry token counts and no `model` (one compaction showed 12,492 input, 505,184 cache read, 12,766 output). Whether they are separate calls or repeat earlier usage is not established, which decides how a reader should total them.

Whose view: reporter and agent.
Files read: `skills/chart-issues/scripts/chart-usage.ts` (lines 115-124); agy transcripts on the reporter's machine.
Not inspected: agy subagent conversations (`brain/<sub-id>/`).
Related reports: none found (Tamdoma/akrogon, `chart-usage agy`, all states, limit 10; own reports from the last two days).

## Source: operator 2026-12-14 switch-on

Okay, I want you to chart all six. Slot B consultant will be GPT-6.3 Astra inside of the Pi harness with high effort, and slot C will be Claude Fable 5.2 high effort in Claude code. Slot D should be AGY Neon X High. Full autopilot mode. Think about it from the system's perspective. Do not overcomplicate the system. Do not increase the amount of code if not needed, only if it's needed. I always prefer less, more elegant code than more bloat stacked on top of it. When you're done with each chart, run Akrogon next and notify the watcher, which is w-akrogon tab agent

## Agent findings


Shared opening map (2026-12-14, all five session charts, consultants B C D plus A): issues/chart/collect-wake/slots/merged/map.md, this chart's section plus `## Rebuttal: map-rebuttal`, whose outcomes supersede the first pass where they differ. Signposts research: issues/chart/tier-runtime/slots/merged/signposts-research.md.
