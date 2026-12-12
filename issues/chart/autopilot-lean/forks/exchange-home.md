# Where the exchange runner lives

## Question

Q1. The exchange runner (split leaf exchange-runner, map L1 as amended: two calls, send then collect; parallel restarts; brief stamping; wait for all with the one-nudge and drop rules; transcript lookups; seats.yaml entries; relabel; a pending receipt under the shell timeout, safe to rerun) needs a home. Options: a skill script beside door-reset.ts, relabel.ts and transcript.ts under skills/chart-issues/scripts, run with bun from the loaded skill folder; an akrogon command under src/ (for example `akrogon exchange send|collect`), shipped with the installed binary; or split, with the hc wait and seat work in akrogon and the chart-file work (briefs, seats.yaml, relabel) in the skill script.

### Carries

- Signposts Taken (forks/signposts.md): 1a (every consultant step kept), 2a, 6a with the door's reading.
- Split Taken (forks/split.md): leaf exchange-runner.
- Bench Taken (forks/bench.md): each leaf's merge gate is its own narrow live check; cuts go live when their leaf lands.
- No-autopilot-reach Taken (forks/no-autopilot-reach.md).
- Map (slots/merged/map.md): L1 and its rebuttal lines (one call split into two, restarts, timeout, routing probe, floor).
- Required charting probe before handoff, whatever the home: a helper's wait on a real hc core sees two simultaneous consultant reports and an operator message without loss (extend the tests/door-exchange.test.ts scenario).

## Findings

Notes, rebuttal and outcomes: slots/merged/exchange-home-notes-1.md (batches exchange-home-notes-1 and exchange-home-rebuttal-1, relabelled).

## Taken
Operator, 2026-12-12, verbatim: "1a | Yeah, so when it comes to rules for building, it needs to be very flexible in the context that I can always stop you, tell you something, and tell you to go back somewhere, etc. The script has to be flexible to account for all of that, and you can always restart it."

Taken: 1a, with the operator's flexibility requirement (round reprinted in plain words on "elid").

Binding decisions:
- Home: skills/chart-issues/scripts/exchange.ts, run by the door's pinned skill-folder path, importing src helpers (src/hc.ts, src/seat.ts startConsultant, src/transcript.ts); no akrogon verb.
- Flexibility (operator's words): the operator can stop the door at any moment, say something and send it back to any earlier step. So:
  - any operator message during send or collect returns control to A at once, with a receipt naming what was sent, collected, nudged or dropped so far; nothing pending is lost;
  - every form can be rerun at any point and resumes from the state on disk (briefs, return files, seats.yaml, batch state, relabel key) without repeating a send or nudge whose delivery is recorded, and stops, never guesses, when a delivery is unknown;
  - A can restart an exchange or one seat's part of it (a new brief, a resend, a fresh batch), or finish any step by hand; the script's state never blocks a hand step, and a later run reads what the hand step left;
  - the helper holds no state only in memory: killing it at any moment leaves files a rerun or A can continue from.
- Wait design (the leaf's, decided by the charting probe): branch on the wait JSON's `reason` and `from`; the hc no-loop rule's exception is stated in chart-issues text with its reason, or one `hc wait --children all` without report messages is used. Relabel resumable from an existing key; briefs complete before any send; machine receipt apart from launcher output; a `run` form (send then collect) for exchanges with no note of A's.

Reason: one caller, chart-owned files, identical delivery, and a script by path keeps each bench arm on its own tree. Foreclosed: an akrogon verb, a split home.

## Charting proofs

Free observations, 2026-12-12, by A on its own transcript and the existing tests; no paid call.

- Wait wake with sender: tests/door-exchange.test.ts 'a re-armed wait ignores the report it already woke on and ends on the next consultant news' asserts `reason: message` and `from: <reporter address>` on a real hc core, and that news landing before a re-armed wait starts is not news to it. Limit: two reports arriving together and an operator message are not in that test; the leaf adds them.
- Messages written to A's transcript during a running tool call: this door's transcript (8e37947e) holds 37 `attachment` records of type `queued_command`; consultant reports typed in by `hc send` carry `origin.kind: human` and a prompt starting `<hc from="<address> <name>">` (for example 18:38:38Z, `done D: ...`). door-reset.ts `inputSchema` already reads these records as operator input for claude, and codex, pi and agy equivalents. So collect can tell a consultant report (a queued record whose prompt starts with `<hc from="` naming a prompted address) from any other input (return to A at once), and a report that lands between two waits is still on disk. Limit: a message typed on the keyboard during a running call was not observed here; the leaf's narrow live check sends one mid-wait.
