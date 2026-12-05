# Review A: b-only-review (check.review, round 0)

Base `080fa0ff7e2979015a8e9c8fc05d33c120f0a839`, reviewed head `33a13d8d93f046af40cd62c8545bbcb85433dac1`. Reviewed blind, without reading B's review.

Verdict: **fix** (F1, F2).

## Verification

- `akrogon verify` on the head is green (setup, format, typecheck, test), as `implementation/report.md` records: `verify leaf 33a13d8d…: green`. No code changed since then, so I reran no checks.
- Criterion proofs on the head: `check c1-c2: 0 …/check-c1-c2-1796484162187-2001882.log` (4 pass), `check c3: 0 …/check-c3-1796484164084-2002717.log` (2 pass). The deliberate breaks for the counter reset and the counter increment are both recorded red.
- The C1 test is red before the change at the dispatch, verdict and `waits_on` boundaries. The C2 test is red under a violation edit (plan.md logs). C3 drives a real hc core into `error`. No test mocks the unit under test.
- `startSeat` writes its seat ref through `change(readState(path))` (`src/seat.ts:290`), so the `errored` count saved before the restart survives it. The two-errors case proves this end to end.
- `src/AREA.md`: its repo paths exist. The only "missing" names a listing finds (`timings.jsonl`, `deploy.yaml`, `stopped.yaml`, …) are runtime record names that predate this diff.
- Brief criteria: 1 (inline B-only dispatch, verdict and `waits_on`), 2 (subagents unchanged; direct leaves covered by the existing direct tests) and 3 (restart once, no loss or attempt charged, second error fails the leaf with an attention notice, reset per visit) each have a test that fails when the criterion breaks.
- Design exclusions hold: no config key, A's prompts unchanged outside `check.review`, check-issue wording untouched.

## Fixes

### F1: a leaf saved by this release cannot be read after `akrogon rollback`

- Source: a real operator action. `akrogon rollback` is the documented recovery after a bad deploy (`docs/reference/roll-back-a-release.md`), and this leaf changes dispatch, so a rollback after its deploy is a realistic path. `stateSchema` is a `strictObject`. `errored: counts.prefault({})` fills `{A:0,B:0}` on every read, and `saveState` writes the whole parsed object, so every leaf the new release saves gains `errored`.
- Trace: I loaded the rollback target's own schema (`/home/ivan/.akrogon/releases/080fa0ff…/src/state.ts`):
  - a state without `errored` parses;
  - a state with `errored: {A:0,B:0}` gives `unrecognized_keys … "errored"`;
  - this head's `parseLeafState(base).errored` is `{"A":0,"B":0}`.
- Consequence today: after a rollback, every open leaf the new release touched is unreadable. Dispatch reports it, it reserves capacity and it never runs until someone hand-edits each `state.yaml`. Nothing tells the operator. The rollback page lists this kind of step for `debate` (line 24) but says nothing about `errored`.
- Gap: the rollback contract. Older-release state requirements are listed on that page, and the repo's other recent state fields (`direct`, `frozen`, `merge_exit`, `broadcast`) are optional and written only when set.
- Repair, either one: write `errored` only when non-zero (an optional field cleared by `commitMove`), or add the matching restore line to `docs/reference/roll-back-a-release.md` (remove `errored` from each `state.yaml` before rolling back past this release). The first option removes the problem instead of documenting it.

### F2: the lifecycle guide still says the first review always prompts both seats

- Source: a real user reading. An operator on an `implement: inline` repo (akrogon's own `issues/config.yaml` sets `inline`) reads the guide's review section. The same page documents `inline` as a supported mode at line 118.
- Trace: `docs/guide/09-lifecycle.md:136` says "When `csv-export` enters `check.review` for the first time (`fix_rounds` is `0`), Akrogon dispatches check-issue to **both slot A and slot B**". Under this diff, an inline repo prompts B only, and the same page's table at line 90 now says so. The page contradicts itself.
- Consequence today: an inline operator expects a `review-A.md` and an A verdict that never come.
- Gap: implement-issue requires every doc the diff makes stale to be updated before review. The plan's doc checklist named line 90 but missed line 136.
- Repair: one clause at line 136, for example "(only slot B when `implement: inline`)".

## Nits

- N1: in an inline repo, A's `busy_since` from `implement` is never observed or cleared during round-0 review, because dispatch only observes required seats. Status JSON and observe lines can show a stale busy time for an idle A until the leaf moves on. This already happens in later review rounds, where A is not required either. Deferred because it is informational only and nothing blocks on it. Real observe output showing a stale A busy time misleading the watcher would make it a Fix.
- N2: a B restarted on `error` keeps the old terminal's `busy_since` until the next pass observes the new seat. The silent-end restart already does the same. Deferred for the same reason.
- N3: each `next` pass the listener wakes acts on `error` at once. If a harness reports a transient `error` while retrying by itself, B is restarted and loses its context, and a second transient error fails the leaf. The brief locks "second error fails". No real harness output showing a self-recovering `error` was available. Such output would make this a Fix.

## Docs

`docs/reference/state-and-phases.md`, `docs/reference/config.md`, `docs/reference/words.md`, `docs/guide/12-when-work-stops.md` and the `09-lifecycle.md` table match the code. F2 is the one stale line.
