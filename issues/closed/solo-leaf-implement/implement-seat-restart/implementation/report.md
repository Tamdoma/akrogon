# implement-seat-restart implementation report

Mode: `implement: inline`, A alone, no workers.

## Base and head

- Pass start: base `080fa0ff`, head `01f7b34d` (test commit).
- Refresh during the pass: main moved to `12846688` (B-only inline review, slot B error restart). The branch was rebased from base `080fa0ff` and head `5c8107f8` onto base `12846688`, giving head `5499aafa`.
  - `src/next.ts` conflict: main's new `restart` helper and this leaf's `reopen` and mark lines both kept.
  - `docs/reference/config.md` conflict: the `implement` row keeps both sides, the fresh session and B reviewing alone.
- Final: base `12846688beea8cc1dde62c49db3abe0bfd7a4693`, code head `5499aafa81f6f898f019995f48140c1021156311`, handed-off head `49a15eb2` (an empty trailer-only commit citing `tests/AREA.md`).

## Changed files

- `src/state.ts`: `resetSchema` and the optional state `reset` mark (D1).
- `src/phase.ts`: the plan.synthesis→implement branch sets the mark for inline, non-direct leaves with a recorded A. `commitMove` keeps it only on a move to implement (D1).
- `src/hc.ts`: `keys` takes several key names (D8).
- `src/transcript.ts`: `piSuccessor` finds pi's new session file by its prompt (D7).
- `src/next.ts`: `dispatchSlot` handles the mark.
  - Mismatch drop and the status gate first (D2).
  - In-place reset with keys and confirmation (D3, D4).
  - Same-pane start `reopen` with no loss or attempt charge (D5).
  - Stage recovery (D6).
  - Post-reset session on the prompt row and the pi label (D7).
- Docs: `src/AREA.md` (40 lines), `tests/AREA.md`, `docs/guide/09-lifecycle.md` (Inline line) and `docs/reference/config.md` (`implement` row).
- `tests/e2e/seat-reset.e2e.ts`: wait-before-kill correction, in its own commit with a `Test-Change` trailer (see below).

## Test correction

`5499aafa` (was `5c8107f8`) changes `tests/e2e/seat-reset.e2e.ts`. The first live run, `check-seat-reset-tier-1796484893077-3167136.log` with records in `implementation/seat-reset-tier-1/`, killed claude A right after `akrogon phase` returned. The post-reset transcript `da9de5a9` then held only the `/clear` records, because claude writes the delivered prompt a moment after the send. The prompt row already named that transcript.

The case now waits up to 60 s for the prompt to show before stopping A. No expectation changed.

## Proof results

| Criterion | Command | Commit | Result |
|---|---|---|---|
| 1–7 | `akrogon run-check --name impl-seat-reset -- bun test --timeout=120000 --no-isolate ./tests/seat-reset.test.ts` | `5499aafa` | 16 pass, 0 fail, `check-impl-seat-reset-1796485287157-343236.log` |
| 8 | `akrogon run-check --name seat-reset-tier -- env AKROGON_SESSIONS=10 AKROGON_E2E=seat-reset AKROGON_E2E_ROOT=/tmp/claude-1000/sr/r AKROGON_E2E_OUT=<leaf>/implementation/seat-reset-tier bun test --timeout=1800000 ./tests/e2e/seat-reset.e2e.ts -t 'implement seat reset'` | `5499aafa` | 1 pass, 58 expects, 44.6 s, `check-seat-reset-tier-1796485337798-422856.log` |
| checks | `akrogon verify` | `5499aafa` | green (setup, format, typecheck, test), 16:42:20 to 16:47:18 |

Criterion 8 records are in `implementation/seat-reset-tier/`, and `absence.txt` is `{"left":[]}`.

| Kind | Path | Planned | Implemented |
|---|---|---|---|
| claude | in place | `b266317c….jsonl` | `7dd334ac….jsonl` |
| codex | same-pane start | `rollout-…16-41-41….jsonl` | `rollout-…16-41-49….jsonl` |
| pi | in place | `…c2789670….jsonl` | `…01a246de-81c9….jsonl` |
| agy | in place | `673b9f42….db` | `c810f31d….db` |

