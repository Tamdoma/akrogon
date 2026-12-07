# Steer path: how the watcher recovers a turn-ended seat held by a background shell

## Question

Q1. How does the watcher recover a seat whose turn ended and which a background shell it started holds `working`, so that #166 (the watcher acts alone) and #157 (no watch-side kill permission) both hold?
- a: steer in place. Skip the stop and its confirmation for that evidenced state, re-check address, transcript, phase and empty input, then send one corrective prompt naming the shell, the evidence and the next step (end the shell with your own control, then continue the phase and report it). Nobody but the seat ends the shell. Text-only.
- b: an akrogon verb ends that seat's (or that one `t-`'s) tool cgroup on the watcher's call, then the pass or the watcher delivers.
- c: a then b as a fallback.

Q2. Which harnesses does the new path cover?
- a: harness-neutral wording for "turn ended, held by a background shell", shown on claude; codex keeps its notify-only sentence; pi/agy fall under the general rule; unproven kinds named in the leaf.
- b: claude only by name.
- c: all four, with a probe per kind.

Q3. What happens when the same seat is still held on the next fire?
- a: the steer uses the existing once-per-seat-per-watch budget; next fire notifies with the evidence, as today; no fallback kill.
- b: steer again on new evidence.

Q4. Where does the watcher get its evidence?
- a: text only: the rule names `hc get --json` (status.msg, records, turn, status_ms), `hc read`, the shell's `/proc` facts and cgroup path, and the leaf's run records; observe.ts and log-tail.ts unchanged.
- b: a new read-only inspect script under skills/watch-issues/scripts/.

### Carries

