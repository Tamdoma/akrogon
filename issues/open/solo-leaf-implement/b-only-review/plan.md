# Plan: b-only-review

Base: `080fa0ff` (worktree `/home/ivan/.akrogon/worktrees/akrogon/b-only-review`). Repo `implement: inline`, so A implements alone; every wave holds one unit.

## Read first

- `src/routing.ts` (`requiredSlots`, `historicalSlots`, `directSlots`)
- `src/phase.ts:460-560` (`transition`: required slots, verdict aggregation), `:170-198` (`refuseEnclosingCompletion`), `:225-260` (`commitMove` clears pass records)
- `src/next.ts:785-985` (`dispatchSlot`), `:260-290` (`observeDirectSeats`), `:1120-1140` (`dispatchLeaf` prompt loop)
- `src/status.ts:705-712` (`waits_on`)
- `src/timing-report.ts:175-200` (`visitGaps`), `:247-262`, `:360-395` (direct set per repo)
- `src/state.ts:9,123-155` (`counts`, `stateSchema`)
- `src/phase.ts:116-140` (`announceFailed`: the attention notice every move to `failed` writes)
- `tests/hc-fixture.ts` (`hcFixture`, `delivered`, `noticeFiles`), `tests/stand-in.sh` (hook `$1`=terminal, `$2`=task)
- `docs/reference-index.md` -> `src/AREA.md`, `tests/AREA.md`; `learnings/LESSONS.md` (no lesson on this mechanism)

## Decisions

- D1 `requiredSlots(phase, rounds, route)` and `historicalSlots(phase, rounds, route)` take `route: LeafRoute`, `type LeafRoute = 'direct' | RepoConfig['implement']`, replacing the `direct` boolean. `leafRoute(repo, state)` in `src/routing.ts` returns `state.direct === true ? 'direct' : repo.config.implement`. The parameter is required, so no caller can silently keep the old two-seat review. No config key. (Open for the plan 1.)
- D2 For a non-direct route, `check.review` needs `['B']` when `rounds > 0 || route === 'inline'`; otherwise `routing[phase].slots`. `'direct'` keeps `directSlots`.
- D3 Callers pass the route: `transition` and `refuseEnclosingCompletion` (`leafRoute(repo, state)`), `status.ts` `waits_on` (`leafRoute(scan.repo, state)`), `dispatchLeaf`'s prompt loop, `observeDirectSeats` (literal `'direct'`; it only runs for direct leaves). `timing-report.ts` passes `direct ? 'direct' : repo.config.implement` and its round-0 `seat_done` gap keys on `visit.phase === 'check.review' && slots.length > 1` instead of `rounds === 0`, because `transition` writes `seat_done` only when more than one slot is required. Without this every inline leaf reports false `prompt:A` and `seat_done` gaps. Limitation kept: the timing report reads the current `implement` value, so flipping the setting reinterprets older visits.
- D4 Leaves already in `check.review` at release switch to the new rule mid-review; this is safe. A verdict A already recorded stays in `verdict` and still counts in the aggregation (`Object.values(recorded.verdict).includes('fix')`), so no recorded Fix is lost. A pending A review call is refused with the existing "A required --slot is missing or invalid" error and the leaf moves on B's verdict, which is the same as a seat reporting after the phase has moved. Dispatch stops prompting A because it loops over required slots only. No state records the old rule. (Open for the plan 2.)
- D5 `lost.B` and `attempts.B` never count an hc `error` seat: `lost` is charged only for a finished, vanished or recovered-shell terminal (`recoveredShellSeat` needs `status === null`), and `attempts` only at an `idle`/`done` turn end, which the `status !== 'idle' && status !== 'done'` return blocks. A new per-seat counter `errored: counts` in `stateSchema` (default `{A:0,B:0}`) holds the restarts, and `commitMove` resets it with `attempts` and `lost`, which makes it once per phase visit. (Open for the plan 3.)
- D6 The branch sits in `dispatchSlot` after the finished/lost block and before `observeBusy`: `slot === 'B'`, the seat is live and `seat.status?.state === 'error'`. B is required only in `check.review` and `check.repair` for lifecycle leaves, and direct leaves never reach `dispatchSlot`, so no phase test is needed. While the leaf's own run-check is live, it waits as the silent-end path does. First error: save `errored.B = 1` and `prompted.B = undefined`, leave `lost` and `attempts` unchanged, end the old terminal, clear blocked notices, prepare and start a new B with the same `prompt` argument. Second error (`errored.B >= 1`): `commitMove(... 'failed', 'B', { cause: 'attempts', phase, slot: 'B', reason })` with reason `seat B reported hc error twice in <phase>: kind=<kind> msg=<msg>` from `seat.status`. The errored terminal stays for the operator to read and no new B starts. The attention notice is the one `announceFailed` already writes on every move to `failed` (title `<repo>/<slug> failed`, body `<cause>: <reason>`), so nothing new is added to the notice path.
- D7 The restart sequence (end, clear blocked notices, prepare, `startSeat`, throw on a failed start, timing row) becomes one local closure in `dispatchSlot`, used by the new branch and the identical silent-end branch. The loss branch keeps its own order.
- D8 Out of scope: A's prompts outside `check.review`, A in `error` (sibling leaf implement-seat-restart), check-issue wording (leaf test-step), any timing row for the restart.

