# Implementation report: exchange-fixes

Base `d01e7e207aa019e854b665db61fa58f76e1f76e6`, committed head `ad08c1cc`. That is df707001 plus one trailer-only empty commit citing `tests/AREA.md`, with the same tree, so verify and the live run on df707001 stand.

Refresh at pass start moved the branch: prior base `29d8ed94` and prior head `bf28bce1` became base `d01e7e20` and head `e9c491e7` (the plan commit, rebased with no conflict). The end-of-pass fetch found `origin/main` still at `d01e7e20`, so no second move.

## Changed files

- `skills/chart-issues/scripts/exchange.ts` (c7d83d0a):
  - Consultants report with the marker `<return>.done`. The brief's last step is `touch <return>.done`, and it sends no hc message.
  - `start` and `ask` remove the seat's marker before each delivery. Nudges do not.
  - A seat counts in `news` only when its turn has ended past the delivery and both the marker and a non-empty return exist. The nudge names what is missing: the return, the marker, or both, each by absolute path.
  - `finish` removes every batch marker before the seats.yaml update and the relabel-or-skip choice (G3).
  - seats.yaml is written through `writeYaml`. The record keeps the door's key order, so the span line stays in place.
  - Any input record ends the call. Any `message` wake ends collect with `input.from` naming the sender. The batch-seat skip, the report scan, `reportOf`, `count`, `delivered` and the `boundary` field are gone.
  - `send` reports a finished terminal as `exited` and a working one as `busy`. Either ends with `check-in` and nothing sent (G2). `exited` counts as unsent, so a rerun can ask again.
  - `sweep` (formerly `supplied`) reads every outstanding seat with `hc get` at collect's start and after each wake, door children included (plan Implementation notes).
- `src/hc.ts`, `src/seat.ts` (c7d83d0a): the `run` parent spec gains `notify`, and `--no-notify` now follows `notify: false` instead of `outlive`. `startConsultant` passes `notify: false`, `startWatchConsult` passes `notify: true` (G1), and the lifecycle `outlive` path keeps `--outlive-parent --no-notify`.
- `skills/chart-issues/assets/questions.md` (df707001):
  - Exchange runner states every form, argument, `<spec>`, receipt field, outcome and seat state, and the non-zero-exit errors. It says A never reads the script.
  - Asking covers the marker step, the removal before delivery, and busy and exited at send.
  - Waiting covers the no-loop exception's reason, `--no-notify`, and the read of every outstanding seat after each wake.
  - Collecting covers the count rule, the nudge and the end-of-collect marker removal.
  - Relabelling says the address is the delivery address as recorded.
- `skills/chart-issues/SKILL.md` `## Open`: the door-address list drops the report step and says the brief's last step is its marker, which names no address.
- `skills/chart-issues/assets/autopilot.md`: "return file and marker".
- `skills/chart-issues/assets/shapes.md`: adds `slots/<batch>-<X>.md.done` to the slots list.
- `tests/e2e/door-reads.e2e.ts`: comment only, with a `Test-Change:` trailer. `tests/AREA.md`: the door-exchange line names the `--no-notify` launch and the marker count. It stays at 40 lines.

No test file was written or edited in this pass, apart from the door-reads comment.

## Proofs per criterion