Earlier green runs, superseded by the reruns on the rebased head:
- Fixture: `check-impl-seat-reset-1796484514534-2371861.log` on `911e565f`.
- Live: `check-seat-reset-tier-1796484978001-3347009.log` on `5c8107f8` (records in `seat-reset-tier-2/`).
- Verify: on `4140a81e` and `5c8107f8`.

Paid budget: `AKROGON_SESSIONS=10` per live run under the standing grant. Three live runs used 4 kinds × 1–2 sessions each.

## Deliberate breaks

Each break below was applied on `911e565f` and reverted.

- C2: the status gate let a marked A through while working (`&& mark === undefined`). `criterion 2` failed at `seat-reset.test.ts:267` because a reset reached the working A. Log: `check-break-c2-1796484563389-2380238.log`.
- C3: the mark was kept after delivery (the `markAs(undefined)` in `deliver` was removed). `criterion 3` failed at `:109` because the re-prompt went to a second reset. Log: `check-break-c3-1796484661250-2383893.log`.
- C5: `reopen` charged `lost.A = 1`. Both `criterion 5` cases failed in `settled()` at `:184`. Log: `check-break-c5-*.log`.

## Known limitations

- codex gets no keys and always takes the same-pane start. This follows the design's D4 for a harness with no in-place proof. The brief names `/new` for codex. The note for review is recorded in plan.md.
- A pi reset in place depends on the `New session started` screen line and on pi writing the prompt into a new file in the same folder.
- No unverified criteria.

## check.fix round 1 (2026-12-05)

Input: `review-B.md` check.repair entry, `Handed to A`: F1 and F2.

Refreshes:
- Prior reviewed base `12846688`, head `49a15eb2`. Handoff head from B `b4270464` (an empty citation commit).
- Opening refresh onto `54cd9703`. `src/AREA.md` conflicted: main's `requireTestChangeCitations` line was kept and the reset sentences were appended to it.
- Second refresh onto `0bd22afd`. `docs/guide/09-lifecycle.md` conflicted: main's new Inline text was kept and the reset sentence was appended.
- Third refresh onto `9b7d5786`. Main's commit touches only `issues/` and `learnings/`. Clean.
- Handed-off base `9b7d5786b0c91e41feb8543d9e9885f60c2cb1a1`, head `2e3a1d97f3243ce23778ea9f1ce117dd10d10121`.

Commits: `ac3148d6` (reproduction cases, `Test-Change`), `01cea311` (fix), `2e3a1d97` (src AREA line).

### F1 repair

The reset's last step is now `finish` in `src/next.ts`. It resolves and labels the post-reset session, writes the implement prompt row unless this visit already has one, and only then drops the mark.

A `confirmed` mark is checked before the idle gate. The send counts as landed when any of these holds:
- A's turn count moved past the saved one.
- A's proof was saved.
- A's post-reset transcript holds the prompt.

That last check uses `piSuccessor` for pi and `transcriptFor` plus `transcriptRecords` for the others. When the send has landed, dispatch records it and sends nothing.

The transcript check covers a pass stopped while A still works on the implement prompt. A moves the phase inside that turn, and the move drops the mark.

### F2 repair

A `fallback` mark is kept even when the seat record already names another terminal. `reopen` first lists the leaf's live `akrogon.seat=a` terminals. A live one other than the marked address is the replacement a stopped pass launched, and dispatch adopts it: it saves the seat record and the delivery proof, then runs `finish`.

The prompt counts as delivered by argv for every harness except agy. An agy replacement needs a turn or a working status. With neither, the mark is dropped and today's delivery sends the prompt.

### Proof

