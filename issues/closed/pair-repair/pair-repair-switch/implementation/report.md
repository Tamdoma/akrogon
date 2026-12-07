# Implementation report: pair-repair-switch

Mode: `implement: inline` — serial-solo, A implemented everything with no workers, no sub-briefs.

Base: `b4f21359ac08fe22bc5c8c66b31b766419c70b69`. Committed head: `32b1b1c032e1e7d33247450a675e401c1d0df506`.

Refreshes: pass opened on `02cf8b37`, rebased onto `f11e7da5` (clean); rebased onto `b4f21359` after the implementation commit (clean, 3 commits replayed). No conflicts either time.

## Commits

- `dd70ed78` test(pair-repair-switch): the planner's committed proofs (rebased, unchanged).
- `7a1fea80` test: corrected the scoreboard trips expectation — wrong-expectation exception, trailer cites brief criterion 4. The planned lines were internally inconsistent: per-leaf entries summed to 7 while the header read 5, and the twice entries inverted the merged-leaf units (first merge 1 trip with zero rows into check.fix in its unit, second merge 0 with two such rows). Corrected to the brief-literal counts: total 8, twice entries 0 then 2. Evidence: first implementation run diff at the bottom of this report.
- `aacf325e` feat: the product implementation — `src/usage.ts` (flag declaration), `src/akrogon.ts` (dispatch threading), `src/phase.ts` (strict parse, transition rule, threading through commitMove), `src/log.ts` (optional `pairs` schema field, logMove writes it only when given), `src/scoreboard.ts` (leafRounds extended in the same pending-per-slug pass: windowed pairs sum, trips with the resumption collapse), docs (`state-and-phases.md`, `commands.md`, `files.md`), `src/AREA.md`, `tests/AREA.md`. Amended once for prettier formatting of `src/scoreboard.ts`.
- `32b1b1c0` test: `tests/timing.test.ts` drive gained `--pairs 0` — one instance of the forbidden call shape the planner's correction list missed; trailer cites brief criterion 1. Found by the first full verify, which failed only this test.

## Criterion proofs

- Criteria 1, 2, 3, 5: `akrogon run-check --name criteria-green` over `tests/phase.test.ts`, `tests/scoreboard.test.ts`, `tests/command-reference.test.ts` on head `b285cd0b` (pre-rebase SHA of `aacf325e`, same tree content) — exit 0. Log: `implementation/check-criteria-green-1796642376604-2176759.log`. Criterion 4 is in the same run (scoreboard file).
- Deliberate-break proofs for the never-red-at-planning parts, each reverted before committing:
  - `check-break-phase-1796642243245-2136149.log` (exit 1): pairs rule refusing nothing — exactly the two never-red refusal tests go red (`B repair moves... refused without --pairs`, `--pairs is refused with its reason...`), all 77 other tests in the file stay green, covering the kept corrected tests.
  - `check-break-phase-require-1796642293512-2152934.log` (exit 1): flag required unconditionally — `a direct leaf merges from check.repair without --pairs...` goes red (the opposite direction), the acceptance test and the bare refusal test stay green.
  - `check-break-scoreboard-1796642301944-2158368.log` (exit 1): trip counting broken — the main scoreboard test fails on the trips lines only; every pre-existing line (rounds, pairs, verify measures, causes, earliest rows) matches unchanged in the diff.
- `akrogon verify` on committed head `32b1b1c0`: green — `verify leaf 32b1b1c032e1e7d33247450a675e401c1d0df506: green`. Logs: `implementation/check-format-1796642605754-2555523.log`, `implementation/check-typecheck-1796642608754-2555523.log`, `implementation/check-test-1796642813252-2555523.log`. Wall time: the test leg ran about 20 minutes (17:43–18:03); format and typecheck under a minute each.
- Earlier verify on `aacf325e` (pre-amend): red — the format leg flagged unformatted `src/scoreboard.ts` (cause in the leaf diff, fixed by prettier, amended) and the first post-amend verify red on `tests/timing.test.ts` (cause in the leaf diff: the missed call-shape instance, fixed in `32b1b1c0`). No retry or known-red judgment applies: both reds had causes in the leaf's diff.

## Documentation

- `docs/reference/state-and-phases.md`: the `--pairs` requirement, every refusal shape, and the log-row effect in the move contract.
- `docs/reference/commands.md`: invocation gains `[--pairs <n>]` (the contract test passes); effect texts for `phase` and `scoreboard` describe the flag and the two new lines.
- `docs/reference/files.md`: `log.jsonl` row documents the optional `pairs` field.
- `src/AREA.md`, `tests/AREA.md`: one clause each, both files kept at 40 lines.

## Known limitations and unverified criteria

- Accepted design limitation: pairs repaired in a visit ending `check.repair -> failed` carry no `--pairs` (failed takes only `--reason`); seed 198 tells the reader to consult `review-B.md` for such leaves.
- The scoreboard pairs count is windowed inside the merged-leaf unit while rounds reach back before the window — this asymmetry is what the fixture pins down; recorded under `## Implementation notes` in plan.md.
- A slotless B repair exit without `--pairs` is neither required nor forbidden (the criteria name only the explicit `--slot B` forms); recorded in plan.md notes.
- Criterion 5's descriptive-prose half has no mechanical proof by design; evidence is this report plus the doc diffs, for review reading.
- No unverified criteria.

## Lesson

- `learnings/history/2026-12-07-never-printed-expectation-arithmetic.md` plus its active line in `learnings/LESSONS.md` (in the registered checkout, left uncommitted for the operator per the lesson rule): hand-computed expectation lines that never print on base are unvalidated arithmetic.

## check.fix round 1 (review-B F1)

Before commits: `1614002adb5243c6c102ea69310d8b4b9e5b42e3` (reviewed head). After commits: `e38917ba20c7eafb2b720ec9e4838605f913792a`, base unchanged at `b4f21359` (refresh found no upstream movement).

F1 was correct: the window filter on pair rows contradicted criterion 4's merged-leaf unit (rows back to the slug's previous merge) and the design's sum over every row of a leaf. Repairs:

- `a472878b` test: the b-pre expectation corrected to count the pre-window pair (5 pairs across 2 leaves, entries in merged-row file order), fixture comments fixed; `Test-Change:` trailer cites criterion 4. Deliberate break of the exact defect (restoring the window filter) turns the corrected expectation red on only the pair lines: `implementation/check-break-pairs-1796643241042-3189706.log` (exit 1), reverted before committing.
- `e38917ba` fix: `src/scoreboard.ts` drops the window filter on pair rows and the comment matches; `docs/reference/commands.md` effect text corrected.
- Plan corrected first per the check.fix rule: the implement-time pairs-windowing note replaced by the unit counting rule with the criterion and design citations.

Proof: `akrogon verify` on `e38917ba` green — setup, format, typecheck, test all exit 0 (logs `implementation/check-*-2555523.log`/`check-*-3191066.log`; the test leg about 20 minutes). The corrected scoreboard expectation passes inside that green run. The `docs/reference/commands.md` change is covered by the command-reference contract test inside the suite.