| Criterion | Evidence | Commit | Result |
|---|---|---|---|
| 1 `--no-notify`, exit, restart, finished send | `tests/door-exchange.test.ts`: restart case (no `<hc>t3 ` on the door's screen, `notify: false`), autopilot exit row, No autopilot block case, `finished` row | c7d83d0a | `check criteria: 0 .../check-criteria-1797177428969-505289.log` (28 pass) |
| 2 marker count, removal, nudge, message input | send-stamps, collect-two (no `*.done`), nudge (stale marker, nudge names `map-B.md.done`), turn case, question row, one-return, autopilot rows, pending rerun | c7d83d0a | same log |
| 3 seats.yaml block style, span closable | collect-two seats.yaml step | c7d83d0a | same log |
| 4 interface text | reviewing seat's reading (plan) | df707001 | for B |
| 5 live | `exchange-live` recorded run, below | df707001 | `check exchange-live: 0 .../check-exchange-live-1797178374346-1188154.log` |

The red before the fix is the plan's red run (`check-criteria-red-1797176896760-451944.log`, 12 fail).

### Deliberate breaks for never-red steps

Each break ran once and was reverted with `git checkout` before any commit. Each red log is below.

- End-of-collect marker removal skipped: collect-two goes red on `+ "map-B.md.done", "map-C.md.done"`. Log: `check break-end-marker: 1 .../check-break-end-marker-1797177441053-510519.log`.
- seats.yaml written with `Bun.YAML.stringify(record)` instead of `writeYaml`: collect-two goes red on the flow line `{opened: …,spans: [{from: …}],seats: [...]}`. Log: `check break-yaml-flow: 1 .../check-break-yaml-flow-1797177441817-510897.log`.
- Pre-delivery removal skipped in `start`: the nudge case goes red on `Expected: 2 / Received: 1`, because B counted on the stale marker and was never nudged. Log: `check break-pre-delivery-start: 1 .../check-break-pre-delivery-start-1797177450223-512150.log`.
  - My first attempt broke `ask`, which the case does not reach (it starts B with a `start:` spec). That run was green: `check break-pre-delivery: 0 .../check-break-pre-delivery-1797177443172-511271.log`.
- Every seat counted on marker and return at each wake, regardless of status: the turn case goes red on `Expected: "pending" / Received: "collected"`. Log: `check break-turn-rule: 1 .../check-break-turn-rule-1797177451006-512450.log`.

### Fixture runs during implement

- `check criteria: 1 .../check-criteria-1797177262257-484623.log` (95 s) on the first code. It had two reds, both product defects fixed in c7d83d0a:
  - collect-two: the span line moved to the file's end, because zod's passthrough object reordered keys.
  - pending rerun: the second collect got one wake naming only B, and C's stop never came back in a later wait.
- `check criteria: 0 .../check-criteria-1797177428969-505289.log` (10.5 s): 28 pass.

### Verify

`akrogon verify` on df707001: `verify leaf df707001…: green`. Wall time 3m53s.

- format: `check-format-1797177552259-524389.log`
- typecheck: `check-typecheck-1797177555219-524389.log`
- test: `check-test-1797177781317-524389.log`

No `merge_checks` are configured.

## Criterion 5 live run

Grant: readiness `grants[0]` (`by: standing`). Operation: the live run in done-criterion 5. Account: the operator's logged-in claude and pi harness logins, both file logins, so no keyring sign-in read was needed.

Budget: `AKROGON_SESSIONS=6 AKROGON_SESSION_MINUTES=45`. That covers 4 planned sessions (door, B, C, restarted C) plus 2 spare. The minutes are a generous guess: the old `exchange-live` rows (about 25 s) came from a one-batch run that stopped at input. 45 minutes is far above twice the green run's 89 s.

Isolation:
- Tier session `akr-e2e-exfix`, repo and space `akrexf`, root `$TMPDIR/xf` (the longest socket path fits under 107 bytes). The repo's `origin` was removed, a `gh` stub exits 1, and the column helper is a recording stub.
- Shims give the door and both consultants the tier's `AKROGON_HOME`, `XDG_RUNTIME_DIR` and `HC_TERMINAL_SOCKET`. Driver: `<leaf>/live/exchange-live.ts` (throwaway, never committed).

Attempts:

1. `check exchange-live-probe: 0 .../check-exchange-live-probe-1797178022049-940745.log` (free).
   - A core-started bun process saw the tier home and runtime, and `repoSpace` resolved `akrexf`.
   - `hc wait --children any` from bun named its caller `t1`. Before the socket fix, a free probe from this seat's terminal answered `whose children?`.
   - `stopTier` left nothing.
2. `check exchange-live: 1 .../check-exchange-live-1797178153914-944369.log` (2m03s), red in the driver, not the product. The door's `claude` shim and omarchy's agent-account dispatcher exec'd each other, so the screen stayed empty and no transcript appeared.
   - One door launch. It never reached the claude CLI, so no model call was made.
   - This run's out folder (door-start.txt, probe.json, absence.txt `left: []`) was overwritten by attempt 5. Its log is kept.
3. `check exchange-live-door-probe: 0 .../check-exchange-live-door-probe-1797178231797-1146590.log` (free, 21 s): the foreground stayed in `omarchy-agent-account-exec` with empty screens.
4. `check exchange-live-door-probe: 0 .../check-exchange-live-door-probe-1797178281082-1180714.log` (free, 21 s). This was the free reproduction after the repair: with the shim folder under `…/omarchy/agent-accounts/bin`, claude showed its folder-trust dialog. Evidence: `exchange-live-door-probe/`.
5. `check exchange-live: 0 .../check-exchange-live-1797178374346-1188154.log`, 89 s wall, on head df707001. Evidence: `implementation/exchange-live/` (`summary.json`, `door-transcript.jsonl`, `seats.yaml`, `column-calls.txt`, screens, `absence.txt`).

Quoted from `summary.json`:

```
"checks":{"ended":"door turn ended","firstSendLine":63,"lastCollectResultLine":89,"noBackgroundedCall":true,"noTaskOutputRead":true,"noScriptRead":true,"noHcMessageOrExitNote":true,"noHandEditOfBatchState":true,"bothBatchesRelabelled":true,"noMarkerLeft":true}
```

Receipts, quoted:

- map send: `{"form":"send","outcome":"sent","seats":[{"letter":"B","address":"t3",…},{"letter":"C","address":"t4",…}]}`
- map collect: `{"form":"collect","outcome":"collected","returns":[".../slots/map-m3.md",".../slots/map-o1.md",".../slots/map-s3.md"],"dropped":[]}`
- map-rebuttal run with `--seat B=t3 --seat C=restart:t4`: `{"form":"run","outcome":"collected","returns":[".../slots/map-rebuttal-n1.md",".../slots/map-rebuttal-u7.md"],"dropped":[]}`

My own reading of the evidence:

- The whole door transcript holds 0 `<hc` strings and 0 `backgroundTaskId` or "moved to the background" records. It holds no input records between the first send and the last result.
- The door made 7 tool calls in total, all Bash:
  1. awk of questions.md `## Blind peer exchange`
  2. task write
  3. send
  4. intake read
  5. note write
  6. collect
  7. rebuttal task write and run
- Column calls were `t2 t3 t4`, `--save t2 t3 t4` and `--restart t2 t3 t5`. seats.yaml records C at t4, then t5, with harness pi.
- Both keys exist and no `*.done` is left.
- `stopTier` leftovers: `[]`, and the root folder is gone.

Paid sessions used: attempt 5 started the door (claude-opus-5-5), B (claude-haiku-5-5), C (pi openai/gpt-6.3-astra) and the restarted C. The door's status line read $0.47.

## Lessons

Recorded in the registered root, uncommitted, for the operator:

- `learnings/LESSONS.md`, new line "Tier shim and agent-account dispatcher". History: `learnings/history/2026-12-13-tier-shim-account-dispatcher-loop.md`. Seed: `/seed-issue` created https://github.com/Tamdoma/akrogon/issues/213.
  - Last operation: created https://github.com/Tamdoma/akrogon/issues/213
  - Next: none intake submitted
- `learnings/LESSONS.md`, new line "hc wait under a tier runtime". History: `learnings/history/2026-12-13-tier-runtime-hc-wait-caller.md`. Seed: found covering report https://github.com/Tamdoma/akrogon/issues/210 (same `needs_target` failure from exchange.ts's spawned wait), so nothing was posted.
  - Last operation: found https://github.com/Tamdoma/akrogon/issues/210
  - Next: none existing report found

## Known limitations

- Only a claude door under No autopilot ran live. codex, pi and agy doors, and autopilot modes, are proven only on the fixture core.
- The live run's isolation depends on the driver's shims. The kept tier drivers `door-reads.e2e.ts` and `consultant-launch.e2e.ts` still carry both shim traps (#213, #210). I did not run or change them, since they are out of this leaf's scope.
- `collectSupplied`'s event callback can run `sweep` concurrently, which was already true before this leaf. Seats in flight are skipped, so a double nudge would need two events inside one `hc send`. Not observed.
- Criterion 4 is for the reviewing seat's reading.

## Wall times

- verify: 3m53s
- fixture criteria runs: 95 s (red), 10.5 s
- breaks: under 2 s each
- live: 2m03s (red, driver), 89 s (green)
- probes: about 1 s and 21 s
