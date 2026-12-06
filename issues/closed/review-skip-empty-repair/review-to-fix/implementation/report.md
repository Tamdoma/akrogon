# Implementation report: review-to-fix

## What changed and why

Implement mode: inline (serial work by A, no workers).

- `src/routing.ts` — `routing['check.review'].next` gains `check.fix` (commit 99b2fd22): the move
  becomes legal so the gate in `src/phase.ts` decides acceptance.
- `src/phase.ts` (commit 99b2fd22):
  - `transition` refuses a `check.fix` request from `check.review` unless the verdict is `fix`,
    `requiredSlots` is the sole reviewer (B by shape) and the leaf is not direct. The gate sits after
    the verdict-shape check and before the `--check` ok print and before the verdict is recorded, so
    a refused request records nothing.
  - The `check.review` destination honours an accepted request: a `fix` verdict with `check.fix`
    requested lands in `check.fix`; with `check.repair` or `merge` requested the destination is
    `check.repair` as today.
  - `commitMove` increments `fix_rounds` also on `from: check.review`.
- `skills/check-issue/SKILL.md` (commit 31f845b6): `check.review` gains the review-time routing
  paragraph — missing-machinery `failed` stop first, then the check.repair routing rule applied at
  review, the direct move only when B is the sole required reviewer of a non-direct leaf and every
  Fix is `Handed to A`, operator-only items unchanged with A making the stop after its repairs — and
  the finish line names `check.fix` under the direct move.
- `skills/implement-issue/SKILL.md` (commit 31f845b6): check.fix input names the latest `Handed to A`
  list written at check.review or check.repair.
- `docs/reference/state-and-phases.md` (commit ac740a82): check.review's allowed next gains
  check.fix, the verdict sentence gains the direct-move exception, `fix_rounds` gains the
  check.review source.
- `docs/guide/09-lifecycle.md` (commit ac740a82): check.review's next phases gain check.fix and the
  fix-verdict path text gains the direct move.

## Gap decisions applied

D1–D5 kept as written. D1's conclusion was confirmed by the green runs: no consumer change needed.
No implementation-only constraint surfaced, so `plan.md` holds no `## Implementation notes` addition.

## Branch

- Base (AKROGON_BASE): 0e4f8aa968ace4cde410c69848d2157e603e3439
- Head: ac740a823f63a176b2d338b6eca50bfdea923bb6
- Refresh at implement start: no-op — branch already sat on the fetched origin/main tip, so no rebase
  ran and nothing moved.

## Commands and results

| Command | Commit | Result | Log |
| --- | --- | --- | --- |
| `bun test --test-name-pattern '^(a fix verdict with check\.fix requested moves a non-direct leaf|a check\.fix request from check\.review is refused without a fix verdict|review fix routes to check\.repair)' ./tests/phase.test.ts` (criteria-implement) | uncommitted final code | 3 pass, 0 fail | check-criteria-implement-1796570422116-2847790.log |
| same command under the deliberate break (criteria-break) | uncommitted, gate deleted | 1 fail (the criterion-2 test), 2 pass | check-criteria-break-1796570441485-2918490.log |
| same command, break reverted (criteria-final) | uncommitted final code | 3 pass, 0 fail | check-criteria-final-1796570482370-2989736.log |
| `bun test ./tests/docs-links.test.ts ./tests/docs-em-dash.test.ts ./tests/docs-pictures.test.ts` (docs-checks) | ac740a82 | 31 pass, 0 fail | check-docs-checks-1796570615816-3237586.log |
| `akrogon verify` | ac740a82 | green (setup, format, typecheck, test all 0) | check-test-1796570938635-3242180.log et al. |

## Done-criterion proofs

1. Accepted move (criterion 1): the test `a fix verdict with check.fix requested moves a non-direct
   leaf with sole reviewer B straight to check.fix` passes on the final head (criteria-final log) —
   inline acceptance (state `check.fix`, `fix_rounds` 1, log row `from: check.review, to: check.fix`),
   the positive `--check` control (prints `ok`, state byte-identical) and the subagents round-1
   acceptance (`fix_rounds` 1 → 2). The planning red run is
   `implementation/check-criteria-red-1796569851253-239381.log`.
2. Refusal shapes (criterion 2): the test `a check.fix request from check.review is refused …` passes
   on the final head (criteria-final log). It passed vacuously at planning (never-red), so the
   deliberate break proof ran: deleting the refusal gate in `src/phase.ts` turned it red
   (`error: expect(received).not.toBe(expected)` at the non-fix refusal assertion, criteria-break
   log) while the acceptance test and the kept `review fix routes to check.repair` test stayed green
   in the same run, pinning the red to the refusal logic. Break reverted before committing.
3. Skill routing text (criterion 3): no mechanical test by design; the reviewing seat reads the
   `skills/check-issue/SKILL.md` diff in commit 31f845b6. The text states the four required elements:
   routing rule applied at review before any edit, direct move only when every Fix is `Handed to A`,
   missing-machinery `failed` stop first, operator-only stop with A unchanged. docs-links,
   docs-em-dash and docs-pictures stay green (docs-checks log and the verify test leg).
4. Implement-issue input plus the two docs pages (criterion 4): no mechanical test by design; the
   reviewing seat reads the diffs of `skills/implement-issue/SKILL.md` (31f845b6) and the two docs
   pages (ac740a82): check.review's exits gain check.fix in both pages and the `fix_rounds`
   definition gains the check.review source. Function checks green as above.

## Wall time

- criteria-implement / criteria-break / criteria-final: seconds each.
- docs-checks: seconds.
- `akrogon verify`: about 9 minutes wall (setup 16:03:39→16:04:58 UTC receipt window, test leg
  ending 16:08:58), green.

## Known limitations and unverified criteria

- Criteria 3 and 4 are text changes whose correctness is the reviewing seat's judgment, as the plan
  records; nothing mechanical proves the wording guides a real seat.
- No live or paid operations: the leaf proves mechanical routing on phase fixtures only.
- No known-red judgment was needed: nothing failed outside the deliberate break.