- Lock: #166 seed decision, forks/seat-unstick-decision.md `## Taken` (Done when: a watch that meets this case — a seat idle at its prompt, held `working` by a background shell that can never finish — recovers the seat without operator action).
- Lock: #157 seed decision, issues/chart/seat-turn-idle/forks/seed-decision.md `## Taken` (not in scope: watch permission to kill seat shells).
- Lock: signposts forks/signposts.md `## Taken` (3a, 5a, 6a, 7a).
- Related: issues/chart/seat-shell-kill/forks/tool-cgroup.md, issues/chart/seat-turn-idle/forks/shell-sweep.md, issues/chart/lean-proofs/forks/consolidation.md row #166.
- Charting observation PR1 (free, door t57w, 2026-12-06, on consultant B's running claude session, not a leaf seat): records under direct/pr1/. Claude 2.1.334, hc 0.1.23. B ran `sleep 1800 && echo wu-probe-pr1` with run_in_background and ended its turn. `hc get`: status `working`, msg "1 shell still running", one record, turn 1. `hc interrupt --json`: `{"key":"esc","outcome":"still_working"}`, shell alive. `hc send --json` with a steer: `{"started":true,"status":"working","turn":1}`. B ended the shell with claude's TaskStop; status `done`, turn 2, records null, pid gone. Limits: one claude version, not inside a leaf seat's tool cgroup, no akrogon pass running on the seat (accounting after the steer not observed), codex/pi/agy not observed.

## Findings

- Opening map: slots/map-merged.md (A,B,C,D). Blind fork notes: slots/steer-path-A.md, -B.md, -C.md, -D.md; merged with attribution in slots/steer-path-merged.md; rebuttals slots/steer-path-rebuttal-B/C/D.md; final-shape check slots/steer-path-final-check-B/C/D.md; re-check slots/steer-path-recheck-B/C/D.md.
- All four slots picked Q1 a, Q3 a, Q4 a. Q2: A, B, C picked a; D picked b (unstopped send only for verified claude), adopted after the rebuttal because PR1 covers claude only and the Take proof rule needs a real observation for each operation the leaf names.
- Code facts the shape rests on (read 2026-12-06): SKILL.md:47 Busy rule needs `stopped` and `idle`/`done`, so a masked seat always falls to notify; src/next.ts:1130 delivery gate; src/next.ts:1173 delivers when nothing is prompted; src/next.ts:1175-1185 counts a silent turn and redelivers, failing at 3; src/next.ts:1177 holds the count while the leaf's run-check is live or waiting; src/next.ts:831 sends nothing to a done seat or across a phase change; src/phase.ts:250 clears `prompted` on every move; src/phase.ts:620-628 sets `reset.stage: due` on the inline plan.synthesis to implement move; src/next.ts:1104-1127 a `confirmed` reset takes any turn advance as delivery proof; src/next.ts:1152-1191 a recorded delivery error resettles as delivered when the turn moves; src/phase.ts:317 the tool-cgroup sweep at every committed move.
- Carriers of the rule text: skills/watch-issues/SKILL.md:47, :68, :71; docs/guide/11-while-you-are-away.md:40-42, :74, :76; docs/pictures/watch-moves-or-waits.svg:34, :64, :68 (Never column 280 px wide, longest line 28 characters, B and C). docs/reference/skills.md:72 ("steers looping seats once") stays true and is not edited. tests/watch-timer.test.ts:1367-1410 pins words in SKILL.md and the guide; tests/docs-em-dash.test.ts and tests/docs-pictures.test.ts cover the guide and svg (B).
- Held-open questions answered as recorded only (CHART.md Off route): watcher held by its own shell, direct seats, cause-side seat rule, seat-stall-detection.

## Taken

A's pick under semi-autopilot, 2026-12-06: 1a 2b 3a 4a. Not operator words.

Decided by: Q1 by the evidence (PR1) and the two locks; Q2 by the Take operation-proof rule and signpost 7a (no paid probes per kind); Q3 by the existing once-per-seat bound (signpost 3a, no new counter); Q4 by signpost 3a (no code for a step that did not fail).

Binding shape (each line a binding decision for the leaf):

1. Busy rule, skills/watch-issues/SKILL.md `## Judge`: for a verified claude seat (kind from the existing `hc get --json` argv rule) whose turn ended and which a background shell it started holds `working`, when the watcher judges from named evidence that the shell can never produce its intended result and is safe to end, the watcher skips the stop and its confirmation and sends one corrective prompt with `hc send --json`, never `--force`. A server left running does not qualify by itself. Codex stays notify-only for every Busy intervention; pi and agy keep today's path.
2. Right before the send the watcher re-observes and re-checks: unpaused, phase, address, transcript label, empty input line, and the leaf's state.yaml read-only (`done`, `prompted`, `reset`, `delivery_error`, `fix_rounds`). It does not steer, and notifies with the evidence instead, when the slot's reset stage is `keys`, `confirmed` or `fallback`, when a delivery error is recorded for the slot, or when the held shell runs an akrogon run (an `akrogon` process among its children or a populated `akrogon/<t>` beside its `tools/t-`).
3. The prompt names the shell by command line and by the `records` task id when hc shows one, the evidence, and the next step. When the seat is the unfinished required seat already prompted for the leaf's current phase: "end the shell with your own control, continue the phase and report it in this turn". Otherwise (phase advanced, seat done or not required, reset stage `due`, or nothing prompted): "end the shell and stop; akrogon sends the next prompt when one is due".
4. The unstopped steer counts as that seat's one stop for the watch (one clause in the Busy rule). SKILL.md:71 "Stop one seat twice per watch." and its mirrors stay unchanged. The next fire that finds the seat still held notifies with the evidence; no second steer, no kill.
5. `## Never` SKILL.md:68 becomes "Kill an agent process or, by its own command, a seat's shells."; docs/guide/11-while-you-are-away.md:74 the same; docs/pictures/watch-moves-or-waits.svg visible text :64 "Kill an agent or seat shells" with the full wording in its `<desc>`.
6. Record: the "can never finish" call is the watcher's, made on the named facts (`hc get --json` status.msg, records, turn, status_ms, pid; `hc read`; the shell's /proc facts from the seat pid down, discounting the watcher's own pgrep match; cgroup path supporting only); no minute, fire count or text match decides. The choice and reason go in the steer (it lands in the seat transcript) and the fire reply. The fire reply says "steered; recovery unconfirmed" until a later read shows the same seat resumed or reported its phase work; a seat that only ended the shell is "shell ended; phase recovery unconfirmed"; `started: false` notifies. No wait inside the fire.
7. observe.ts, log-tail.ts, src/, tests/, skills/AREA.md, docs/pictures/watch-check.svg and docs/reference/skills.md are not edited.

2026-12-06 correction (A, restatement of field paths after the leaf review, B L1, C 1-2, D F1; meaning unchanged): in item 2, `reset` is one top-level state.yaml mark `{address, stage, retired, turn?}` that applies to slot A (src/state.ts:64-71, src/phase.ts:627), not a per-slot field; the no-steer case reads "a `reset` mark whose `address` is this seat's with stage `keys` or `confirmed`, or any `fallback` mark when the seat is slot A" (src/next.ts:938-942); `prompted` and `delivery_error` are per slot. In items 1 and 6 the hc fields are `status.state`, `status.msg`, `records`, `turn`, `status_ms` and top-level `pid` (the seat's launched process), not `foreground.pid` (src/hc.ts:31-38).

Rejected: 1b (an akrogon kill on the watcher's call is the watch-side kill #157 put out of scope, needs src/akrogon.ts, docs/reference/commands.md and src/AREA.md under three open leaves, and a wrong call loses work); 1c (pays 1b's costs for a failure not observed); 2a (unstopped sends to unobserved harnesses; an accepted send may run after the task changed, D); 2c (paid probes per kind, 7a); 3b (unbounded "new evidence", prompt loops, each steer turn can cost an attempt); 4b (new code for a step that did not fail, 3a); C's same-fire delivery confirmation (a new wait inside a fire; the next fire decides).

Standing dissent: B and C picked 2a (a second edit when another harness shows the state). No dissent on the final shape after the re-check (D: none; B and C findings adopted).

Chosen drawing (1a):

```
seat turn ended, shell holds `working`
  watcher reads hc get/read, /proc, state.yaml
  can never finish + safe to end? --no--> no action
            | yes
  reset keys/confirmed/fallback, delivery error,
  akrogon run in shell? --yes--> notify
            | no
  hc send one steer (no Esc)
  seat ends its own shell (TaskStop) -> continues or stops
  next fire still held -> notify
```

## Charting proofs

- PR1, free (no paid launch beyond the consultant session already running under the door). Command sequence and outputs: direct/pr1/01-time.txt through 13-version.txt. Identity: the operator's logged-in claude account on the consultant seat. Version: Claude Code 2.1.334, hc 0.1.23. Date 2026-12-06. Result: as in Carries. Cleanup: the probe shell ended by the seat itself (SHELL_GONE). Limits: as in Carries.
