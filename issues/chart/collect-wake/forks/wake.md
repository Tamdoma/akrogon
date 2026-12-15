# What wakes collect

## Question

Decision record under Full autopilot. Notes batch: the shared map (slots/merged/map.md, returns h0, l6, x2, z8) and its rebuttal (map-rebuttal, h7, q4, v5), both taken blind before this fork was written; they answered exactly these two questions, so no second notes batch was run (recorded under Autopilot friction).

### Q1 · What wakes collect when a consultant stops?

Research: better-than-training · hc 0.1.23 `hc wait --help` and `hc schema` terminal.wait (read 2026-12-14); free probes on throwaway children by three independent seats (map h0 P0-P6, x2 controls a-h, z8 C1), A's live event capture collect-wake/direct/hc-events-map.jsonl with map-collect.err · a killed `hc wait` client leaves its server-side waiter registered until its own timeout, and that dead waiter takes the parent's next child stop (and messages); collect kills its wait on every exit and arms `deadline+10`, so every rerun after `pending` or `input` can miss the next stop; `hc events` is broadcast and unaffected · it turned the question from "why agy" to "which wake source has no single consumer".
- Q1a: every seat through the event stream, as collectSupplied already does: one sweep, then `follow` `hc events`, sweeping on the snapshot and on status, turn, finished and lost events for unsettled seats; delete the child-wait loop, its wake schema, the children set and the parent test in sweep. Reason: no waiter, read or earlier wake can take a stop from a broadcast stream, and the sweep reads state; removes code. Cost: the message wake goes with it (Q2).
- Q1b: keep `hc wait`, give it the remaining time or a short check-in. Cost: input and check-in exits still kill it; the class stays; a third guard on the same once-only news.
- Q1c: wait for hc to drop dead waiters. Cost: not this repo's to land; two live waiters still split news.

### Q2 · What ends collect on input once the wait is gone?

