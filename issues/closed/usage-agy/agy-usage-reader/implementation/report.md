# Implementation report: agy-usage-reader

Base: `94fd58a97251e8016ad5c8c271bb93280ee76706` (origin/main, AKROGON_BASE). Refresh at pass start and end: fetched, branch already on that base, no rebase move.
Branch head: `5b9cd4b3ada17a7f82d740496e8b9c3a13665cb6` on top of plan commit `5c492a6a` (kept criterion 2 test, already committed with its Test-Change trailer).

## Changed files

- `skills/chart-issues/scripts/chart-usage.ts`: `tsOf` now reads and names its `field` argument; one `HARNESSES` map (`{file, read}` per harness, agy included) replaces `locate`'s harness list and the dispatch ternary, unknown harness still reported as `unknown harness <name>`; new `agySession` counts records carrying all three token fields in-window, validates `created_at` and token fields over the whole file, builds turns from USER_INPUT records in file order; `agyFile` derives `<root>/brain/<id>/.system_generated/logs/transcript.jsonl` from `<root>/conversations/<id>.db`.
- `docs/guide/08-hand-off.md`: usage-summary sentence now names agy beside codex and pi (subagents unmeasured).

## Proofs (all on head 5b9cd4b3 unless noted)

Criterion 1, recorded run on a temporary copy of `issues/chart/autopilot-lean/seats.yaml`, final head:
`akrogon run-check --name agy-c1-final -- sh -c 'bun .../chart-usage.ts <tmp>/charts/autopilot-lean 2026-12-12T20:45:34Z && cat .../USAGE.md'`
Result exit 0, `check agy-c1-final: 0 .../implementation/check-agy-c1-final-1797286996172-2255256.log`. Seat D: calls 135, `input_tokens` 1305141, `cache_read_input_tokens` 34993344, `output_tokens` 367035, turns 13, working minutes 50.5, models `gemini-4-neon-xhigh`, subagents unmeasured (agy); summary gives `D=367035`, `outcome done`. Same run at `<until>` 2026-12-12T20:29:19Z (`check-agy-c1-head-early-1797286965658-2253522.log`, exit 0): seat D calls 111, `input_tokens` 903544, `cache_read_input_tokens` 29521083, `output_tokens` 280915, turns 12. Red before is quoted in plan.md from the planning run (`seat D: usage unmeasured (unknown harness agy)`, `outcome partial`).

Criterion 2, kept step in `tests/chart-usage.test.ts` (committed at planning), on head:
`akrogon run-check --name agy-test -- bun test --timeout=120000 ./tests/chart-usage.test.ts -t agy` exit 0 (`check-agy-test-1797286939984-2252844.log`): partial in/out-of-window, bad `created_at`, bad session shape, missing transcript and non-numeric seats are `usage unmeasured` naming the field or path with `outcome partial`; tokenless CHECKPOINT skipped, valid agy seat measures calls 1 / 100 / 200 / 30 / turns 1 / 1.0 min. Full file also green: `check chart-usage-all: 0 .../check-chart-usage-all-1797286975755-2254020.log` (22 pass).

Criterion 3, recorded runs at `<until>` 2026-12-12T20:45:34Z on the same seats.yaml with seat D's entries removed, base script vs head script, each printing stdout and USAGE.md: `check-agy-c3-base-1797286970003-2253688.log` and `check-agy-c3-head-1797286972579-2253840.log`, both exit 0; `diff` of the two logs is empty (byte-identical).

Final gate: `akrogon verify` on head 5b9cd4b3, green (format, typecheck, test all 0; wall time about 2.8 min from the kept log timestamps). Cheap proofs before it: prettier check and `bun run typecheck` on the changed files, both exit 0 (`check-format-agy-...log`, `check-typecheck-agy-...log`).

## Limits

Per design, unchanged: a turn ending in its opening second is dropped by the shared print filters; agy subagent conversations are not read (subagents unmeasured); the final call's own duration is not seen. No unverified criteria.
