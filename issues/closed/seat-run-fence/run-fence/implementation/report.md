# Implementation report: run-fence

## Mode

`implement: inline` — serial-solo, no workers, no sub-briefs. This pass resumed
the work of a pass that ended before committing: it found the implementation
uncommitted in the worktree, reviewed it against the plan's gap decisions D1-D6
(all matched), committed it as scoped work, and finished the remainder (docs,
deliberate-break proofs, verify).

## Refresh

- Prior base: 3e8c96fb0c21a0aab1e1f1788902705ef7c9079e, prior head: 350a899f (pre-rebase).
- New base (origin/main, config `AKROGON_BASE`): ac9619631ac3f4fdcf944b7aa8bdeb334384fc9f.
- Rebase of 3 commits onto origin/main: clean, no conflicts (the one new main
  commit touched only skill files). New head after rebase: bd3c8116.

## Changed files and reasons

- `src/scope.ts` — `landSlice` constant; `refuseRunSliceOverride()` (real-home
  refusal via `canonicalPath` on both sides, blank reads as unset per D6);
  `runSliceOverride()` validation; `runSlice` now routes through the override.
- `src/land.ts` — `launchLand` validates and reads the override once before
  `systemd-run` (D5), forwards `--setenv` only when the caller set it and
  carries `UnsetEnvironment=AKROGON_RUN_SLICE` otherwise; the hold record reads
  `runSlice(landSlice)` so hold, pass and checks agree; `landAttempt` passes the
  `land` marker into both `verify()` calls (D3).
- `src/verify-pass.ts` — `passRecordSchema` gains optional `land: true`; old
  records parse unchanged, new records under an old binary read as no pass, both
  directions bounded per D1.
- `src/verify.ts` — `PassKey`/`samePass` gain the land marker (criterion 5);
  `verify()` takes the in-process `land` argument and refuses the override at
  entry before any pass join or receipt reuse; `passOnce` writes `land: true` on
  a land's record; `launchPass` picks the slice from `record.land` and unsets an
  absent `AKROGON_RUN_SLICE` beside the display names; every `checkedRun` call
  passes `record.land === true` and `verify-${record.scope}` (D4).
- `src/run-check.ts` — `runCheck` refuses the override at entry before the run
  folder; `checkedRun` gains the `land` and `checkCaller` arguments, always
  writes `AKROGON_CHECK_CALLER` over any inherited value and picks
  `runSlice(landSlice)` for a land.
- `src/config.ts` — `AKROGON_CHECK_CALLER` joins the reserved `constructed` set.
- `docs/reference/commands.md` — the verify join key gains the land marker.
- `docs/reference/config.md` — reserved names gain `AKROGON_CHECK_CALLER`.
- `docs/reference/checks.md` — the check environment gains
  `AKROGON_CHECK_CALLER` with its three values as who started the check.
- `src/AREA.md` — join key gains the land marker; the verify-pass sentence names
  the land slice; the `scope.ts` line states the test seam, its real-home
  refusal and the marker rule.
- `tests/` — planning-era files only; this pass changed them only with
  `prettier --write` formatting (commit 2388a8aa, `Test-Change` trailers), no
  expectation edited.

## Deliberate-break proofs (never-red tests, per plan)

1. Criterion 3 (override chain): broke `launchLand` to never forward the
   override. `akrogon run-check --name break-override` — red: "a land started
   off the real home with an override set carries it into the land unit…"
   fails at the `--setenv=AKROGON_RUN_SLICE` expectation. Log:
   check-break-override-1796656219043-2512026.log. Break reverted.
2. Criterion 4 boundary tests (both files): broke `checkedRun` and `launchPass`
   to place every run in `akrogon-land.slice`. `akrogon run-check --name
   break-slices` — run-check exit 1, verify exit 1, green-merge exit 1, the
   three "stay outside akrogon-land.slice" tests red, while the control run
   (criterion 2 chain and criterion 5 separation) stayed green, control exit 0.
   Log: check-break-slices-1796656241274-2513450.log. Break reverted.

## Commands run and proof results

Head proofs below all ran on the final head c9403fd6 (base ac961963) unless
noted.

| Command | Result | Log |
|---|---|---|
| `bun test ./tests/config.test.ts -t 'config refuses AKROGON_CHECK_CALLER'` | 1 pass 0 fail | check-cfg-caller-1796655929359-2488050.log (head bd3c8116) |
| `bun test ./tests/run-check.test.ts -t '…'` (4 criterion tests) | 4 pass 0 fail | check-rc-criteria-1796655937822-2488564.log (head bd3c8116) |
| `bun test --timeout=120000 ./tests/verify.test.ts -t '…'` | 4 pass 0 fail | check-vf-criteria-1796655941058-2489068.log (head bd3c8116) |
| `bun test ./tests/display-env.test.ts` | 8 pass 0 fail | check-de-tests-1796655944157-2490503.log (head bd3c8116) |
| `bun test --timeout=120000 ./tests/green-merge.test.ts -t '…'` | 5 pass 0 fail | check-gm-criteria-1796655973210-2495050.log (head bd3c8116) |
| Final combined rerun of all the above on c9403fd6 | 22 pass 0 fail | check-final-proofs-1796656812693-3557139.log |
| `akrogon verify` (leaf scope) | green | verify leaf c9403fd6: green; logs check-setup/format/typecheck/test-17966565/67/78-2889999.log |

Note: a first green-merge targeted run without `--timeout=120000` failed three
tests at bun's 5 s default timeout (the tests use `sleep 5` checks); rerun with
the suite's timeout passed. Not a product signal.

`akrogon verify` wall time: ~4 minutes (first red run ~4 min on format failure,
green run 15:05:19→15:09:46 UTC). Typecheck and format each seconds. No paid
session, no slow or live run, no browser.

## Done-criteria mapping

1. Real-home refusal before run folder / join / receipt reuse, no unit started;
   honoured off the real home: tests in run-check.test.ts, verify.test.ts
   (receipt-reuse arm, live-join arm, honoured arm) and green-merge.test.ts
   (`akrogon next` arm) — all pass.
2. Land with no override: hold/pass/checks in akrogon-land.slice, no
   `--setenv=AKROGON_RUN_SLICE`, `UnsetEnvironment` on both units — green-merge
   chain test passes.
3. Off-real-home override: carried into the land unit, hold/pass/checks agree in
   the override slice — green-merge override test passes; deliberate break
   proven red.
4. Hand verify --attempt/--holder/run-check outside the land slice — boundary
   tests pass; deliberate break proven red with controls green.
5. Land and hand verify of the same tree never share a live pass — green-merge
   separation test passes.
6. `AKROGON_CHECK_CALLER=run-check` for leaf, nested-in-verify-merge and
   overwrite of an inherited `bogus` — run-check and verify probes pass.
   (`--holder` shares the same `runCheck` path.)
7. `verify-leaf`/`verify-merge` probes pass (`--holder` merge included in the
   merge probe).
8. Config refusal test passes.
9. The kept merge_checks refusal test is unchanged and the leaf's full `test`
   check (which runs it) is green inside `akrogon verify`.
10. Docs edited at the lines named; `tests/docs-links.test.ts` passes inside the
    green verify; the edited src/AREA.md lines add no new links.

## Known limitations

- The reverse schema crossover (new record read by an old binary) parses as no
  pass; bounded to a pass live across a release switch, per D1 — accepted in
  plan.
- No unverified criteria.