Note for review: the sibling leaf implement-seat-restart also edits `dispatchSlot`. There is no ordering dependency, but expect a textual merge conflict there.

## Units

- W1 U1 route (criteria 1, 2). Owns `src/routing.ts`, `src/phase.ts` (transition, refuseEnclosingCompletion), `src/status.ts`, `src/next.ts` (dispatchLeaf loop, observeDirectSeats call), `src/timing-report.ts`. Needs nothing first.
- W2 U2 B error restart (criterion 3). Owns `src/state.ts`, `src/phase.ts` (commitMove reset), `src/next.ts` (dispatchSlot). Lands after U1 (shares `src/next.ts` and `src/phase.ts`).
- W3 U3 docs. After U2. One line each:
  - `docs/reference/state-and-phases.md`: check.review row (inline: B only), the line listing cleared records (add `errored`), new `errored` field row.
  - `docs/guide/09-lifecycle.md:90`: check.review row.
  - `docs/guide/12-when-work-stops.md:19`: add the B-error stop.
  - `docs/reference/words.md:47`: "both review initially" holds only under `subagents`.
  - `docs/reference/config.md:65`: `inline` also makes the first review B only.
  - `src/AREA.md`, `tests/AREA.md`: one line each for the route value, the error restart and the two new test files.
  - Skills: none (check-issue wording belongs to test-step).

## Criteria, proofs and conditions

Tests are committed before product code. Proof runner: `bun test`, the repo's configured runner, at `AKROGON_BASE`. Shared resource: none (each case starts its own hc core).

### C1: an inline repo's round-0 review is B only

- Boundary: `akrogon next`, `akrogon phase`, `akrogon status --json` on a fixture repo with `implement: inline`, a non-direct leaf at `check.review` with `fix_rounds: 0`.
- Before: A and B are both prompted, B's verdict prints `recorded`, `waits_on` is `[A,B]`. After: only B's terminal gets `check-issue <slug> slot=B phase=check.review leaf=<path>`, A's call is refused and records nothing, B `ready` moves to `merge`, B `fix` moves to `check.repair`, `waits_on` is `[B]`.
- Catches: inline leaves paying for A's review, or waiting on A forever once A is never prompted.
- Tests: `tests/review-seats.test.ts` "round-0 check.review in an implement=inline repo prompts seats b" and "an inline repo's round-0 check.review waits on B only and moves on B's verdict alone".
- Command: `akrogon run-check --name c1-c2 -- bun test --timeout=120000 tests/review-seats.test.ts`. Size: seconds. Rerun when `src/routing.ts`, `src/phase.ts`, `src/next.ts`, `src/status.ts`, the test file or `tests/hc-fixture.ts` changes.
- Conditions: each consumer (dispatch, transition, status) must apply the route, or the leaf waits on an A that is never prompted. D3 threads one route into all three. Each consumer has its own assertion: delivered prompts, refused A call plus B moving alone, and `waits_on`.
- Red at planning (missing behavior), `check plan-red: 1 .../implementation/check-plan-red-1796483594895-1307382.log`: dispatch test got 4 extra lines (the A prompt) at `review-seats.test.ts:47`; verdict test failed at `:66` because `waits_on` was `[A,B]`.

### C2: subagents repos and direct leaves keep today's review seats

