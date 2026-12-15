# Brief: event-wake

## What

`skills/chart-issues/scripts/exchange.ts` stops calling `hc wait`. In `collect`, every seat, door-created and supplied, settles through the one existing event-stream path (today's `collectSupplied`: `follow` of an unfiltered `hc events --json` plus `sweep`), and input ends the call only through A's transcript watcher. The child-wait loop and its wake parsing go. The door's contract text in `skills/chart-issues/assets/questions.md`, the exchange.ts header and comments, and the tests/AREA.md entry state the new behaviour.

## Why

hc 0.1.23 keeps a killed `hc wait` client's server-side waiter registered until its own timeout, and that dead waiter takes the parent's next child stop. collect kills its wait on every exit and arms `--timeout deadline+10`, so after any `pending`, `input` or check-in exit the next consultant stop can be swallowed and the rerun waits until its deadline or input. On 2026-12-14 this stalled three door exchanges for consultants that had finished (issues/chart/collect-wake/INTAKE.md). The event stream is broadcast, so nothing can take a stop from it.

## Done-criteria

1. A collect rerun settles a consultant that stops while an earlier collect's killed wait would still be registered: with one door-created consultant outstanding (it writes a non-empty return and its marker, then stops), after a first collect that ended `pending`, and again after one that ended `input`, the rerun returns `collected` with that consultant's return path and no drop, well before its own deadline. On 155e3b83 the same two cases return `pending` at the rerun's deadline (red before, quoted).
2. exchange.ts spawns no `hc wait`; collect makes one sweep and follows the event stream only while a seat is unsettled; the stream-ended error names consultants, not supplied ones. The kept exchange rows of tests/door-exchange.test.ts pass, by their test names, among them: the pending and rerun row, the marker-before-stop row, `under autopilot a seat that hits %s is dropped` (block, error, exit), `under No autopilot a blocked seat returns control to A at once`, the nudge and drop rows, the resume rows, the relabel rows, `stranger` and `keys`.
3. While consultant B is still working, a claude arrival record in A's transcript (`queue-operation` `enqueue`, content `<hc from="<B address> ...">...</hc>`) ends collect with outcome `input`, `input.from` equal to B's hc address and non-empty `input.text` (the rewritten `question` row; no red-before, the transcript path already works).
4. The questions.md Exchange runner and `Waiting:` paragraphs and the exchange.ts header state, for the call (send, collect, run): input ends the call when A's transcript records it after the call's input cursor starts; input a door records only after the tool call reaches A when the call exits; the `input` receipt's text is the transcript record's text; collect wakes on the hc event stream and sweeps. No sentence in questions.md, the exchange.ts header or comments, or the tests/AREA.md entry still says collect waits with `hc wait`, promises that any input ends the call at once, or that the text is empty when the message is not in A's transcript.
