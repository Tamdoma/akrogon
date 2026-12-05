# Implementation report: b-only-review

Mode: `implement: inline`, A only, waves W1 to W3 in order. Base `080fa0ff7e2979015a8e9c8fc05d33c120f0a839`, committed head `33a13d8d93f046af40cd62c8545bbcb85433dac1`. The refreshes at start and end found `origin/main` unchanged at the base, so the branch did not move.

## Commits

- `c48d02c7` criterion tests (planning, red first).
- `dd114d92` U1: `requiredSlots`/`historicalSlots` take `LeafRoute` (`leafRoute(repo, state)`). An inline round-0 `check.review` needs B only. Callers in `phase.ts` (transition, refuseEnclosingCompletion), `status.ts` (`waits_on`), `next.ts` (dispatch loop, `observeDirectSeats`) and `timing-report.ts` (route per leaf; the round-0 `seat_done` gap now keys on `slots.length > 1`).
- `a2048e0c` test correction, C3 only (`Test-Change: tests/b-error-restart.test.ts`). See "Test correction" below.
- `037f5412` U2: `errored` counter in `stateSchema`, reset in `commitMove`. `dispatchSlot` gets a B `error` branch: it waits while the leaf's run-check is live. On the first error it sets `errored.B=1`, clears `prompted.B` and restarts with the same prompt through the shared `restart` closure, which the silent-end branch also uses now. On the second error it moves to `failed` (cause `attempts`, slot B) with the reason `seat B reported hc error twice in <phase>; its screen ends:` plus the last 10 non-blank screen lines. The attention notice comes from the existing `announceFailed`.
- `33a13d8d` U3 docs: `docs/reference/state-and-phases.md` (check.review row, cleared records, `errored` row), `docs/guide/09-lifecycle.md`, `docs/guide/12-when-work-stops.md`, `docs/reference/words.md`, `docs/reference/config.md`, `src/AREA.md` (two existing lines extended; the file stays at 40 lines). `tests/AREA.md` is unchanged because it is already 49 lines, over the cap (plan `## Implementation notes`).

## Criterion proofs (all on head `33a13d8d`)

| Criterion | Command | Result |
| --- | --- | --- |
| C1, C2 | `akrogon run-check --name c1-c2 -- bun test --timeout=120000 tests/review-seats.test.ts` | 4 pass. `check c1-c2: 0 .../implementation/check-c1-c2-1796484162187-2001882.log` |
| C2 direct leaves | existing `tests/direct-phases.test.ts`, `tests/direct-timing.test.ts` inside the `test` check | green in verify |
| C3 | `akrogon run-check --name c3 -- bun test --timeout=120000 tests/b-error-restart.test.ts` | 2 pass. `check c3: 0 .../implementation/check-c3-1796484164084-2002717.log` |


Deliberate breaks for C3's kept-state conditions, each one edit and one revert, both run on the U2 tree before its commit:
- Drop the `errored` reset in `commitMove`: the per-visit case goes red (`Expected: "check.repair"`, `Received: "failed"`). `check c3-break-reset: 1 .../implementation/check-c3-break-reset-1796484083534-1980504.log`.
- Skip the `errored` increment: the two-errors case goes red (`Expected: "failed"`, `Received: "check.review"`). `check c3-break-count: 1 .../implementation/check-c3-break-count-1796484084520-1981246.log`.

C1 and C2 reds come from planning (`check-plan-red-…`, `check-plan-violation-…`, recorded in plan.md).

Other runs on the U1 tree: `tests/timing-report.test.ts`, `tests/direct-phases.test.ts`, `tests/direct-timing.test.ts`, `tests/status-json.test.ts` and `tests/phase.test.ts` gave 111 pass (`check u1-neighbors: 0 .../implementation/check-u1-neighbors-1796483723063-1362550.log`). The doc tests (`docs-links`, `docs-em-dash`, `command-reference`) gave 26 pass (`check docs: 0 .../implementation/check-docs-1796484150798-2000506.log`).

## Verify

`akrogon verify` on `33a13d8d`: setup 0, format 0, typecheck 0, test 0, `verify leaf 33a13d8d…: green`. Wall time 131 s. The test log is `.../implementation/check-test-1796484296990-2005098.log`.

## Test correction (a2048e0c)

Planning wrote C3's per-visit case expecting the test's own `next` to deliver the repair prompt, and wrote the stand-in's error as `state=error:msg=…`. Real output contradicted both. A debug run showed the `check.repair` prompt timing row before the test's `next`, because the `phase` CLI dispatches its leaf once after a move (`src/next.ts:1663`). It also showed hc 0.1.23 returning `{"state":"error"}` with no `msg`. The corrected test waits for the standing B's error after the move, and the stand-in prints the block text on screen. The scenario, the conditions and every other assertion are unchanged.

## Limitations

- The timing report reads the repo's current `implement` value, so changing the setting reinterprets older visits' expected seats.
- A leaf already in `check.review` at release follows the new rule mid-review (plan D4). An A verdict already recorded still counts.
- hc's `error` status carries no message, so the stop reason relies on the harness printing its error on screen. A harness that errors silently gives a reason with only the phase and whatever its screen shows.
- Expect a textual conflict with sibling leaf implement-seat-restart in `dispatchSlot`.

No paid or live runs, no `merge_checks`, no credentials.
