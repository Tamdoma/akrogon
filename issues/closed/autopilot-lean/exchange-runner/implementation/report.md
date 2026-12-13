# Implementation report: exchange-runner

Base `4fcb189965e3ea878e450fab0ce4e52a35dd2253` (origin/main), committed head `c8585def2a03fa9f5b5db261e74cf0c0cc685ec8` (verified), then `ea083234`, an empty commit carrying the `Test-Change: tests/AREA.md` trailer the phase move required.

## Refreshes

- Start of pass: fetch, branch already on `94e3e574` (origin/main), head `8d2e0cbf`; no move.
- Before handoff: rebased onto `4fcb1899` (rule-split, check-scripts and others landed). Prior base `94e3e574`, prior head `8f36ec39`; new base `4fcb1899`, new head `0884e586`, then `c8585def` (learnings cite fix). Conflicts in `skills/chart-issues/SKILL.md`, `skills/AREA.md`, `tests/AREA.md`: main's text kept and this leaf's edits re-applied to it (created-consultant start and restart routed through exchange.ts; script and test lists). `questions.md` merged without conflict and holds the exchange text in `## Blind peer exchange`, where rule-split's cut keeps consultant-exchange text.

## Changed files

- `skills/chart-issues/scripts/exchange.ts` (new): `send`, `collect`, `run` per plan G1-G10. One JSON receipt on stdout (startConsultant's prints go to stderr), batch state `slots/<batch>-exchange.json` written atomically with in-flight states before each delivery, a watch on A's transcript that counts stamped reports and ends the call on any other input, `hc wait --children any` re-armed from A's own terminal, nudge/drop, transcript lookups, seats.yaml appends only on change, relabel via relabel.ts.
- `skills/chart-issues/scripts/input-records.ts` (new): the input-record schema moved out of door-reset.ts; claude also counts `queue-operation` `enqueue` (see Implementation notes in plan.md, live run below).
- `skills/chart-issues/scripts/door-reset.ts`: imports the schema; nothing else changed.
- `skills/chart-issues/scripts/transcript.ts`: lookup exported as `transcriptOf`; CLI behaviour, including pi's `PI_SESSION_FILE` label, unchanged.
- `skills/chart-issues/scripts/relabel.ts`: finishes from an existing key (given files must equal the key's files; renames those not yet renamed; refuses when both or neither of source and target exist). Pre-write refusals kept.
- `skills/chart-issues/assets/questions.md`: new "Exchange runner" paragraph (every exchange and restart in every mode, arguments, receipt, input ending a call, rerun/hand step); Asking, Waiting (one-wait-per-call exception with its reason), Collecting (mode branch) and Relabelling (collect runs it; post-key failure resumes instead of stopping) rewritten around the script, every rule kept.
- `skills/chart-issues/SKILL.md` `## Open`: created consultants start and restart through exchange.ts; collect runs the seats.yaml lookups.
- `skills/chart-issues/assets/shapes.md`: tree lines for `slots/<batch>-task.md` and `slots/<batch>-exchange.json`.
- `skills/chart-issues/assets/handover.md`: claude input records include the `enqueue` entry (the shared schema changed door-reset's reading too).
- `skills/AREA.md`, `tests/AREA.md`: script list and test line.
- `learnings/history/2026-12-12-claude-queued-input-written-late.md`: lesson found by the live run, recorded with its Applied line (the shared schema is the only claude input reader); no active LESSONS.md line, since it is stopped in this diff.

No test file changed after planning; no check, gate or test removed.

## Criteria and evidence

1. Brief stamping: `tests/door-exchange.test.ts` cases `send with a missing|empty shared task ...` and `send stamps every brief ...`. Deliberate break for the two never-red cases (task check disabled in exchange.ts): `check break-task-check: 1 .../implementation/check-break-task-check-1797110659229-3698276.log`, both cases red (`Expected: not "0"`), kept case green; break reverted before commit.
2. Starts, restarts, idle check, column, receipt apart: cases `send stamps ...`, `send restarts a door-created consultant ...`, `send does not ask a supplied consultant that is still working ...`.
3. Collect: cases `collect counts two reports ...`, `collect with one consultant return skips relabelling ...`, `collect nudges ...`, `under autopilot a seat that hits block|error|exit ...`, `under No autopilot a blocked seat ...`.
4. Input: cases `collect ends at once on stranger|question|late|keys input ...`, `send with a start in flight: input`; kept `door-reset.test.ts` covers the schema move.
5. Reruns: cases `send stamps ... a rerun repeats nothing`, `send with a start in flight: killed`, `collect returns a pending receipt ...`, `relabel finishes from an existing key: no file renamed|one file renamed`.
6. Text: for the reviewing seat's reading (questions.md `## Blind peer exchange`, SKILL.md `## Open`).
7. Live interaction: recorded run, green on the committed head (below).

Fixture runs (all on the committed content of their time):
- `check door-exchange-1: 0 .../check-door-exchange-1-1797110648345-3690676.log` (27 pass, head a644f378 content).
- `check door-reset: 0 .../check-door-reset-1797110666583-3700944.log` (25 pass).
- After the enqueue fix: `check exchange-fixture-2: 0 .../check-exchange-fixture-2-1797112362673-1515546.log` (52 pass).
- After the rebase, head `c8585def`: `check exchange-fixture-3: 0 .../check-exchange-fixture-3-1797112502028-1545126.log` (52 pass).

## Criterion 7 recorded run

Command (worktree as cwd): `akrogon run-check --name exchange-live -- env AKROGON_E2E=exchange-live AKROGON_E2E_ROOT=$TMPDIR/exl AKROGON_E2E_OUT=<leaf>/implementation/exchange-live AKROGON_SESSIONS=5 AKROGON_SESSION_MINUTES=40 bun <leaf>/live/exchange-live.ts`. Grant: readiness `grants[0]` (`by: standing`), session `akr-e2e-exchange`; claude's login is a file, so no keyring sign-in read. Budget per run: sessions 5 (door, B, C planned, 2 spare), minutes 40, a guess since `issues/timings.jsonl` holds no `exchange-live` rows.

Attempts:
1. `check exchange-live: 143 .../check-exchange-live-1797112117388-1034329.log`, stopped with `akrogon stop-run ecdf2061-...` after about 10 min. Script defect: the scratch config lacked `slots.consultant`, so `send` refused before any write or launch (1 paid door session, no consultant). The kill skipped the script's cleanup; tier stopped afterwards with tier.ts `stopTier`, absence read `[]`. Free reproduction of the repair: readGlobal on a config with `consultant` parsed.
2. `check exchange-live: 1 .../check-exchange-live-1797112174361-1474988.log`. Environment: sibling leaves' tiers (`akr-e2e-autopilot-record`, `akr-e2e-clean-start`) held the same fixed `akre2e` space, and repoSpace refused "held by multiple sessions" before any launch (1 door session). Repair: the script renames its tier repo and space to `akrexl`; free probe `check exchange-live-probe: 1 .../check-exchange-live-probe-1797112211539-1493943.log` shows `{"ok":true,...,"name":"akrexl"}` (exit 1 is the probe's deliberate stop), tier absent.
3. Red, product: `check exchange-live: 1 .../check-exchange-live-1797112266586-1495457.log`, evidence in `implementation/exchange-live-run3/`. Send started B and C; keys typed during collect were enqueued at 21:50:41.767, but claude writes the `queued_command` attachment only when it absorbs the queue (21:51:05, after it moved the call to the background). Collect returned `input` about 24 s late, through the harness. Fix c869d299 (`enqueue` counted); free reproduction: the recorded transcript classified with the new schema flags line 89 (`pause` enqueue).
4. Green on pre-rebase head e7891cc0: `check exchange-live: 0 .../check-exchange-live-1797112401659-1523490.log`, evidence in `implementation/exchange-live-run4/`.
5. Green on committed head c8585def (rerun because the rebase changed SKILL.md `## Open`, which the door reads): `check exchange-live: 0 .../check-exchange-live-1797112533865-1554375.log`, evidence in `implementation/exchange-live/`.

Quote from run 5 (`implementation/exchange-live/summary.json`): receipt `{"form":"collect","outcome":"input","seats":[{"letter":"B","address":"t2","state":"sent",...},{"letter":"C","address":"t3","state":"sent",...}],"input":{"from":"terminal","text":"pause"}}`; seconds from keys to the collect result in the door's transcript: 0.391; door tool calls for the whole exchange: 5 (two reads, task write, send, note plus collect). Cleanup: `stopTier` leftovers `[]`. Door transcript copy: `implementation/exchange-live/door-transcript.jsonl`.

Paid sessions across attempts: 5 doors (opus 5.5 high) and 6 consultants (haiku 5.5 high); no attempt exceeded its 5-session budget.

## Checks

- `akrogon verify` on `186cfb6a`: red, `verify test: 1 .../check-test-1797111121179-3941398.log`: `tests/reconcile.test.ts` "a placed hidden codex counts inside its newest rollout folder only" (`process 142745 (codex) unreadable`). No cause in the leaf's diff (src/reconcile and src/transcript.ts untouched). A first retry through the configured command under run-check was refused as a whole-suite run (`check test: 1 .../check-test-1797111282546-322698.log`, every file "Refusing a whole bun test run under akrogon run-check"), a formulation error, not a result. Retry through `akrogon verify` on the same head: green (`verify test: 0 .../check-test-1797111493007-642444.log`). Marked **inconsistent**.
- Final `akrogon verify` on `c8585def`: `verify leaf c8585def2a03fa9f5b5db261e74cf0c0cc685ec8: green` (setup, format, typecheck, test 0; test log `.../check-test-1797112900225-1596042.log`).

Wall times: verify 4m05s, 3m23s and 6m01s (it waited on another leaf's land); fixture runs about 6 s each; live runs 10 min (stopped), 31 s, 50 s, 25 s, 24 s.

## Known limitations

- Fixture cases write `queued_command` at arrival, the record claude writes late; the `enqueue` record is proven only by the live run.
- Claude moves a running tool call to the background roughly 20 s after a message reaches A during it. A counted report does not end collect, so a long collect can be backgrounded; collect keeps running and claude notifies A when it ends. A should then start no second collect, as claude's own background notice says.
- An hc message from a non-seat whose transcript record has not landed yet ends collect with `input` and empty text.
- A codex A's `task_started` record has no text, so it ends a call as input; codex, pi and agy doors were not run live.
- A start that is unconfirmed, or still in flight when the deadline passes, is reported `unknown` on a rerun: the seat's part needs a hand step or a new batch.
- If exchange.ts is killed with SIGKILL during collect, its `hc wait` child lives until its own timeout.
- No tier file committed for criterion 7 (plan design-wins note); the throwaway script is `live/exchange-live.ts` in this leaf folder.
- Observation outside this leaf: `tests/e2e/tier.ts` gives every tier the same `akre2e` repo name, so concurrent tiers of different leaves collide on akrogon's repo-space resolution. Not filed.
