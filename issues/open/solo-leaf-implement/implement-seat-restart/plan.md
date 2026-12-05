# Plan: implement-seat-restart

Base: `080fa0ff7e2979015a8e9c8fc05d33c120f0a839` (AKROGON_BASE). Repo `implement: inline`, so A builds every unit itself in wave order.

## Read first

- `src/AREA.md`, `tests/AREA.md`, `learnings/LESSONS.md` (grounding index `docs/reference-index.md`).
- `src/next.ts` `dispatchSlot` (lines 785-982): the finished/missing branch (silent end, `seat_lost` charge, replacement through `startSeat`) and the live branch (`status` gate, `deliver`, delivery_error resettle, silent-stop count).
- `src/phase.ts` `transition` (plan.synthesis to implement branch at 560-570) and `commitMove` (200-300, the `after` state).
- `src/state.ts` `stateSchema` (strict object).
- `src/seat.ts` `startSeat`, `firstTask`, `harnessArgv`; `src/hc.ts` `keys`, `send`, `end`, `screen`, `terminal`, `label`.
- `src/transcript.ts` `transcriptFor` (pi label rule), `transcriptKind`, `transcriptRecords`.
- `~/.claude/skills/chart-issues/scripts/door-reset.ts` (reset words, keys not send).
- `tests/door-agent.ts` (per-harness reset behavior from the door's P3 proofs), `tests/hc-fixture.ts`, `tests/setup-fixture.ts`, `tests/e2e/tier.ts`, `tests/e2e/kinds.e2e.ts`.
- Lessons that apply: hc keys cannot carry `_` or capitals (2026-11-14); run-check hides the desktop bus and drops its TMPDIR (tier sets the real bus; evidence goes to `AKROGON_E2E_OUT` outside it); background waits fail a leaf (run the tier in the foreground).

## Decisions

- **D1 Mark.** New optional state field `reset` (slot A only): `{ address: string, stage: 'due' | 'keys' | 'confirmed' | 'fallback', retired: string | null, turn?: number }` in `stateSchema` (strict, so the accepted rollback limit applies). `transition`'s plan.synthesis to implement branch sets `{ address: state.seat.A.address, stage: 'due', retired: null }` only when `repo.config.implement === 'inline'`, `state.direct !== true` and `state.seat.A !== undefined`. `commitMove` keeps `reset` only when `to === 'implement'`; every other move drops it. No config key.
- **D2 Where dispatch acts.** Inside `dispatchSlot`, for slot A while `recorded.phase === 'implement'` and a mark exists:
  - mark address differs from `recorded.seat.A?.address`: save the state without the mark, then today's path runs unchanged;
  - the recorded seat is missing, finished or a recovered shell and the mark names it: the same-pane start (D5), before the silent-end and `seat_lost` branches, so no row and no charge;
  - the seat is live and its status is not `idle`/`done`: return (criterion 2; the existing status gate, the mark stays);
  - live and idle/done: stage `due` runs D3, `keys` runs D5, `confirmed` runs D6, `fallback` runs D5.
- **D3 Reset in place.** `kind` is `seats(global, repo, leaf.path).a.harness`. `retired = transcriptFor(A)` read now (A idle). When D4 gives the kind a confirmation and its precondition holds: save `{ stage: 'keys', retired }`, type the reset word through `hc keys` (`/clear` for claude and agy, `/new` for codex and pi; keys, never send), wait for D4 within the bound; confirmed: save `{ stage: 'confirmed', turn: <A's turn now> }`, send the implement prompt once, and in the same save that records `prompted.A` (or `delivery_error.A`, as `deliver` does today) remove the mark; then the prompt row per D7. Not confirmed, or no confirmation for the kind: D5.
- **D4 Confirmation per harness** (answers "Open for the plan: confirmation and bound"). Bound `AKROGON_RESET_CONFIRM_MS`, default 30000 ms, parsed like `AKROGON_START_PROOF_MS`; poll every 200 ms (no hc event marks a file change).
  - claude, agy: `transcriptFor(A)` returns a path that is not null and not `retired`; precondition `retired !== null`. Evidence: claude live proof (resolver moved in 2 s, forks/wipe.md); agy /clear opens the new conversation and lock at once (door P3, encoded in tests/door-agent.ts), unproven live until criterion 8.
  - pi: the count of the literal `New session started` in `hc read A` rises above the count read just before the keys. Evidence: pi live proof (forks/wipe.md).
  - codex and any other harness name: none known (codex opens its new rollout only at the next prompt, door P3, and no screen line is proven), so D5 runs at once with no keys. Criterion 8 records the path.
- **D5 Same-pane start** (answers "Open for the plan: startSeat's place path and hc rm"). Save `{ stage: 'fallback' }` (keeping `retired`; when the mark had none, `retired = transcriptFor(old)`, which a finished terminal answers from its `akrogon.transcript` label or null), end the old terminal if it still exists (`end` awaits `hc kill` then `hc rm`, so the seat name is free before `hc run --name`), `clearBlockedNotices`, `prepare`, then the existing `startSeat(…, prompt, place)`: the new A carries the leaf's `herdr.tab` label and takes the old A's place in that tab. Then save the state without the mark and write the prompt row per D7. No `seat_lost` row; `lost` and `attempts` unchanged.
- **D6 Recovery.** Stage `keys`: D5 (the keys' effect is unknown). Stage `confirmed`: A's turn above `mark.turn` means the send landed: save `prompted.A = { turn: mark.turn, address }` without the mark and send nothing; otherwise send as in D3. Stage `fallback`: finish D5 (end the old terminal only if it exists). A mark naming a replaced seat is dropped (D2).
- **D7 Session naming** (answers "Open for the plan: pi's post-reset session"). On the reset path only, the implement prompt row's `session` is the first resolver answer that is not null and not `retired`, waited for within the D4 bound, else null; `retired` is never written. For pi in place, before each read akrogon labels A `akrogon.transcript` with `piSuccessor(retired, prompt)`: the newest `.jsonl` in `retired`'s folder, other than `retired`, holding a `{type:'message', message:{role:'user', content:[{type:'text', text}]}}` record whose text is the prompt. `transcriptFor`'s existing pi rule (label not older than the argv file) then names that file for every later lookup: later prompt rows, `logMove`.
- **D8** `hc.ts` `keys(session, address, ...names)` becomes variadic; one hc call types the whole reset word.
- **D9** The delivery itself keeps today's contract (`prompted` at the reply turn, `delivery_error` resettle on a moved turn). Once the mark is gone, re-prompts, silent stops and lost seats follow today's rules (criterion 3).
- **D10** "The seat's recorded session" (criterion 7) is read as the transcript akrogon records for A: the prompt row's `session` and the resolver answer `logMove` and later rows use (the `akrogon.transcript` label). `state.seat.A` holds the hc session and address, which an in-place reset keeps.
- **D11 Fixture seat.** `tests/seat-reset.sh` runs `tests/door-agent.ts` as the harness its file name names, under the akrogon launch argv. `tests/door-agent.ts` gains an optional first task (agy starts with none and gets its task by send) and pi prints `✓ New session started` on `/new` in switch mode.
- **D12 Live case.** `tests/e2e/seat-reset.e2e.ts` on the existing tier machinery (`startTier`, `engine`, `answerTrust`, `stopTier`), kinds one after another: claude, codex, pi, agy. Each seat starts through the start verb (`akrogon seat <slug> A --task <planning task>`, the same `startSeat` dispatch uses; `akrogon next` would hand a real seat the full `plan-issue` prompt), the test makes the move with `akrogon phase <slug> implement --slot A`, and the move's own wake runs the reset or same-pane start in real time through hc. Each A is killed right after its records are read, before the assertions, to stop the spend.

## Note for review (brief vs design)

The brief's What says the reset word is typed for every harness, `/new` for codex. The design allows a harness with no reliable confirmation to take the same-pane start every time. D4 types nothing into codex, since no codex signal can confirm the reset before the prompt; codex always takes D5, which criterion 8 records.

## Units and waves

Wave 1 (no dependencies, disjoint paths):
- U1 mark: owns `src/state.ts`, `src/phase.ts`. Test resource: none shared.
- U2 hc and transcript calls: owns `src/hc.ts` (variadic `keys`), `src/transcript.ts` (`piSuccessor`).
- U3 docs: owns `src/AREA.md`, `tests/AREA.md`, `docs/guide/09-lifecycle.md`, `docs/reference/config.md`.

Wave 2 (after U1, U2):
- U4 dispatch: owns `src/next.ts` (D2-D7, D9).

Wave 3 (after U4; shared resource: the akr-e2e-engine hc session and the machine harness config):
- U5 live run: owns the criterion 8 run and its records; repairs in-branch only a cause in this leaf's code.

Docs, one line each:
- `src/AREA.md` Non-obvious patterns: the `reset` mark, set at the inline non-direct move, and dispatch's reset in place or same-pane start with no charge.
- `tests/AREA.md` Key files: `tests/seat-reset.test.ts` with `tests/seat-reset.sh`, `tests/e2e/seat-reset.e2e.ts`, and the door-agent line's optional first task and pi line.
- `docs/guide/09-lifecycle.md` Building: in an `implement: inline` repo slot A gets a fresh session before the implement prompt.
- `docs/reference/config.md` `implement` row: `inline` also resets slot A's session at the move to implement.
- No skill text changes.

## Interfaces

- `state.reset?: { address: string; stage: 'due' | 'keys' | 'confirmed' | 'fallback'; retired: string | null; turn?: number }`.
- `keys(session: string, address: string, ...names: string[]): Promise<void>` (src/hc.ts).
- `piSuccessor(retired: string, prompt: string): string | null` (src/transcript.ts).
- `AKROGON_RESET_CONFIRM_MS` (positive integer ms, default 30000).

## Criteria, observations and proofs

Every fixture case runs on a real hc core per test (`tests/hc-fixture.ts`) with the real `akrogon next`/`seat`/`phase` CLI; no hc mock. Boundary: dispatch plus the seat terminal. Size: seconds per case. Rerun trigger: any change to `src/next.ts`, `src/phase.ts`, `src/state.ts`, `src/seat.ts`, `src/hc.ts`, `src/transcript.ts`, `tests/seat-reset.test.ts`, `tests/seat-reset.sh`, `tests/door-agent.ts` or `tests/hc-fixture.ts`. The configured `test` check also runs the whole file, plus six times for an added test file.

Each command below runs through `akrogon run-check --name <label> -- <cmd>`; `T` stands for `bun test --timeout=120000 --no-isolate ./tests/seat-reset.test.ts`.

| Criterion | Observation (before -> after; failure it catches) | Test | Command |
|---|---|---|---|
| 1 | A's record file after the move: `[plan, reset word, implement prompt]`, one live A at the same address, `attempts`/`lost` 0, no `seat_lost` row, no mark. Catches a prompt into the planning session, a replaced terminal, a charge. | `criterion 1 and 7: {claude,pi,agy} A is reset in place…` | `T -t 'criterion 1'` |
| 2 | Move committed while A works (`hold plan` task): inputs stay `['hold plan']`, mark `due` at A's address; after the turn ends the next pass types `/clear` then delivers once. Catches keys typed into a working turn. | `criterion 2: a move committed while A works…` | `T -t 'criterion 2'` |
| 3 | Two re-prompts after the reset go to the same address and transcript, `/clear` count stays 1, `attempts.A` 2, `lost.A` 0; failed -> plan.synthesis -> implement types a second `/clear`. Catches a mark that survives delivery and a move that skips the second reset. | `criterion 3: one reset per move…` | `T -t 'criterion 3'` |
| 4 | Subagents repo: implement turn writes the planning transcript, no `/clear`. Direct leaf (door terminal as A) in an inline repo: no mark, inputs `['plan task']`, terminal still live, no seat started. | `criterion 4: a subagents repo…`, `criterion 4: a direct leaf…` | `T -t 'criterion 4'` |
| 5 | `AKROGON_RESET_CONFIRM_MS=3000`, claude `noswitch`: old A got `/clear` only, one new live A in the same `herdr.tab`, its only input the implement prompt, no charge. Codex: no keys, same outcome. | `criterion 5: an unconfirmed claude reset…`, `criterion 5 and 7: codex A…` | `T -t 'criterion 5'` |
| 6 | Seeded marks a stopped pass leaves (`keys`, `confirmed` before and after the send, `fallback` with the old A live and removed, `due` with a finished planning terminal, a mark naming a replaced seat): after one pass, one live A, one implement prompt in total, no charge, no mark; after-send case `prompted.A = { turn: mark.turn, address }`. | the seven `criterion 6: …` cases | `T -t 'criterion 6'` |
| 7 | Implement prompt rows (first delivery and a later re-prompt) name the transcript the implement turn wrote, never the planning one: claude, pi (file exists only after the first message), agy in place; codex and claude by the same-pane start; pi after a `confirmed` recovery. | `criterion 1 and 7: …`, `criterion 5 and 7: …`, `criterion 5: …`, `criterion 6: … before the send …` | `T -t 'and 7|criterion 5|before the send'` |
| 8 | Live, per kind serially: the implement prompt row's transcript is non-null, matches the kind's resolver shape, differs from the planning transcript, holds the implement prompt, and the planning transcript does not; one live A; path recorded in `<out>/<kind>-reset.json`. Catches a reset that does not start a new conversation on a real harness. | `implement seat reset: each kind…` | see below |

Criterion 8 command (size: minutes; restart boundary: the whole case, each kind independent; rerun trigger: the brief's file list or the e2e case changed after its last green; model-facing inputs: the planning task text and the implement prompt; recording: `<out>/*-reset.json`, screens, transcripts; consumers that replay it: none, the case reads live transcripts):

```
akrogon run-check --name seat-reset-tier -- env AKROGON_SESSIONS=10 AKROGON_E2E=seat-reset AKROGON_E2E_ROOT=/tmp/claude-1000/sr/r AKROGON_E2E_OUT=<leaf>/implementation/seat-reset-tier bun test --timeout=1800000 ./tests/e2e/seat-reset.e2e.ts -t 'implement seat reset'
```

Budget: n=10 sessions (4 kinds, at most 2 seats each with a same-pane start, plus 2 spare); time bound 30 min (bun timeout and the test's own). No green history for this check; the red claude-only run took 7.9 s and the kinds tier's 4-kind run took 66.7 s (`charting-kinds-2`), so 30 min is far above twice any run. Grant: readiness `grants[0]` (standing, paid kinds tier runs of tests/e2e through run-check with AKROGON_SESSIONS, akr-e2e-engine). The short root keeps the tier's socket link under the 107-byte limit.

### Conditions checked against each decision

| Criterion condition | Decision that could break it | Case or traced reason |
|---|---|---|
| no keys while A works (2) | D2 places the reset after the status gate | criterion 2 case. Deliberate break for implement: run D3 before the gate; the case must fail at `inputs == ['hold plan']`. |
| prompt once, same address, no charge (1) | D3 send and mark removal in one save; D9 | criterion 1 cases |
| exactly one reset per move (3) | D3 removes the mark in the delivery save | criterion 3 case. Break: keep the mark after delivery; `/clear` count rises above 1. |
| re-entry resets again (3) | D1 sets the mark on every plan.synthesis to implement move; `commitMove` drops it on other moves | criterion 3 case |
| no reset in subagents repos or on direct leaves (4) | D1 guards | criterion 4 cases; shown red at planning by a temporary edit typing `/clear` on every such move (below) |
| fallback only after the bound, no charge, prompt once (5) | D4 bound, D5 order (mark saved before `end`, no row) | criterion 5 cases. Break: charge `lost` in D5; `settled()` fails. |
| one A, one delivery at every stop point (6) | D6 per stage; D2 mismatch rule | criterion 6 cases. The send-to-save window is covered by the `confirmed` stage's turn comparison (after-send case). Traced limit: claude's own `/clear` turn ending between the `confirmed` save and the send would read as a landed send; the next silent-stop pass then redelivers under today's attempt rule. |
| planning session never recorded (7) | D7 never writes `retired`; pi successor label | criterion 1, 5, 6 rows; the pi cases fail if the label is missing, since the argv file is the planning file |
| fresh A is a new conversation on real harnesses (8) | D4 per harness | criterion 8 live case |

### Red evidence at planning (base 080fa0ff, no product code)

- Whole file, `akrogon run-check --name plan-red-seat-reset -- bun test --timeout=120000 --no-isolate ./tests/seat-reset.test.ts`: `check plan-red-seat-reset: 1 /home/ivan/Work/infra/akrogon/issues/open/solo-leaf-implement/implement-seat-restart/implementation/check-plan-red-seat-reset-1796484110320-1991932.log`. 14 fail, 2 pass:
  - criterion 1 and 7 (claude, pi, agy): `expect(got).toHaveLength(3)`, received 2 (plan and implement prompt, no reset; the seat program runs under all three kinds, agy with no argv task).
  - criterion 2: `expect(raw(path).reset).toMatchObject({ address: a, stage: 'due' })` fails (no mark) after the hold task and the move ran.
  - criterion 3: `/clear` count 0, expected 1.
  - criterion 5 (claude noswitch) and 5 and 7 (codex): `expect(fresh.address).not.toBe(a)`, received `t1` (no same-pane start).
  - criterion 6 (seven cases): `next` exits 1, since base state cannot hold the mark.
  - criterion 4 (both): pass on base, as today's behavior is the criterion.
  - The first run (`check-plan-red-seat-reset-1796484098732-1985729.log`) failed the criterion 6 cases on a read-only `state.yaml`; the seed now replaces the file.
- Criterion 4 shown red by a temporary edit in `src/phase.ts` `transition` typing `/clear` into `state.seat.A` after every plan.synthesis to implement move (discarded, not committed): `akrogon run-check --name plan-break-c4 -- bun test --timeout=120000 --no-isolate ./tests/seat-reset.test.ts -t 'criterion 4'` -> `check plan-break-c4: 1 …/implementation/check-plan-break-c4-1796484213125-1997725.log`. Direct leaf: inputs received `/clear` (expected `['plan task']`). Subagents: A, left working by the stand-in's `/clear`, never ran the implement turn (wait bound).
- Criterion 8, `akrogon run-check --name plan-red-seat-reset-tier -- env AKROGON_SESSIONS=10 AKROGON_E2E=seat-reset AKROGON_E2E_ROOT=/tmp/claude-1000/sr/r AKROGON_E2E_OUT=<leaf>/plan-runs/seat-reset-tier-red bun test --timeout=1800000 ./tests/e2e/seat-reset.e2e.ts -t 'implement seat reset'` -> `check plan-red-seat-reset-tier: 1 …/implementation/check-plan-red-seat-reset-tier-1796484292124-2340675.log`, 7.9 s, one claude session (claude-haiku-5-5) under grants[0]. claude: `expect(implemented).not.toBe(planned)` failed, both `…/akr-e2e-reset-claude/8a75d652-97bd-4f16-9643-0962fce0f03d.jsonl`. Records in `plan-runs/seat-reset-tier-red/`; `absence.txt` `{"left":[]}`; created: claude folder-trust entry for `/tmp/claude-1000/sr/r/akr-e2e-reset-claude` (grant effects).

The deliberate breaks named above for criteria 2, 3 and 5 are shown by A at implement, against the product code, and recorded in `implementation/report.md`.

## Open limitations

- codex never resets in place (D4); criterion 8 records its same-pane start.
- agy's in-place confirmation rests on the door's P3 behavior until criterion 8 runs.
- A claude whose `/clear` turn stays open after a stopped `confirmed` pass waits for its status to settle (traced above).
- Rolling back to a release older than this leaf while a leaf holds `reset` makes its state unreadable until the field is removed (design's accepted limit).

## Implementation notes
