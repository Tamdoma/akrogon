# Implementation report: tie-test

Base: 8c1b32e0731afac8bf6c2831d5ba482fcf35e4a9 (origin/main at refresh)
Committed head: 524348aedc2470075dc90292c4be62f37f71aa77

## Refresh

- Prior base: 61da82ea8429dd1bb15a94a42d59d5ad14aa3f95; new base: 8c1b32e0731afac8bf6c2831d5ba482fcf35e4a9.
- Prior head: 52ae8f04 (pre-rebase commit of the scoped work); new head: 524348aedc2470075dc90292c4be62f37f71aa77.
- Fetch succeeded; rebase onto origin/main was clean (no conflicts).

## Changed files

- `skills/chart-issues/assets/autopilot.md`: inserted the order before calling a tie (verified grounds; signposts, then standing values applied to a checked property; a deciding check runnable at charting against today's code) and the tie-with-test route before the no-test route, keeping the no-test clause as fallback (D1). Door-judged eligibility: one small differing part behind a named shared boundary, the differing part in one leaf, and an existing quick local check that is not paid or live (D7). Build order chosen by "build the other option's slice only when its result can still change the winner". `## Taken` records A's pick to settle the tie by the test in the named leaf and the pass-end line names it (D2).
- `skills/chart-issues/assets/shapes.md`: tie block form inside the fenced design template under `## Leaf files`, present only when a tie needs it (D8), and the held state "set to the tie test in this leaf" in `## Held disagreements`, which the report resolves. The form holds every Taken Q2 field plus the correction: options by defining mechanism, shared boundary, outcome both owe, deciding property with its one-right-answer source, deciding check (timing only as a bound with a named source), preferred option, build order, complete winner rule with amount direction and equality meaning (D3, D4, D5), brief winner criterion, planner freeze with no option-specific test planned. Builder steps: common commit with baseline-evidence run only, each slice its own commit on the common commit repairing only inside its named mechanism, winner rule applied to built slices only; pass-or-fail other-slice and switch line scoped to pass-or-fail (D3); amount comparison builds both and picks the better passing amount. Rerun sentence with the `check.repair` exception (D9) and the land-time rebase limit (D10). Report evidence per built slice only, skipped slice not built and not disproved with no hash, dropped by hash and kept by subject (D6, D13). Reviewing-seat checks: same frozen check and inputs on every built slice, each slice implements its named mechanism, rule yields the kept option, winner-only diff, wrong switch is a Fix.
- `skills/implement-issue/SKILL.md`: one sentence under `## implement`: when `design.md` holds a tie block, A builds the slices itself (never a worker) and follows the block's steps, deciding nothing the block leaves open (D11, D12).

No test was added, changed or deleted. No other doc is stale: `skills/AREA.md` describes these files generically.

## Proof by criterion

All three criteria are proven by the reviewing seat's reading against autopilot-drops Taken Q2 and its correction, per plan.md. No test, recorded run or kept test proves them.

- Criterion 1: `akrogon verify` on 524348ae: green (see below). B reads `autopilot.md` against Taken Q2 (D1, D2, D7).
- Criterion 2: same verify run. B reads the fenced tie block and held state in `shapes.md` against Taken Q2, the correction and the brief field/step list (D3-D6, D8, D9, D13).
- Criterion 3: same verify run. B reads the one sentence in implement-issue `## implement` against Taken Q2 (D12).

## Commands run

- `akrogon config`: inline mode; checks are format, test, typecheck.
- `git fetch origin --prune`: exit 0, no output.
- `git rebase origin/main`: clean, rebased 52ae8f04 onto 8c1b32e0 as 524348ae.
- `akrogon verify` on 524348aedc2470075dc90292c4be62f37f71aa77: green. Wall time about 134 seconds for the test check (130.76s in the runner summary). Logs in `implementation/`:
  - `implementation/check-format-1797081473385-94944.log`: format 0
  - `implementation/check-typecheck-1797081476359-94944.log`: typecheck 0
  - `implementation/check-test-1797081607267-94944.log`: test 0, "1685 pass, 0 fail, Ran 1685 tests across 114 files. [130.76s]"

## Known limitations

- The tie evidence is bound to the last seat-reviewed inputs; a land-time rebase is a stated limit, not a rerun trigger (D10).
- No criterion is proven by an executable test. Proof is B's reading only, as planned.
