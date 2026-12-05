# Report: bun-test-path-refusal

Serial-solo inline implement pass by A (one wave, one unit per plan.md D8; config `implement: inline`).

## Base and head

- Base: `080fa0ff7e2979015a8e9c8fc05d33c120f0a839` (= `origin/main`; branch was already current, refresh moved nothing)
- Head: `e083d586c31842779a3f44bb89eeb28ec90fe46f`

## Changed files and reasons

1. `src/run-check.ts` — `bunTestRefusal(argv, cwd)` plus the `runCheck` hook after the merge_checks refusal loop: a `bun test` argv (argv[0] `bun` or ending `/bun`, argv[1] `test`) is refused, exit 1 before anything spawns, when a non-flag token that contains `/` or ends in a test-file name form lacks the `./`/`/` prefix or names nothing relative to the working directory. No bun flag table. Refusal text names every offending token, the `./` form of a bare existing one, and the `--flag=value` guidance.
2. `docs/reference/checks.md` — the rule paragraph after the merge_checks paragraph plus one row in the refusal table, with the stated limits (`sh -c`/wrapped forms not judged; `--cwd` does not move the existence check).
3. `skills/AREA.md`, `tests/AREA.md` — `bun test tests/...` commands now written `bun test ./tests/...` (criterion 3).
4. `src/AREA.md` — the run-check line names the new refusal (the diff made it stale: it enumerates the refusals); its own bare `bun test tests/phase.test.ts` re-written `./`. Em-dash style of the file kept.
5. `tests/run-check.test.ts` — the planned tests, committed in plan.synthesis (commit `b2c7a606`, `Test-Change:` trailer), untouched this pass.

## Commands run and results

All criterion proof commands are direct `bun test` invocations through `akrogon run-check` from the leaf worktree, per plan.md.

| Proof | Command (essentials) | Commit | Result |
|-------|----------------------|--------|--------|
| Criterion 1 (refusals) + 2 (admissions) + 3 (docs) | `akrogon run-check --name impl-proof-final -- bun test --timeout=120000 ./tests/run-check.test.ts -t "bun test"` | `e083d586` | GREEN, 4 pass 0 fail — `check impl-proof-final: 0 .../check-impl-proof-final-1796482069808-145186.log` |
| Regression: whole run-check file | `akrogon run-check --name impl-run-check-file -- bun test --timeout=120000 ./tests/run-check.test.ts` | worktree state = `038fa27c` tree | GREEN, 42 pass 0 fail — `check impl-run-check-file: 0 .../check-impl-run-check-file-1796481718566-3622555.log` |
| Full configured checks | `akrogon verify` | `e083d586` | `verify leaf e083d586c31842779a3f44bb89eeb28ec90fe46f: green` — format/typecheck/test all 0, e.g. `check-test-1796482193655-145871.log` |

Wall time: `akrogon verify` approximately 2 minutes (test leg 117 s per its log timing; format and typecheck seconds each). All other commands seconds.

### Repair inside this pass

The first verify on `038fa27c` went red on one check: `README, docs markdown and docs pictures hold no em dashes` (tests/docs-em-dash.test.ts) failed on em dashes in the new checks.md paragraph and the refusal text. Cause inside the leaf's diff, so no retry/known-red path: repaired by removing the em dashes (commit `c499e41d`), then proofs and verify rerun green. Interim red receipt: `verify leaf 038fa27c…: red`, log `check-test-1796481863714-3630141.log`.

## Done-criteria mapping

1. Refusals exit 1 before spawning, naming the refused argument and the `./` form, in a temporary repo with `a.test.ts`/`dir/b.test.ts` — proven by `run-check refuses a bun test argv whose path arguments bun would skip, before spawning`, including no `capture` line and no `check-*.log` (nothing spawned), the `--parallel dir/b.test.ts` hiding case, the multi-naming case, bare-name-form and `/bun` argv[0] cases. Red-first evidence from plan.synthesis: the same test red on the base with `Expected: 1 / Received: 0` where the received 0 is the live bug itself (`check-plan-red-refusal-1796481487039-3584531.log`), plus the violation probes recorded in plan.md.
2. Admissions spawn and return the command's own exit — proven by `run-check admits bun test argv forms whose path arguments are well-formed and returns the child exit code`: every criterion-2 argv exits as bun itself exits (0 for the green forms, 1 for `-t=some/name` zero-match), each with the `capture` line present.
3. Docs — proven by `docs/reference/checks.md states the bun test path refusal rule and its limits` and `area docs write bun test paths with ./`.

## Known limitations

- `sh -c` and wrapped forms (`timeout 60 bun test ...`) are not judged, and bun's `--cwd` does not move the existence check — the brief's own stated limits, documented in checks.md.
- A shell-unexpanded glob literal (e.g. `./dir/*.test.ts` passed as one argv token) names nothing and is refused; the seat lets the shell expand or names concrete paths. Recorded in plan.md implementation notes.
- `src/AREA.md` and other AREA files pre-existingly carry em dashes; the em-dash test does not scan them, and the leaf did not add new ones there.

## Unverified criteria

None. No credentials, grants or paid runs involved; `akrogon status` shows no `Missing:` lines.
