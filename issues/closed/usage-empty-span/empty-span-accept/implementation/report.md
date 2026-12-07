# Implementation report: empty-span-accept

Base: 5bbb68c4ce30ac7a905c5cc202227db6be9acd15 (`origin/main` at implement end)
Head: 6e22c3ba755bf0743276f655d241923a9cc5835e

## Changed files and reasons

- `skills/chart-issues/scripts/chart-usage.ts` — `windowsOf` refusal moved from `Date.parse(s.to) <= from` to `<` with the message reworded to `to must be at or after from` (commit a908b7b6); a wrap to prettier width, no behavior change (commit 6e22c3ba). The half-open window builder `if (from < endMs)` stays strict per the design, so an equal-bounds span passes validation and drops out of `wins` on its own.
- `tests/chart-usage.test.ts` — planned at planning, commit 74ef8395 (criterion-1 blocks in `spans filter records, calls and minutes into their half-open windows`; `to before from` case replacing the false equal-bounds expectation in `invalid spans exit non-zero, name the field and write no USAGE.md`). Not touched in implement.

No other file changed. No implementation-only constraint surfaced, so plan.md got no `## Implementation notes`.

## Refresh

Both refreshes (implement start, implement end): branch already at base tip `origin/main` 5bbb68c4, no rebase movement, head unchanged.

## Commands and results

1. `akrogon run-check --name criteria-green -- bun test ./tests/chart-usage.test.ts --timeout=120000` on a908b7b6 — exit 0, 21 pass 0 fail. Log: `implementation/check-criteria-green-1796589740662-1634580.log`. Wall time 1.1 s of tests inside the run.
2. First `akrogon verify` on a908b7b6 — red at `format` (prettier width on the new refusal line); repaired by the wrap commit 6e22c3ba. Logs `implementation/check-format-1796589760606-1665773.log` (red), setup/typecheck green.
3. Same criterion command on 6e22c3ba (rerun per the implement-end rerun rule, product file touched) — exit 0, 21 pass 0 fail. Log: `implementation/check-criteria-green-1796589804321-1818582.log`.
4. Second `akrogon verify` on 6e22c3ba — killed mid-`test` stage by the caller shell timeout at 600 s (seat undersized the tool timeout). Recovery: capture pair read, process and temp-dir discovery found nothing of this leaf, no grants exist; `implementation/cleared-c13949d6-17c8-411b-a414-a5d4ef0a455d.md` written. No `check test:` line printed for that attempt; no grants, so no live-resource cleanup applied.
5. Third `akrogon verify` on 6e22c3ba — green. During the wait the run printed `waiting for akrogon/land-leg-deadline test` (another leaf's land run held the repo; a queue wait, not a failure) and reused run id c13949d6, which this time completed. Receipt: `verify leaf 6e22c3ba755bf0743276f655d241923a9cc5835e: green`. Stage logs: `implementation/check-format-1796589821669-1830021.log`, `check-typecheck-1796589832610-1830021.log`, `check-test-1796590537977-1830021.log` (all exit 0). Wall time: the verify invocation ran ~40 min inside the caller timeout window, dominated by the land-run queue wait and the full `bun test` suite; the test stage's own green run is in the kept log.

## Criterion evidence

- Criterion 1 (equal-bounds span accepted, counts nothing): the two blocks in `spans filter records, calls and minutes into their half-open windows` pass in the green run (log in command 3): alone — exit 0, `calls 0`, `working minutes 0.0`, `output_tokens 0`, window line `2026-10-06T10:36:00.000Z to 2026-10-06T10:36:00.000Z`; trailing `[10:00, 10:20)` — totals of the real span alone (`calls 2`, `input_tokens 500`, `output_tokens 250`, `working minutes 20.0`), so g5's final record at exactly the instant (10:36, 180 output) is not counted. Red-before: `implementation/check-criteria-red-1796589594653-1155259.log` from planning (exit 1 with `to must be after from`); green-after in command 3 — the bug record.
- Criterion 2 (reversed span refused, reworded): case `to before from` in `invalid spans exit non-zero, name the field and write no USAGE.md` passes in the green run — non-zero exit, stderr matching `/spans\.0\.to: to must be at or after from/`, no USAGE.md written. Red-before in the same planning log (old wording `to must be after from`).

No deliberate-break run was needed: no new test file exists, and the planning red run showed both planned steps red on the live product for the real buggy behavior.

## Known limitations

None. No unverified criteria, no base red, no advisory findings, no paid sessions, no grants.