Research: better-than-training · input-records.ts (claude `queue-operation` enqueue), q4 probe 2026-12-14 (an hc message to a claude terminal inside a running tool call is recorded at arrival, 12.2 s for a send at 12 s, with a dead waiter registered), h7 reading of the installed pi source (queued messages persist only after the tool batch), issues/chart/*/seats.yaml (161 door entries, all claude) · claude doors record every typed key and hc message at arrival; other harnesses may record late · it made the narrowing explicit.
- Q2a: A's transcript watcher is the only input path; the contract narrows to "input ends collect when A's transcript records it"; on a door that records late, a message ends the call at its next seat event or the deadline. Keep `scan(aTranscript, position)` on every sweep and before finish. Rewrite the `question` row of tests/door-exchange.test.ts (:893-899) so the fake door records `<hc from=B>` at arrival as claude does; the receipt still names B. This reverses exchange-fixes criterion 2 (a message with no transcript record ends collect) on purpose. Reason: no wait means no dead waiter; also deletes exchange.ts:600's unchecked parse. Cost: a non-claude door reacts to an hc message late.
- Q2b: keep one `hc wait` only as a message source. Cost: a killed message wait steals the next message too (x2 probe); keeps the class and the parse to repair.

### Carries

- Signposts (forks/signposts.md copy): 1a, 3a, 4a, 5a, 7a.
- Operator: "This should not happen at all."

## Findings

Merged notes and rebuttal outcomes: slots/merged/map.md (`## collect-wake`, `## Rebuttal: map-rebuttal`). Cause proof: map h0 P1/P4, x2 controls, z8 C1, all free throwaway-child probes on hc 0.1.23; this session's two misses fit it (signposts collect 2 reconstructed; map collect 2 recorded in direct/map-collect.err and direct/hc-events-map.jsonl: D done 20:20:06, no wake, settled at C's wake 20:22:25).

Standing dissent: z8 (map) preferred keeping a caller-aware message wake (Q2b-like) after a no-transcript probe; h7 (rebuttal) asked that the narrowing be explicit, which Q2a now states. Map chart collect-wake, batches map and map-rebuttal.

Not carried: marker-file watch (l6): misses turn end after touch, failures and exits. Task-notification enqueue ending collect (q4): it is input A must see.

## Charting proofs

- operation: `hc events --json` stream (exchange.ts collectSupplied `follow`, src/hc.ts) as the only wake source. command: 40 subscriptions against a throwaway child changing status every 40 ms (final-check e4, 2026-12-14); hc events --children-of during a dead waiter (map h0 P5); A's anonymous `hc events --json --children-of t65r` capture over the live map exchange (direct/hc-events-map.jsonl). identity: the operator's local user, hc session infra, no credential. version: hc 0.1.23. result: no gap between snapshot and first event across 591 turn events; status and turn events arrive while a dead waiter is registered; the live capture holds every consultant's status done and turn 1 events. cleanup: throwaway children removed by their probers; capture process stopped by A. limits: does not prove hc never drops an event under load; the snapshot sweep covers the subscription gap.
- operation: dead-waiter cause (the defect, not a brief operation). command: killed `hc wait --children any` then a live wait on throwaway children (map h0 P1-P6, x2 controls a-h, z8 C1). result: the live wait misses the next stop until the dead waiter's timeout; controls wake at once. limits: hc internals inferred from probes, not source.

## Taken

A's picks (Full autopilot), 2026-12-14:
- Q1a. Signposts 3a (remove the class at its cause with the repo's existing pattern) and 1a. Rejected Q1b: keeps the dead-waiter class; Q1c: not this repo's, and incomplete.
- Q2a. Signposts 3a and 5a, and the evidence that every door to date records at arrival. Rejected Q2b: a message wait is stolen the same way. Trap brought back by the pick: none of the signposts' avoided traps; the narrowing for late-recording doors is the stated cost.

Correction 2026-12-14 (A, after final check wake-final-check-1, labels e1, e4, r4; slots/merged/wake-final-check-1.md): the picks stand; the shape is made exact, no new mechanism.
- Narrowing stated exactly [e1 r4]: input ends collect only when A's transcript records it during the call; on a door whose harness records queued input only after the running tool call (pi), that input does not interrupt collect and reaches A when collect exits (collected, check-in or pending). Bound [r4]: records appended after collect's input cursor starts; an enqueue landing between process start and cursor start is seen by A after collect exits, not lost.
- Stream start [e1 e4]: one sweep first; follow `hc events` only while a seat is unsettled; the stream-ended error names consultants, not "supplied". e4 probe: 40 subscriptions to a child changing status every 40 ms, 591 turn events, no gap between snapshot and first event on hc 0.1.23.
- Red proof [e1 r4 h7]: single-unsettled-seat reruns after both `pending` and `input`; before releasing the seat the test shows the resumed collect's wait subprocess is running while the seat still reads `working` (the `foreground` predicate at tests/door-exchange.test.ts:1029 is not enough).
- question row [e1 r4]: the fake door writes claude's arrival record `{"type":"queue-operation","operation":"enqueue","content":"<hc from=\"<B address> ...\">...</hc>"}` into A's transcript while B holds working; assert outcome input, input.from = B's hc address, non-empty text.
- Text sites that change with the code [e1 e4]: questions.md Exchange runner (the "empty when the message is not in A's transcript" clause and the "Any input reaching A ... ends the call at once" sentence) and `Waiting:` (reduced to the event stream, the sweep and the transcript rule); exchange.ts header :13-15, comment :552-553, error :571.
- Raw-wait tests [e4]: tests/door-exchange.test.ts:1-290 (`startDoor` fixture and the four `hc wait --children any` tests at :200, :220, :240, :257, file header :1-4) test hc's wait for a path that no longer exists and go with it (standing design: outdated expectation deleted with its reason); the :290 comment is corrected.

Correction 2026-12-14 (A, leaf review leaf-review-1, label o5 F5): the raw-wait tests in tests/door-exchange.test.ts are kept, not deleted: they are the only proof of the `hc wait --children any` contract skills/watch-issues/SKILL.md's Wait step relies on. Supersedes the "Raw-wait tests ... go with it" line above.
