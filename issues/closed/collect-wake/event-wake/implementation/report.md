# Implementation report: event-wake

Base: 155e3b836d311167b0d0707463eaf2e0ad43e2d4 (`origin/main`, unchanged through the pass)
Committed head: 31464a4cde66c650f6875cf2a5132162ea22e41f (implementation commit 18613925 plus a trailer-only empty commit citing the tests/AREA.md edit; same tree)
Planner test commit on the branch: 66b70063 (test rows, red on base per plan.md)

## Refreshes

- Before coding: fetched `origin`; `origin/main` was still 155e3b83, branch already based on it, no move.
- After the implementation commit: fetched `origin` again; `origin/main` still 155e3b83, `git rebase origin/main` reported up to date, no move. Prior and new base are both 155e3b83; prior and new head 18613925.

## Changed files

- `skills/chart-issues/scripts/exchange.ts`: collect no longer spawns `hc wait`. `collect` makes one sweep, then `collectEvents` (the generalized former `collectSupplied`) follows `hc events` only while a seat is unsettled, sweeping on the snapshot and on status/turn/finished/lost events for an unsettled seat. `scan(aTranscript, position)` runs before the first sweep, before each sweep in the stream callback, and before `finish`. Deleted: the child-wait loop, `wakeSchema`/`childSchema`/`Child`, the children set and `t.parent === door` test in `sweep` (sweep now returns nothing, plan D1), and the `wake.reason === 'message'` input branch. The stream-ended error now reads `exchange.ts: consultant event stream ended before collection`. `stopWait` renamed `stopStream`; `finishWith` still stops the stream on every exit.
- `skills/chart-issues/assets/questions.md`: Exchange runner `input` receipt and any-input sentences, and the Waiting paragraph, rewritten to the transcript rule and the event-stream sweep (criterion 4).
- `tests/AREA.md`: door-exchange entry only.
- `tests/door-exchange.test.ts`: comment-only: the raw-wait fixture comment said "the exchange wait"; it now names `hc wait --children any`. No expectation changed; carried in the implementation commit with a `Test-Change:` trailer.

No test was written or edited by A beyond that comment. The criterion 1 rows, the rewritten `question` row and the `collectHcChild` helper were committed by the planner in 66b70063.

## Proof results

Criterion 1 (two kept rows, red on 155e3b83 quoted in plan.md: `Expected: "collected"` / `Received: "pending"`):

- `a collect rerun after a pending exit collects the lone consultant stop a killed wait would have taken` — pass on the fixed code.
- `a collect rerun after an input exit collects the lone consultant stop a killed wait would have taken` — pass on the fixed code.

Command (before the implementation commit, on the same code the commit holds):
`akrogon run-check --name door-exchange-green -- bun test --timeout=120000 --no-isolate ./tests/door-exchange.test.ts`
Result: `30 pass, 0 fail`, log `check door-exchange-green: 0 .../implementation/check-door-exchange-green-1797281882497-439177.log`. Both criterion 1 rows pass by name in that run.

Criterion 2 (kept rows by name, among them): the pending and rerun row, the marker-before-stop row (`collect counts two reports landing together...`), `under autopilot a seat that hits %s is dropped` for block/error/exit, `under No autopilot a blocked seat returns control to A at once`, the nudge and drop row, the relabel rows, `stranger` and `keys` — all pass by name in the same 30-pass run. The claims no row reaches (no `hc wait` spawn, one sweep then the stream only while unsettled, the stream-ended error naming consultants) are for B's reading under plan D5; for the record, `grep -c "hc.*wait" skills/chart-issues/scripts/exchange.ts` is 0 on the committed head.

Criterion 3 (rewritten `question` row): passes on the fixed code in the same run (`collect ends at once on question input...`, outcome `input`, `input.from` = B's address, text contains `question from B: which intake?`). Deliberate break, run once through run-check with the criterion's three kept input rows, then reverted before committing: removed the `queue-operation`/`enqueue` arm from the claude refine in `skills/chart-issues/scripts/input-records.ts`.
Command: `akrogon run-check --name question-break -- bun test --timeout=120000 --no-isolate ./tests/door-exchange.test.ts -t "collect ends at once on"`
Result: `check question-break: 1`, 2 pass / 1 fail in 90.19s. Quoted red: `expect(receipt.outcome).toBe('input')` — `Expected: "input"` / `Received: "pending"` on the question row, while `keys` and `stranger` stayed green, as the keep reason predicts. Break reverted with `git checkout -- skills/chart-issues/scripts/input-records.ts`; the committed diff does not touch that file.

Criterion 4: text sites edited as listed above; proven by B's reading under plan D5, no test.

## Checks

- Format and typecheck on the changed files, through run-check: `check fmt-type: 0` (`bunx prettier --check` on the four changed files, then `bun run typecheck`).
- `akrogon verify` on implementation commit 18613925: green. `verify format: 0`, `verify typecheck: 0`, `verify test: 0` (full suite plus the changed-test rerun-each pass), `verify leaf 18613925...: green`. The first `check.review` move was refused for a missing `Test-Change:` citation for `tests/AREA.md`; the trailer-only empty commit 31464a4c carries it, and `akrogon verify` then reused the green receipt (same tree `0be2c14f093a1adf34e1d56507323ebcfa89981a`). The test leg ran about 230 seconds; the door-exchange run 10.45 seconds; the break run 90.19 seconds.

## Known limitations

- The stream-ended error text and the contract prose (criteria 2 and 4 evidence blocks) are verified by B's reading, not by a test, per plan D5.
- Input a door records only after the running tool call ends reaching A when the call exits is the transcript-watcher's behavior by construction; the `question` row proves the during-call record path.
- No paid or live run; none was needed.
