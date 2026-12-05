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
