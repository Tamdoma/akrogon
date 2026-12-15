# Intake: collect-wake

## Scope

exchange.ts collect does not settle a door-created consultant whose turn ended: during this session's signposts-research exchange it kept waiting 103 s past consultant D's hc `done` until an operator message ended the call. Destination repo Tamdoma/akrogon (skills/chart-issues/scripts/exchange.ts, and hc's `wait --children any` it relies on).

## Provenance

- Operator: door session 2026-12-14, t65r, messages below

## Source: operator 2026-12-14 door messages

Agy wasn't still writing, why did it not notify you?

you only picked it up when I told you to. You were stuck. What's wrong

Aren't the agents communicating with <hc> anymore?

Analyze this error, send it to all the consultants, and also chart it out. This should not happen at all.

Full autopilot mode on that one as well.

## Agent findings

Observed 2026-12-14, chart tier-runtime, batch signposts-research, door t65r (claude), consultants B t6b5 (pi openai/gpt-6.3-astra high), C t6b4 (claude claude-fable-5-2 high), D t6b6 (agy gemini-4-neon xhigh), all door-created by `exchange.ts send ... --seat X=start:...` at 19:49:47-50Z. Release 11ef3972.

Timeline (UTC):
- 19:49:50 send receipt: all three `sent`.
- 19:50:30 collect 1 starts (`--deadline 540`). 19:55:29 hc status B done (turn 1). 19:57:09 hc status C done (turn 1). 19:59:31 collect 1 returns `pending` (deadline): B and C `reported`, D `sent`.
- 19:59:35 collect 2 starts (same args). D's agy transcript (~/.gemini/antigravity-cli/brain/f5294ddc-.../transcript.jsonl) last steps 20:00:48-20:00:59; its return file was born 20:00:39 and its marker written before its final step. hc `status_ms` for t6b6: 20:01:03.625 `done`, turn 1.
- 20:02:46.466 the operator's message is enqueued (A's transcript line 286-289). 20:02:46.5 collect 2 returns `input` with D still `sent`.
- 20:03:03 collect 3 (rerun) returns `collected` with all four returns at once.

So collect 2 sat 103 s after D's done without settling D, then reacted to the operator message within 0.1 s: the input path worked; the child path did not.

Code read (skills/chart-issues/scripts/exchange.ts, collect, lines ~570-615 at 155e3b83): collect sweeps every seat with `hc get` once, then blocks on one `hc wait --children any --json --timeout <deadline+10>` spawned without a TERMINAL argument, and settles seats only when that wait returns (news() per child, then the next sweep). Nothing else re-reads seats while the wait is pending. If the wait never returns for a child's stop, the seat stays unsettled until deadline or input. `news()` treats `idle`/`done` with `turn > seat.turn` (D: 1 > 0) and an existing marker and non-empty return as reported, so a returned wake naming D would have settled it.

hc help (hc 0.1.23, `hc wait --help`): `any` = "the parent's unseen news (a turn ended, it blocked, it hit an error, it exited), else the next child to stop working ... A child with a sent launch task counts as working until its turn advances past delivery, or it reports done".

Probe after the fact (after collect 3, before 20:06): `hc wait --children any --json --timeout 3` from t65r returned `reason: timeout` listing t6b4, t6b5, t6b6 all `done` turn 1: no unseen news was left, so either a wake was consumed without collect acting on it, or hc never treated D's change as news.

Evidence gap: collect's stderr (where it logs each wake as `{"wake": ...}`) was discarded with `2>/dev/null` on collects 1 and 2, so whether hc wait returned at all is not recorded. No hc event history exists on disk.

Map findings (2026-12-14, batch map and map-rebuttal, slots/merged/map.md): the cause is hc 0.1.23 keeping a killed `hc wait` client's server-side waiter until its own timeout; that dead waiter consumes the parent's next child stop. collect kills its wait on every exit and arms `--timeout deadline+10`. Reproduced free by three seats on throwaway children, and again live in this chart's map exchange (direct/map-collect.err, direct/hc-events-map.jsonl). Not agy-specific; D was only the next child to stop after a killed wait.

Third live reproduction (2026-12-14, batch leaf-review-1): run ended pending at its deadline ~20:43:40 with D (t6bv) working; collect rerun at ~20:43:49 (deadline 300); D's hc status done turn 1 at 20:44:05.416; the rerun returned pending at ~20:48:49 with D still `sent` (direct/leaf-review.err).
