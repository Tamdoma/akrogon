# Claude writes queued input to its transcript late

## Case

exchange-runner's `exchange.ts collect` watched A's claude transcript for `queued_command` attachments with a human origin, the input record door-reset.ts already used and the readiness proof of 2026-12-12 described as "written at arrival". In the leaf's live run a real claude door ran `collect`, and keys typed into its terminal during the call did not end it: Claude Code moved the call to the background about 24 s later and only then did collect see the input.

## Evidence

Door transcript of the red run (`issues/open/autopilot-lean/exchange-runner/implementation/exchange-live-run3/door-transcript.jsonl` while the leaf is open): line 89 `{"type":"queue-operation","operation":"enqueue","timestamp":"2026-12-12T21:50:41.767Z","content":"pause"}` written at arrival; lines 94-96 `queue-operation` `remove` with reason `absorbed_mid_turn` at 21:51:05.408; lines 97-99 the `queued_command` attachments, written after them although they carry the arrival timestamps (21:50:41.762, 21:50:48.318, 21:50:48.520). collect's output file was last written at 21:51:05.52. Consultant reports sent by `hc send` during the call took the same path.

## Learning

A `queued_command` attachment's timestamp is its arrival, but the line is appended only when Claude absorbs the queue, after the running tool call ends. A reader that must see input during a call reads the `queue-operation` `enqueue` record, whose `content` is the typed text or the `<hc from=...>` message.

Applied 2026-12-12 by skills/chart-issues/scripts/input-records.ts:22 (commit e7891cc0): the shared claude input schema, the only claude input-record reader (exchange.ts and door-reset.ts), counts the enqueue record; the green live run of exchange-runner criterion 7 returned the collect call 0.39 s after the keys.