| Proof | Command | Commit | Result |
|---|---|---|---|
| Red before fix | `bun test ... ./tests/seat-reset.test.ts -t 'after the send\|launched A'` | test commit on the unfixed head | 3 fail: `next` exit 1 (name_taken, old record), duplicate implement input (new record), label still the planning file (F1). `check-fix-red-1796486350208-2589531.log` |
| Break: no transcript proof | the same file, `-t 'after the send'` | fix with the clause removed | fail at `:439`, second implement send. `check-break-f1-transcript-1796486410853-2606349.log` |
| Break: row written again | the same file, `-t 'after the send'` | fix with the `written` check removed | fail at `:433`, two prompt rows. `check-break-f1-row-1796486413312-2607168.log` |
| Criteria 1–7 | `akrogon run-check --name fix-seat-reset -- bun test --timeout=120000 --no-isolate ./tests/seat-reset.test.ts` | `80e073b1` (code-identical to the head) | 18 pass, 0 fail. `check-fix-seat-reset-1796486441192-2608997.log` |
| Criterion 8 | as above, `seat-reset-tier` | `80e073b1` | 1 pass, 47.0 s, 17:00:45 to 17:01:33. `check-seat-reset-tier-1796486493000-2616896.log`, records in `seat-reset-tier/`, `{"left":[]}` |
| checks | `akrogon verify` | `2e3a1d97` | green, 17:04:37 to 17:07:29 |

Criterion 8 per kind: claude, pi and agy in place, and codex by same-pane start. Each has distinct planned and implement transcripts.

The criteria 1–8 runs on `80e073b1` stand for the head. The last refresh changed only `issues/` and `learnings/`, which no proof reads.

The earlier live records moved to `seat-reset-tier-3/`. Paid use: one live run, five sessions (`AKROGON_SESSIONS=10`, standing grant).

Correction to the implementation section above: the first live run used one session (claude only), and each four-kind run used five.

## check.fix round 2 (2026-12-05)

Input: `review-B.md` check.repair round 2, `Handed to A`: F2 (agy adoption).

Refreshes:
- Prior reviewed base `9b7d5786`, head `2e3a1d97`. The opening refresh was a no-op.
- Main then moved to `28619d01` (brake e2e case and fixtures). The rebase went from head `a791cb45` to `61a934e7`. `tests/AREA.md` conflicted: main's text was kept and the seat-reset sentences were appended to the door-agent line.
- Handed-off base `28619d01b3668aba21d8ed4c826fdff4df6d7904`, head `61a934e77239a808d3f0a1ccd19c341114c46e7e`.

Commits: `7fabdddd` (agy reproduction case, `Test-Change`) and `61a934e7` (fix).

### Repair

`deliver` now takes the address it sends to, and is defined before `reopen`. When an adopted replacement has no delivery proof (agy at turn 0, not working), the fallback mark stays:
- If the replacement is idle, `reopen` sends the implement prompt to it in the same pass. The send's save records the proof, and `finish` writes the row naming the post-reset session and drops the mark.
- If it is still starting, a later pass adopts it again and sends then.

A stop after that send proves the delivery by turn or saved proof on the next adoption, so the prompt is never sent twice. The codex argv path and F1's `finish` are unchanged.

The round 1 report's line "With neither, the mark is dropped and today's delivery sends the prompt" was wrong. That path returned without sending, which is what B found.

### Proof

| Proof | Command | Commit | Result |
|---|---|---|---|
| Red before fix | `bun test ... ./tests/seat-reset.test.ts -t 'agy A got its first task'` | `7a953af1` (test only, unfixed) | fail: the new A never received an input. `check-fix2-red-1796487322976-4057360.log` |
| Criteria 1–7 | `akrogon run-check --name fix2-seat-reset -- bun test --timeout=120000 --no-isolate ./tests/seat-reset.test.ts` | `a791cb45` | 19 pass, 0 fail. `check-fix2-seat-reset-1796487356246-4095815.log` |
| Criterion 8 | as above, `seat-reset-tier` | `a791cb45` | 1 pass, 47.6 s, 17:16:05 to 17:16:53. `check-seat-reset-tier-1796487413143-4104628.log`, `{"left":[]}` |
| checks | `akrogon verify` | `61a934e7` | green, 17:20:03 to 17:22:54 |

The rebase from `a791cb45` to `61a934e7` added only main's brake e2e files and a `tests/AREA.md` line. No proof reads these, so the criteria 1–8 runs stand for the head.

Criterion 8 per kind: claude, pi and agy in place, and codex by same-pane start. Each has distinct transcripts.

The earlier live records moved to `seat-reset-tier-4/`. Paid use: one run, five sessions, under the standing grant.