- Boundary and command: as C1. Same file, the subagents cases.
- After: unchanged. A and B are prompted, B's verdict prints `recorded` and the phase stays, `waits_on` goes `[A,B]` then `[A]`, and A's `fix` moves to `check.repair`.
- Catches: the route applied regardless of config.
- Direct leaves: the existing `tests/direct-phases.test.ts` ("the legal direct sequence ... correct waits_on per round") and `tests/direct-timing.test.ts` (`waits_on` `['B']` at review) already prove this. D2 leaves `directSlots` untouched. Both files run in the `test` check.
- Conditions: the inline rule must not leak to `subagents`. Shown red at planning by a temporary edit making round-0 `check.review` B-only for every route (`src/routing.ts`, reverted before the test commit): `check plan-violation: 1 .../implementation/check-plan-violation-1796483602623-1312055.log`. The dispatch test lost the A prompt at `:47` and the verdict test lost `"A"` from `waits_on` at `:86`.

### C3: a B in hc `error` is restarted once per visit, then the leaf stops

- Boundary: `akrogon next` on a real hc core. A stand-in hook makes B's turn report OSC 7501 `state=error:msg=cyber filter refused this turn` and hold, as a provider block does.
- Before: dispatch returns on a non-idle status, so an errored B sits forever. After: the first error ends B and starts a new B with the same prompt, `lost` and `attempts` stay `{A:0,B:0}`, and only one B stays live. A second error in the same visit moves the leaf to `failed` (phase `check.review`, slot B, reason containing `error` and the message), starts no third B, and writes one attention notice `<repo>/<slug> failed` whose body holds the message. After an error restart in `check.review` and B's `fix`, a first error in `check.repair` restarts again with the repair prompt.
- Catches: a blocked reviewer stalling a leaf for an hour unnoticed (trial run 3), double charging a loss, a restart loop, or a counter that leaks across phases.
- Tests: `tests/b-error-restart.test.ts` (both cases).
- Command: `akrogon run-check --name c3 -- bun test --timeout=120000 tests/b-error-restart.test.ts`. Size: seconds. Rerun when `src/next.ts`, `src/state.ts`, `src/phase.ts` (commitMove, announceFailed), `src/seat.ts`, the test file, `tests/hc-fixture.ts` or `tests/stand-in.sh` changes.
- Conditions, traced from where `errored` is written (dispatchSlot) to its last read (the next pass's dispatchSlot):
  - Not a lost seat: D6 writes only `errored` and `prompted`. Case: `lost`/`attempts` equal `{A:0,B:0}` after the restart.
  - Once per visit, kept across passes: the counter lives in `state.yaml` and each `next` is a new process. Case: the second error in the same visit fails the leaf. A counter kept in memory would restart again and fail this case.
  - Reset on a phase move: `commitMove` clears it. Case: the error in `check.repair` after one in `check.review` restarts instead of failing.
  - Same prompt: case `tasks(newB) == [phase prompt]`.
  - No restart loop: case "only one live B" after the restart and after the stop.
- Red at planning (missing behavior), same `plan-red` log: both cases reached B in `error` (the `waitFor(... 'error')` passed, so hc reports the stand-in's error status), then failed at `b-error-restart.test.ts:64` and `:97` because B kept address `t1` and was not restarted. A temporary violation edit is impossible before the branch exists. At implement, one deliberate break per kept-state condition (drop the reset in `commitMove`, skip the `errored` write) shows the matching case red, one edit and one revert (design Q7 O1).

### All checks

`akrogon verify` at implement end runs `format`, `test` and `typecheck`. The planning typecheck with the new tests was green: `check plan-typecheck: 0 .../implementation/check-plan-typecheck-1796483609514-1314493.log`. No `merge_checks` and no paid or live run. Model-choice criteria: none. Credentials: the design names none, and `akrogon status b-only-review` prints no `Missing:` line. Not a slow-run leaf.

## Implementation notes

2026-12-05:
- D6 refined: hc 0.1.23 reports an errored terminal as `{"state":"error"}` with no `kind` or `msg` (observed on the fixture core), so the second-error reason quotes the last 10 non-blank lines of B's screen (`seat B reported hc error twice in <phase>; its screen ends:` plus the tail) instead of `kind`/`msg`. That is where a harness shows its provider error.
- C3 test corrected (commit `a2048e0c`, `Test-Change` trailer). The phase move dispatches its own leaf once (`src/next.ts:1663`), so the repair prompt reaches the standing B before the test's next pass. The stand-in now prints the block text on screen next to the bare error status. The case still runs the same scenario and condition.
- U3: `tests/AREA.md` is left unchanged because it is already 49 lines, over the 40-line cap for an AREA file this leaf touches. Adding a line would force an unrelated rewrite. The two new test files carry their criterion in their header comments.
