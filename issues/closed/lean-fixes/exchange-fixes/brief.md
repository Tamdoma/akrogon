# Brief: exchange-fixes

## What

Three fixes to the door's consultant exchange (skills/chart-issues/scripts/exchange.ts, the door-created consultant launch in src/, and their text), keeping every exchange step, brief content, blindness and relabel as they are:

- Door-created consultants start with hc's `--no-notify`, so hc types no note into the door's terminal when one exits. The door's child wait (`hc wait --children any`) still reports every exit (charting proof), so collect handles an unexpected exit as today: check-in under No autopilot, drop under autopilot. A restart's own kill then interrupts nothing. `send` reports a consultant whose terminal has finished as exited, not as busy.
- A consultant reports a finished return by writing the return file and then creating `<return path>.done` with its shell, and sends no hc message. Before each delivery of a brief to a seat (start, restart or send; not a nudge) the exchange removes that seat's marker. A seat counts when its marker exists, its return file is non-empty and its turn has ended (status `idle` or `done`), so a following send never finds it busy. Once every seat is collected or dropped, collect removes the batch's markers before relabelling, so no marker keeps a seat letter or arrival time beside the relabelled returns. A seat that stopped without both gets the one nudge, naming what is missing. Any hc message from a prompted consultant during collect ends collect with `input` and the receipt names its sender; the wake rule that skips messages from batch seats (exchange.ts, the `wake.reason === 'message'` check in collect) goes.
- seats.yaml is written in block style, one key per line, through `writeYaml` (src/shell.ts), so an open span the door wrote survives the exchange's write and the door's later span close finds it.

assets/questions.md states the whole interface of exchange.ts (each form, its arguments, the receipt fields and their meaning, the marker step) and that A never reads the script. The relabel address is the address the brief was delivered to, as the runner records it, not proof of who wrote the file. Text that names the report message (SKILL.md `## Open` door-address list, assets/autopilot.md's silent-stop drop, the comment in tests/e2e/door-reads.e2e.ts) names the marker.

## Why

On p1 each consultant's report message made Claude Code move the running collect to the background, and the door then read task output files: 6 rows, $0.24 to $0.29 per chart. The leaf-review restart's exit notices interrupted the exchange and the door repaired batch state by hand: 3 to 4 rows, $0.13 to $0.18. The door read exchange.ts before its first send (about $0.07) and re-wrote seats.yaml once (slots/merged/opt-1.md, slots/leaf-review-2-*.md).

## Done-criteria

1. A door-created consultant is launched with `--no-notify`; its exit during collect ends the call with `check-in` under No autopilot and is dropped with its reason under autopilot, as today; a restart inside an exchange completes with no input recorded for it; `send` to a consultant whose terminal has finished reports it exited. Proof: the leaf's own tests on the fixture hc core and on the launch argument list.
2. A seat counts only when its marker exists, its return is non-empty and its turn has ended; no marker is left in slots/ after relabelling; the marker is removed before every delivery, so a marker from an earlier ask of the same seat never counts; a return without a marker gets one nudge naming the marker; an hc message from a prompted consultant during collect ends it with `input` naming the sender. Proof: the leaf's own tests on the fixture hc core.
3. After every exchange write, seats.yaml is block style with one key per line, and an open span written before the exchange is still present and closable by the door's edit. Proof: the leaf's own tests.
4. assets/questions.md holds the complete interface and the marker step, matching exchange.ts's argument parser and receipt; no text in the skill still tells a consultant to send a report message. Proof: the reviewing seat's reading.
5. Live: a real door runs one exchange with a claude and a pi consultant and one restart inside it, through the script; during the exchange the door's transcript holds no backgrounded call, no task-output read, no read of exchange.ts, no hc message or exit note from a consultant and no hand edit of batch state, and both returns are relabelled. Proof: one narrow live run under the isolation in the design.
