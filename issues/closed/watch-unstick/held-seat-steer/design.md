# Design: held-seat-steer

## Binding decisions, verbatim

### Seed decision (issues/chart/watch-unstick/forks/seat-unstick-decision.md)

## Operator decision (Ivan Juras, 2026-12-01)

- Unsticking a seat that is visibly stuck is the watcher's job. When `watch-issues` sees a seat hung with concrete evidence, it acts on its own instead of notifying and waiting for the operator.
- Done when: a watch that meets this case (a seat idle at its prompt, held `working` by a background shell that can never finish) recovers the seat without operator action.


seed decision from Tamdoma/akrogon#166, taken at import on 2026-12-06, not asked, decided by ivanjuras

### #157 decision, a lock this leaf keeps (issues/chart/seat-turn-idle/forks/seed-decision.md)

## Operator decision (Ivan Juras, 2026-11-24)

- Fix this in akrogon/hc, not with a watch-side kill permission: a seat whose agent turn has ended counts as idle for prompt delivery even when a background shell it started is still running.
- Leftover seat shells end when the leaf's phase advances.
- Not in scope: granting the watch permission to kill seat shells as the workaround.

seed decision from Tamdoma/akrogon#157, taken at import on 2026-11-24, not asked, decided by ivanjuras

Reason: not stated. Alternatives: not stated.

2026-12-06 note (door t57w, A, not operator words): Tamdoma/akrogon#166's operator decision (Ivan Juras, 2026-12-01) makes unsticking a visibly stuck seat the watcher's job. issues/chart/watch-unstick meets both decisions: the watcher sends one corrective prompt to a turn-ended claude seat held `working` by a background shell, the seat ends its own shell, and nothing kills a seat shell on the watcher's call (watch-unstick/forks/steer-path.md `## Taken`). This decision's "Not in scope" line stands. The #166 sentence claiming to reverse it is the reporter's, not the operator's.

### Steer path (issues/chart/watch-unstick/forks/steer-path.md)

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

/home/ivan/.akrogon/releases/96d7175c3100ff248cac2b3894751f22250f081e/skills/chart-issues/assets/standing-design.md, applied here: the leaf changes rule text only, so no test is added (no vanity tests; a test exists only as a done-criterion proof or a proven bug's reproduction). The "can never finish" call is the watcher model's choice: the rule names who decides (the watcher), on what evidence (the named facts) and where the choice and reason are recorded (the steer in the seat transcript and the fire reply); no count, minute threshold, fire count or text match stands in for it, and the choice itself takes no test. The harness behavior the rule relies on is shown by the recorded charting run (proof form 1, a recorded run), cited by path; no paid session is run in the leaf (signpost 7a). The kept tests named in the brief already catch a broken pinned word, so they are the proof for criterion 3 and nothing is added to them.

## Leaf architecture

- Owned: skills/watch-issues/SKILL.md (`## Judge` Busy rule; `## Never` first line), docs/guide/11-while-you-are-away.md (the Busy rule description, the "Never kills" line and the watch picture's image alt text, which repeats the svg `<desc>`) (A,B), docs/pictures/watch-moves-or-waits.svg (the Never line's visible text and `<desc>`; the "steer once" line only if its wording must change to stay true).
- Consumers of the changed text: the watching agent reads SKILL.md each tick; tests/watch-timer.test.ts reads SKILL.md and the guide for pinned words (forbids `/expir/i` and `/cron/i`); tests/docs-em-dash.test.ts reads the guide, the svg and tracked skills markdown including SKILL.md (no em dash, retired phrases) and tests/docs-pictures.test.ts reads the guide and the svg (alt text) (A,B). The rule's state reads use fields that exist today: `hc get --json` `status.state`, `status.msg`, `records`, `turn`, `status_ms` and top-level `pid`, the seat's launched process, never the nullable `foreground.pid` (src/hc.ts, PR1/02) (A,C,D); state.yaml per-slot `prompted.<slot>` and `delivery_error.<slot>`, `done`, `fix_rounds`, and one top-level `reset` mark `{address, stage, retired, turn?}` for slot A with stages `due`, `keys`, `confirmed`, `fallback` (src/state.ts, src/phase.ts), matched by `reset.address`, a `fallback` mark applying to slot A whatever its address (src/next.ts `dispatchSlot`) (A,B,C).
- Akrogon behavior the rule relies on, unchanged by this leaf: a committed phase move clears `prompted` and sweeps the leaf's tool cgroups (src/phase.ts `commitMove`); the pass delivers when nothing is prompted and counts a silent prompted turn, failing at 3 (src/next.ts `dispatchSlot`); a `confirmed` reset or a recorded delivery error treats a turn advance as delivery (src/next.ts `dispatchSlot`), which is why those states are no-steer.
- Exclusions: no change to observe.ts, log-tail.ts, timer.ts, src/, tests/, skills/AREA.md (lean-proof-rules owns it while open), docs/pictures/watch-check.svg (codex stays notify-only), docs/reference/skills.md (its summary stays true). SKILL.md:71 "Stop one seat twice per watch." stays unchanged.
- Open for the plan: where in the Busy rule the new branch sits so the codex notify-only sentence and the `log<seat>=-` notify sentence still read as applying to every Busy intervention; the exact guide paragraph placement.
- The change reaches running watchers only at the next akrogon release link.
