# Implementation report: judge-by-substance

Base: 587ad92a7a6dffc30e5388abeacfcb8f0869a862 (`origin/main` at pass start; fetch found no move, so no rebase was needed and the head was not carried over a refresh).
Head: feeb8a0193c4007638aeaf165010109103c4a8e8

## Changed files and reasons

- `cfb9414e` test: restore harden entry, strip and drop steps — `tests/merge-red-exit.test.ts` (+159): `addSlotD` helper and the three steps removed in 16167945, strip step corrected (retry launch asserted from `landLaunches` before any other pass; later red landing claims its batch from the leaf after the B repair commit). Carries the full keep reasons in its `Test-Change:` lines, as the still-installed skills require for this one commit.
- `feeb8a01` docs: judge C findings by substance and keep one keep-reason home — 9 files:
  - `skills/check-issue/repair.md`: in `check.repair`, B checks every `review-C.md` finding, Fix and Nit alike, judges it by the Fix rules of `## check.review` and never by C's label, and records taken / not taken with a one-line reason.
  - `skills/check-issue/SKILL.md`: keep-rule bar names `plan.md` (`review-B.md` for B's own) as the judged home; trailer listing no longer asks for the keep reason in the trailer; compact keep line drops the trailer half.
  - `skills/attack-issue/SKILL.md`: a probe and a reading confirm a finding equally and neither decides Fix or Nit; B judges C's findings, Fix and Nit alike, in `check.repair`.
  - `skills/plan-issue/SKILL.md`, `skills/implement-issue/SKILL.md`, `skills/chart-issues/assets/standing-design.md`: full keep reason written in `plan.md` beside the criterion (`review-B.md` for B) only; implement-issue's locked-tests paragraph no longer asks the trailer to carry the keep reason.
  - `docs/guide/09-lifecycle.md`, `docs/reference/skills.md`, `docs/reference/files.md`: pages updated to match, including the keep-reason home at the Planning keep-rule statement.

`src/phase.ts` is unchanged: `requireTestChangeCitations` / `requireFrozenCitations` still ask only `<exact path> <source and reason>`.

## Proof results

Criteria 1–5 are reviewing-seat readings per `plan.md` (no test checks prose, no paid session run). The readings are for seat B against the recorded harden-phase cases.

Criterion 6, command `bun test --timeout=120000 ./tests/merge-red-exit.test.ts --test-name-pattern harden` through `akrogon run-check`:

- Planning red run on the base (from `plan.md`): `check criteria-red: 0 .../implementation/check-criteria-red-1798134401462-2782153.log`, 3 pass, 0 fail — never-red, as planned.
- Green on the unchanged code at head `feeb8a01`: `check harden-green: 0 .../implementation/check-harden-green-1798134461786-2965740.log`, 3 pass, 0 fail, 49 expect calls.
- Deliberate breaks of the real code, each run once through `akrogon run-check` and reverted before committing (`breaks.diff` shapes from charting):
  - k1 (`src/next.ts` harden entry check removed): `check break-k1: 1 .../implementation/check-break-k1-1798134554914-2984977.log` — harden entry red (phase `merge`, expected `harden`); harden drop also red as a side effect.
  - k2retry (`src/land.ts` retry wake skipped after a strip): `check break-k2retry: 1 .../implementation/check-break-k2retry-1798134556461-3346527.log` — harden strip red (no new attempt launched by itself).
  - k2launch (`src/next.ts` launch skipped for a stripped harden): `check break-k2launch: 1 .../implementation/check-break-k2launch-1798134557702-3353101.log` — harden strip red (`landLaunches` length 0, expected 1).
  - k2restack (`src/batch.ts` `restackedHarden` restacks on any non-entry head): `check break-k2restack: 1 .../implementation/check-break-k2restack-1798134559775-3358328.log` — harden strip red (later landing strips the B repair commit; phase `merge`, expected `check.repair`).
  - k3 (`src/phase.ts` lost-D reset/clean removed): `check break-k3: 1 .../implementation/check-break-k3-1798134562230-3366382.log` — harden drop red (phase `check.repair`, expected `merge`).

`akrogon verify` on head `feeb8a0193c4007638aeaf165010109103c4a8e8`: green.
- `verify format: 0 .../implementation/check-format-1798134690495-3746571.log`
- `verify typecheck: 0 .../implementation/check-typecheck-1798134694694-3746571.log`
- `verify test: 0 .../implementation/check-test-1798134929651-3746571.log`
- `verify leaf feeb8a0193c4007638aeaf165010109103c4a8e8: green`

Docs check: one read-only helper on A's model (`docs-check-judge`), given only the worktree, the base-to-head diff and this task, searched tracked text and pictures in `docs/`, `skills/`, `src/`, `README.md` for keep-reason homes, `review-C` handling, probe/reading confirmation and sibling-set entries. Result: no findings; nothing edited.

## Known limitations

- Criteria 1–5 are unverified by machine proof by design; seat B's reading against the recorded harden-phase `review-C.md` (N2 taken as a Fix, N4 unrepaired), `review-B.md` F10 (the three keep-reason cases) and the changed pages is the proof the plan names.
- No refresh moved the branch this pass (base already current), so no refresh record beyond the base/head above.
