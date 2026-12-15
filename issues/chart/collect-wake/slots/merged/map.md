# Merged: map (shared across collect-wake, tier-runtime, timings-reread, usage-agy, seat-isolation)

Returns: h0, l6, x2, z8 (key slots/keys/map.b64). Base origin/main 155e3b83, hc 0.1.23.

## collect-wake

- Cause: collect kills its pending `hc wait --children any` client on every exit (deadline `pending`, `input`, check-in, crash; exchange.ts:157, :593) and arms each wait with `--timeout deadline+10` (:592). hc 0.1.23 keeps a waiter registered after its client dies until that waiter's own timeout and hands a parent's child news (and messages) once, to that dead waiter. The next child stop in that window is consumed; the rerun's live wait never returns; nothing re-reads seats while a wait is pending. Proven free on throwaway children (killed-wait then live-wait: timeout listing done; controls with no killed wait, or a killed wait whose timeout already expired, wake at once; two live waiters split news; messages are stolen the same way). [h0 x2 z8]
- Incident fit: signposts collect 1's last wait (armed 19:57:09, timeout 550, live until 20:06:19) was killed at 19:59:31; D's done at 20:01:03 went to it. Map exchange repeats it: collect 1 ended pending at deadline; D's done at 20:20:06 woke nothing; collect 2 settled D only after C's done (20:22:25) woke a sweep (collect-wake/direct/hc-events-map.jsonl, map-collect.err). [h0 x2 z8, A's event capture]
- Not agy-specific: all kinds reach hc by OSC 7501 status and turn facts; agy is typed its task (no argv task) but the probes reproduce with argv-task and send-task shapes alike. [h0 x2 z8] A's launch-task hypothesis (l6 H1) is disproven by these probes.
- Same class patched twice before (questions.md `Waiting:` 2026-11-08 parent read marks news seen; 2026-12-13 sibling wake). [h0 z8]
- Why tests missed it: door-exchange.test.ts:1016 reruns with two seats outstanding, so the second stop wakes the live wait and the sweep settles both. [h0 x2 z8]
- Callers/copies: exchange.ts collect loop is the only production `--children any` caller (in scope); collectSupplied (:554-572) already follows `hc events` and sweeps (the existing pattern); questions.md `Waiting:` text follows the code (in scope); watch-issues SKILL.md wait loop and e2e single-terminal waits out. [h0 x2 z8]
- F1 wake source: F1a every seat through the event stream as collectSupplied does, deleting the child-wait loop, wake schemas, children set and parent test [h0 x2 z8 l6]; F1b keep wait, shorter or remaining-time timeout [h0 x2 as rejected]; F1c wait for hc [h0 x2 l6 as rejected]; marker-file watch [l6] rejected by z8 (misses turn end after touch, failures, exits).
- F2 message wake after F1a: F2a transcript watcher only (claude records a queued message at arrival; every door in issues/chart/*/seats.yaml is claude, 161 entries; removes exchange.ts:600's unchecked parse) [h0 x2]; F2b keep one hc wait only for messages [h0 x2 as cost-bearing, x2 probed: a killed message wait also steals the next message]; z8: do not silently delete the message path, require a no-transcript sender probe; question row door-exchange.test.ts:899 asserts a message with no transcript record ends collect. [z8]
- Proof: one-seat-outstanding fixture test red on 155e3b83, green after; input-interrupted variant; kept exchange tests. No paid run. [h0 x2 z8]
- Off route: the hc dead-waiter defect itself (different mechanism, hc 0.1.23 is an installed binary with no registered owning root). [h0 x2 z8]

## tier-runtime

- One cause: startTier's link runtime under the leaf temp (tier.ts:133) handed to harness processes as XDG_RUNTIME_DIR while the core's HC_TERMINAL_SOCKET names the real socket. [c6-research, h0 x2 z8 l6]
- #211: hc refuses a visible socket path of 92 bytes or more (probed by h0 z8; hc reports length+16). watch-tier.ts:166/182 and watch-live.e2e.ts:778 build the same link folder under the leaf temp and guard at 107 (passes 92-106). [h0 z8] hc-fixture.ts:319 is short by construction (out). [h0 z8]
- T1 placement: T1a under the real runtime dir as hc-fixture.ts:319 and watch-tier.ts:47 do [h0 z8 l6 x2]; T1b measure before a paid start [h0 z8 as alternative].
- #210 in the tier: set HC_TERMINAL_SOCKET to the link socket for caller-bearing tier programs; keep the controller callerless. [h0 z8]
- #213 T2: T2a one tier value carrying AKROGON_HOME, XDG_RUNTIME_DIR and HC_TERMINAL_SOCKET through the harness line's `--settings` env as brake.e2e.ts:65-71 does, merged into the machine's existing settings object, deleting both claude shims [h0 z8]; T2b shim that drops its own folder from PATH [l6 h0 z8 as fallback]; T2c exec vendor CLI [rejected all: skips account selection].
- Fog: whether claude applies settings env to HC_TERMINAL_SOCKET as it does to XDG_RUNTIME_DIR. [h0]
- Proofs: free: hc ls through the tier runtime with a 90-byte root; caller-aware wait and parented `hc run` under the harness env; no harness-named file in tier bins; door foreground is the vendor CLI. Paid once under standing grant: one consultant-launch run after collect-wake lands. [h0 z8]
- Off route: live-tier gh external effects (different mechanism; check filing) [h0 c6-research j2-research]; tier.ts hc stdout parses without exit check; merging startTier and startWatchTier. [h0]

## timings-reread

- Trace: reconcile.ts:1516 per-leaf readTimings under the lock; no other caller in a loop. [h0 x2 z8 l6]
- Sweep is not legacy: seats make scratch-* folders (chart state-home-scratch, #199). [h0] (contradicts c6-research's "legacy")
- Pick: swap to wakeRows (one call, cached) [h0 x2 l6]; z8 prefers a local earliest-visit map built once per eligible repo, citing wakeRows' different unreadable-file behaviour. h0: wakeRows' differences (unterminated tail, read error keeps cached rows) can only turn a start into "no start", which keeps the folder, never a wrong delete.
- Proof: tests/store-sweep-safety.test.ts green; lesson retirement criterion naming learnings/history/2026-12-08-per-leaf-timings-reread.md. [h0 z8 A]

## usage-agy

- Reader over brain/<id>/.system_generated/logs/transcript.jsonl located from the recorded conversations/<id>.db path; PLANNER_RESPONSE and token-bearing CHECKPOINT of every status counted once; CHECKPOINT is a distinct generation (distinct response IDs, cache arithmetic). [h0 x2 z8]
- created_at is whole-second start time; strict t > t0 drops most single-call turns. U1a tokens within span, no per-reply timing [h0]; U1b USER_INPUT-ordered turns [z8 prefers]. [h0 z8]
- U2: one harness-to-reader map used by locate and dispatch, removing the pi fall-through [h0]; add agy branch only [alternative].
- Subagents null like codex and pi. [h0 x2 z8]
- Proof: free fixture test; chart-usage on autopilot-lean prints measured agy rows; independent sum target (z8: 135 calls, 1,305,141 input, 34,993,344 cache read, 367,035 output). [h0 z8]

## seat-isolation

- Trial-design fault: concurrent comparable arms readable by one user; production cross-leaf reads exist and are required or legitimate; no recorded harm. Scopes reject sandbox options; shared .git exposes branches. [h0 x2 z8 l6]
- S1a close #208 with the finding and the rule for future trials (arms unreadable to each other before any arm starts). [h0 z8 l6]

## A's leaning

collect-wake F1a + F2a; tier-runtime T1a + T2a (fallback T2b only if the settings-env probe fails); timings-reread wakeRows swap; usage-agy U1a with a strict reader and U2a only if it removes code; close #208. One position among the rest.

## Not carried

- Marker-file watch for collect-wake [l6]: ground: misses turn end after touch, failures and exits (z8); a second wake source.
- Shorter or remaining-time hc wait timeout [h0 x2 as F1b]: ground: keeps the dead-waiter class, a third guard on the same dependency.
- Keeping one hc wait for messages (F2b) [z8 leaning]: ground: a killed message wait steals the next message too (x2 probe), so it keeps the class; every door is claude and claude's transcript records queued messages at arrival (input-records.ts, this incident 34 ms).
- Length check against 91 before a paid start (T1b) [h0 z8 alternative]: ground: copies hc's internal number; placement removes the case.
- Local earliest-visit map for timings-reread [z8]: ground: more code than a one-call swap; wakeRows' differences cannot cause a wrong delete (h0).
- USER_INPUT-ordered turn timing for agy (U1b) [z8]: ground: #212 asks for tokens; the table gates nothing; extra agy-only ordering code.
- Fixing tier.ts hc stdout parses without exit check [h0]: ground: not reached by the reported triggers.
- Merging startTier and startWatchTier [c6-research h0]: ground: adjacent refactor.
- Lesson line for trial isolation (S1b) [h0]: ground: lessons are read by seats, not trial designers.

## Open questions

- collect-wake: does a non-claude door record a queued hc message at arrival? (only matters if such a door runs)
- tier-runtime: does claude's settings env override an inherited HC_TERMINAL_SOCKET?

## Where positions differ

- collect-wake message path: F2a (h0 x2) against keeping a caller-aware message wake (z8).
- timings-reread: wakeRows swap (h0 x2 l6) against a local earliest-visit map (z8).
- usage-agy turns: tokens only (h0) against USER_INPUT-ordered turns (z8).

## Rebuttal: map-rebuttal (2026-12-14, labels h7, q4, v5; key slots/keys/map-rebuttal.b64)

Defences and outcomes:

- collect-wake F2a against unsupported doors [h7 C1]: pi persists a queued message only after the running tool batch (pi embedded source :561036-561057, :570101-570106); agy startup rescan lacks timestamps (exchange.ts:234-236, src/transcript.ts:523-525). Outcome: carried as a stated narrowing, not "unchanged behaviour": the interrupt contract becomes "input ends collect when A's transcript records it"; on a door that records late, a message ends the call at its next seat event or deadline. Every door to date is claude (161 seats.yaml entries) and claude records an hc message at arrival even with a dead waiter registered [q4 R1 probe: enqueue 12.2 s for a send at 12 s]. Keeping a message wait keeps the dead-waiter class (x2 probe).
- claude task-notification enqueue records end collect as input [q4 R1]: not carried. Ground: a background task finishing is input A must see; "any input reaching A ends the call" (questions.md Exchange runner) already says so. Not a defect.
- question row door-exchange.test.ts:893-899 [q4 R2, v5 5.2]: carried. The row is rewritten so the fake door records `<hc from=B>` at arrival as claude does; receipt still names B; exchange-fixes criterion 2 is reversed on purpose and the chart says so.
- keep `scan(aTranscript, position)` on every event-driven sweep and before finish; one sweep before opening the stream [v5 5.1]: carried.
- Incident timeline is a reconstruction; the red proof must show the resumed observer blocked with the seat still working before release [h7 C2]: carried.
- tier-runtime T2 [v5 1]: carried as the primary route. Start the headless tier core itself with XDG_RUNTIME_DIR = the tier runtime (short, under realRuntime, with bus and systemd links) and AKROGON_HOME = the tier home; terminals inherit matching XDG_RUNTIME_DIR, HC_TERMINAL_SOCKET and AKROGON_HOME (v5 probe 2026-12-14: socket 60 bytes, `hc wait --children any` names its caller, `which claude` resolves the dispatcher and `claude --version` runs, no loop). Deletes both claude shims and brake.e2e.ts:67-78's settings env, works for every harness, removes the settings-env open question. T2a/T2b not carried (ground: claude-only, unprobed override, keeps the split that causes #210).
- No paid run unless a named fact needs it [h7 T2]: carried (signposts 4a); caller and parent proven through the isolated tier directly.
- watch-tier.ts:166 takes the same placement, both 107 guards (watch-tier.ts:182, watch-live.e2e.ts:778) go, and watch-live.e2e.ts:534 launchEnvFor is a #210 site [q4 R3, v5 2]: carried.
- T2b fallback wording [q4 R4]: moot under v5's route; recorded.
- `hc ls` proof must run against the started tier core (a bare call auto-starts a core) [v5 2]: carried.
- timings-reread wakeRows equivalence [h7 R1]: h0's ground disproven (in-memory probe: unterminated earlier row dropped, EIO keeps cached later row; noon instead of 10:00 can allow a wrong delete). Carried: a lazy per-repo readTimings snapshot taken after the existing exclusions, current minimum calculation kept; z8's point stands in this smaller form.
- timings-reread red-before proof [v5 4, h7 R1]: carried: a recorded run with a scratch candidate and two or more eligible leaves shows N reads before and one after, zero for no candidate or ineligible leaves; keep/delete decisions unchanged.
- usage-agy U1b [q4 R5, v5 3, h7 U1]: carried, withdrawing U1a. Turns open at each USER_INPUT and end at the last record before the next, ordered by step_index; no t > t0 comparison. Plus: tsOf reads its field; cache_read_tokens maps to the shared cache-read key; model optional; tokenless pre-2026-11-05 CHECKPOINTs skipped.
- usage-agy statuses [h7 U2]: not carried. Ground: tokens a record reports were consumed whatever its status (signposts research e0: 8 non-DONE planner records with tokens); counting them is the usage. Standing dissent.
- CHECKPOINT response IDs live in the conversation db, not the jsonl; the reader counts each token-bearing record once by step_index [q4 R6]: carried.
- autopilot-lean figure is the whole-transcript total; the proof compares output with an independent sum over the same spans [q4 R7]: carried.
- seat-isolation: no disagreement.
