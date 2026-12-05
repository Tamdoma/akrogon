# Plan: bun-test-path-refusal

## Acceptance criteria (from the brief, verbatim scope)

1. Refused before spawning, exit 1, naming the refused argument: `bun test ./a.test.ts dir/b.test.ts` (naming the `./dir/b.test.ts` form), `bun test ./a.test.ts ./dir/missing.test.ts`, `bun test --parallel dir/b.test.ts` — each in a temporary repo holding `a.test.ts` and `dir/b.test.ts`, run through `runCheck`. Own-test form: each case shown failing on the base first.
2. Admitted, so run-check spawns and returns the command's own exit code: `bun test ./a.test.ts ./dir/b.test.ts`, `bun test --parallel 4 ./a.test.ts`, `bun test --timeout 5000 ./dir/`, `bun test -t=some/name ./a.test.ts`, `bun test --coverage-dir=./cov ./a.test.ts` (with `./cov` absent), `bun test` bare, and `ls dir/b.test.ts`.
3. `docs/reference/checks.md` states the rule, the `--flag=value` form for a flag's path value, and the limits (`sh -c` and wrapped forms not judged; `--cwd` does not move the existence check). `skills/AREA.md` and `tests/AREA.md` write their `bun test` commands with `./`.

## Decisions

- D1 — Placement: the scan lives in `runCheck` in `src/run-check.ts`, after the merge_checks refusal loop and before `leafTarget`, beside the existing refusal, exactly as the design names. It writes the refusal text to stderr and `return 1`s: same shape as the merge_checks refusal (no throw, no log published, no run root created).
- D2 — Token rule, pure argv scan: an argv is a bun-test argv when `argv[0]` is `bun` or ends with `/bun` and `argv[1]` is exactly `test`. For tokens at index 2+: a token starting with `-` is never judged. A judged token is one containing `/` or ending in a bun test-file name form (`.test.`, `.spec.` before the final extension, or `_test`/`_spec` before the final extension; D3). It is refused when it lacks a `./` or `/` prefix, or when nothing exists at that path resolved against run-check's `cwd` parameter (never `--cwd`'s value; existence by `existsSync` against the cwd, per token).
- D3 — Name-form regex: `/[._](test|spec)[._][^./]+$/` plus `/_test\.[^./]+$/`-style coverage is merged into one expression: `token matches /(?:\.test\.|\.spec\.|_test_|_spec_|_test\.|_spec\.)[^./]*$/` is rejected as over-broad; the locked reading is the brief's own: `.test.`, `_test_`, `.spec.`, `_spec_` "before an extension", plus the `_test.ext`/`_spec.ext` form that `src/test-files.ts` already treats as a test file (`*_test.*`). Implemented as: the token's basename matches `/(\.test\.|\.spec\.|_test_|_spec_|_test\.|_spec\.)[^./]+$/`. Affected tokens are bare file names only, since any token with `/` is already judged by the slash rule. False positives inside this class (a filter literally shaped `foo_test.ts` that names nothing) are refused with a loud message and the `./` re-expression — the design's stated answer: "a refused valid form is a loud failure the seat re-expresses with `./`".
- D4 — Refusal text: one message naming every refused token; each bare existing path gets its `./<token>` form beside it; the message carries the fixed line that a flag's path value is written `--flag=value` (never judged). No flag table anywhere: the scan never looks at argv[1..] flags beyond "starts with `-`", so optional-value flags cannot hide a positional (design correction C 3) and `--timeout 5000`'s `5000` passes because it is not path-looking.
- D5 — Admitted means spawn: no test doubles. Admission cases run the real `bun` binary (on PATH) inside real run-check, in the fixture leaf worktree seeded with `a.test.ts` and `dir/b.test.ts` where both tests pass. bun 1.4.5 probed 2026-12-05 in /tmp: both-files and no-args runs exit 0; `-t=some/name` matching nothing exits 1; `--coverage-dir=./cov` with `./cov` absent exits 0. Non-zero propagation is proven by the `-t` case (exit 1) and zero propagation by the others (exit 0), so "run-check returns the command's own exit code" is proven in both directions.
- D6 — Spawn evidence: admission proof is the `capture <name>:` line on run-check's stderr (printed only inside the spawn path in `checkedRun`, after all refusals) plus the exit code. Refusal proof is exit 1, no `capture` line, and no `check-*.log` in the leaf's `implementation/` — the same negative shape the merge_checks refusal test uses — plus the refusal text contents.
- D7 — Doc proofs are mechanical but prose-loose: the checks.md test asserts the page contains the fixed tokens `--flag=value`, `sh -c`, `--cwd` and both `./` and `/` prefix statements (the rule), never exact sentences. The AREA tests assert no `bun test tests/` survives and `bun test ./tests/` is present in each of `skills/AREA.md` and `tests/AREA.md`. Per lesson 2026-10-01 (wording coupling): these are fixed references, not explanatory prose.
- D8 — Wave shape: all surfaces are owned by one unit. Splitting docs from code buys no parallelism (one path set, one author, inline implement config: `implement: inline` in issues/config.yaml) and a doc-only second wave would depend on wave 1 anyway for wording truth. One wave, one unit → serial-solo: A implements the plan itself.
- D9 — `runCheck` in criterion 1 means the real CLI path: tests call `cli(f, ['run-check', '--', ...])` exactly as the existing merge_checks refusal tests do, which is the same `runCheck` function the criterion names, through its real entry.
- D10 — Tests commit first, alone, with the `Test-Change:` trailer the trailer rule requires for cases added to the existing `tests/run-check.test.ts`; product code and docs land in the implement pass.

## Read-first paths

- `src/run-check.ts` — `runCheck`, the merge_checks refusal loop, `checkedRun` capture/spawn path.
- `tests/run-check.test.ts` — fixture/cli/leafWorktree idioms, the merge_checks refusal tests (C1/C2) this leaf extends.
- `tests/helpers.ts` — `fixture`, `cli`, `leaf`, `leafWorktree` local helper in the test file.
- `docs/reference/checks.md` — the run-check refusal paragraphs and refusal table the rule joins.
- `skills/AREA.md`, `tests/AREA.md` — the bare `bun test tests/...` lines.
- `issues/config.yaml` — `implement: inline`, `checks.test` (already writes `./` prefixes in its xargs sed).
- `learnings/LESSONS.md` — 2026-10-01 wording coupling; 2026-11-27 stdin discard (tests pass argv, not stdin); 2026-12-05 wave-split (merged into D8).

## Needed interfaces

- No new exported interface is required. The scan is internal to `runCheck`. (A named helper inside `src/run-check.ts` is an implementation detail; tests exercise the CLI boundary only.)

## Waves

Serial-solo run: one wave, one unit. Implement mode `inline` per config regardless.

| Wave | Unit | Owned paths | Shared test resource | Depends on |
|------|------|-------------|----------------------|------------|
| 1 | U1 refusal+docs | `src/run-check.ts`, `docs/reference/checks.md`, `skills/AREA.md`, `tests/AREA.md` | none (fixture temp repos are per-test) | — |

`tests/run-check.test.ts` is committed in this plan pass before any product code (D10); it does not appear as an implement-pass owned path.

Affected agent docs: `skills/AREA.md` (two `bun test tests/` command lines gain `./`). Affected human docs: `tests/AREA.md` (one `bun test tests/` command line gains `./`), `docs/reference/checks.md` (the refusal rule paragraph and the refusal table entry). No other doc carries a bare-path `bun test` command: `docs/guide/02-set-up-a-repo.md`'s `test: bun test` is an argument-less config line, which the rule never judges; skill files under `skills/` hold no `bun test <path>` commands outside fixtures; `skills/watch-issues/scripts/consults.test.ts` and `log-tail.test.ts` hold bare-path forms inside test fixture data and transcripts that are records of other systems' text, not guidance, and run-check scans argv, not file contents.

## Verification: criterion → proof

Proof command form for every test below, run through run-check as the lifecycle rule requires, from the leaf worktree:

```sh
akrogon run-check --name plan-tests -- bun test --timeout=120000 ./tests/run-check.test.ts -t '<test name substring>'
```

(the `-t` value starts with `r`, never judged; `./tests/run-check.test.ts` exists — an admitted argv even under the new rule). Size: seconds-to-minutes each (fixture builds a git repo per test; existing file medians are seconds). Rerun trigger: any change to `src/run-check.ts` argv handling, the test file, or the doc files; free and local, so rerun on every implement/check pass. No model-facing inputs, no paid calls: the leaf is fully mechanical.

### Criterion 1 — refusals

Test (new, in `tests/run-check.test.ts`): `run-check refuses a bun test argv whose path arguments bun would skip, before spawning`

- Boundary: real CLI → `runCheck` → refusal, in the fixture's temporary repo with `a.test.ts`/`dir/b.test.ts` seeded in the leaf worktree.
- State before: mechanism absent (base) / present (leaf). After: exit 1, refusal text names the tokens, nothing spawned.
- Product failure it catches: a proof command going green while bun silently drops files (the fork's recorded bug: `missing exit=0`, `bare exit=0` on bun 1.4.5, probed again 2026-12-05).
- Cases inside the test: (a) `bun test ./a.test.ts dir/b.test.ts` → exit 1, stderr names `dir/b.test.ts` and the `./dir/b.test.ts` form, no capture line, no check log; (b) `bun test ./a.test.ts ./dir/missing.test.ts` → exit 1, names `./dir/missing.test.ts`; (c) `bun test --parallel dir/b.test.ts` → exit 1, names `dir/b.test.ts` (optional-value flag cannot hide it); (d) one command with two violations names both; (e) bare existing `a.test.ts` names `./a.test.ts`; (f) refusal text carries the `--flag=value` guidance.

### Criterion 2 — admissions

Test (new): `run-check admits bun test argv forms whose path arguments are well-formed and returns the command's own exit`

- Same boundary, same fixture. Cases: `bun test ./a.test.ts ./dir/b.test.ts` → 0; `bun test --parallel 4 ./a.test.ts` → 0; `bun test --timeout 5000 ./dir/` → 0; `bun test -t=some/name ./a.test.ts` → 1 (bun's own zero-match exit, proving non-zero propagation); `bun test --coverage-dir=./cov ./a.test.ts` with `./cov` absent → 0; `bun test` bare → 0; `ls dir/b.test.ts` → 0. Each asserts the `capture` line is present (the command really spawned).
- Catches: over-refusal — the guard breaking legitimate proof commands, which would block every seat.

### Criterion 3 — docs

Tests (new): `docs/reference/checks.md states the bun test path refusal rule and its limits` and `area docs write bun test paths with ./`

- greps/readFileSync assertions per D7. Catches: the rule shipping undocumented, or akrogon's own guidance keeping the form the leaf itself forbids.

### Condition traces (per the synthesis rule)

| Decision | Condition from criteria | Case that fails on violation | Red evidence at planning |
|----------|------------------------|------------------------------|--------------------------|
| D1/D2 | refuses *before spawning* | no `capture` line + no `check-*.log` in every refusal case | indistinguishable from mechanism-absent red at planning (nothing exists); discrimination comes from the admission test's positive capture assertions |
| D2/D4 | multi-refusal names *every* argument | case (d) | scratch-probe violation V4 below |
| D2 | never judged: tokens starting with `-` | `--coverage-dir=./cov` and `-t=some/name` admissions (would exit 1 if the `=` token were judged) | violation V2 below |
| D2 | `5000` never judged | `--timeout 5000 ./dir/` admission | traced: `5000` holds no `/` and no name form, so no correct implementation of D2 can reach it; the admission case still guards a regression |
| D2 | `--cwd` does not move existence | traced: the scan resolves only against the `cwd` parameter and never reads any `--cwd` token; no test — criterion 3 fixes this as a stated limit and a violating implementation would require deliberately parsing `--cwd`, which no part of the design admits | n/a |
| D2/C3 | optional-value flags cannot hide a positional | case (c) `--parallel dir/b.test.ts` | violation V6 below |
| D2 | prefix alone insufficient: `./missing` refused | case (b) | violation V3 below |
| D2 | existence alone insufficient: bare existing refused | case (e) | violation V1 below |
| D9 | exits 1 "the way the merge_checks refusal does" | exit code asserted 1 in every refusal case | violation V5 below (exit 0 writer) |

Scratch-probe method: the mechanism is absent on the base, so every refusal test is trivially red for planning. To discriminate the conditions above, a scratch implementation of D1–D4 is written into the worktree `src/run-check.ts` (never committed), the planned tests run red against deliberately violated variants of it, and the scratch edit is discarded before the test commit. Violations: V1 exist-only (never checks prefix) → case (e) red; V2 judges `-` tokens → `--coverage-dir` admission red; V3 prefix-only (never checks existence) → case (b) red; V4 reports only first refusal → case (d) red; V5 prints refusal but exits 0 → every refusal case red; V6 flag-table implementation that swallows the token after `--parallel` → case (c) red. Red outputs recorded below.

## Red evidence (recorded this pass, 2026-12-05)

All runs through `akrogon run-check` from the leaf worktree; logs under the leaf's `implementation/`.

Base runs (mechanism absent — the own-test red the brief requires):

- `run-check refuses a bun test argv whose path arguments bun would skip, before spawning`: RED, `check plan-red-refusal: 1 .../check-plan-red-refusal-1796481487039-3584531.log`. Key output: `Expected: 1 / Received: 0` at the first refusal case — and note the received 0 is the live bug itself: bun silently dropped `dir/b.test.ts` and exited 0.
- `run-check admits bun test argv forms whose path arguments are well-formed and returns the child exit code`: GREEN on base (`check plan-red-admission: 0 .../check-plan-red-admission-1796481492798-3585541.log`) — correct: nothing may block these today, and this run proves the admission assertions hold of the real boundary before the mechanism exists, so a post-fix red is attributable to the mechanism.
- `docs/reference/checks.md states the bun test path refusal rule and its limits`: RED, `check plan-red-docs: 1 .../check-plan-red-docs-1796481498870-3587470.log`: `Expected to contain: "--flag=value"`.
- `area docs write bun test paths with ./`: RED, `check plan-red-area: 1 .../check-plan-red-area-1796481499127-3587731.log`: `Expected to not contain: "bun test tests/"` in skills/AREA.md.

Control and violation probes (scratch implementation of D1–D4 written into the worktree `src/run-check.ts`, never committed, discarded after probing — verified `git diff` clean on that file):

- Control, correct scratch shape: refusal and admission tests both PASS (`check probe-control` log `check-probe-control-1796481539292-3595351.log`); the doc tests stay red for their own missing docs. The tests therefore discriminate implementation behavior rather than failing tautologically.
- V1 (existence checked, prefix never checked): refusal test RED — `Expected: 1 / Received: 0` on case (a), `check probe-v1: 1 .../check-probe-v1-1796481552967-3598058.log`. Covers the bare-existing condition (case (e) shares the path).
- V2 (tokens starting with `-` judged): admission test RED — `--coverage-dir=./cov` refused with `no ./ or / prefix and names nothing`, `Expected: 0`, `check probe-v2: 1 .../check-probe-v2-1796481560901-3599685.log`. Covers the never-judged-dash condition.
- V3 (prefix checked, existence never checked): refusal test RED — `Expected: 1 / Received: 0` on the `./dir/missing.test.ts` case (test line 1224), `check probe-v3: 1 .../check-probe-v3-1796481564378-3600865.log`. Covers the missing-`./` condition.
- V4 (only first violation reported): refusal test RED — `Expected to contain: "./dir/missing.test.ts"` against a refusal naming only `a.test.ts`, `check probe-v4: 1 .../check-probe-v4-1796481578372-3601880.log`. Covers the names-every-argument condition.
- V6 (flag table swallowing the token after `--parallel`/`--timeout`): refusal test RED — `Expected: 1 / Received: 0` on case (c) (test line 1234), `check probe-v6: 1 .../check-probe-v6-1796481592804-3605122.log`. Covers the optional-value-flag-hiding condition (design correction C 3).

The exit-1 condition needs no mutation probe: every refusal case asserts `.code).toBe(1)` first, and the base run above already shows a non-1 exit failing exactly there.

## Implementation notes

- The design and brief agree; no conflict to carry.
- Open limitation, real and preserved: `sh -c` and wrapped forms (`timeout 60 bun test ...`) are not judged, and bun's `--cwd` does not move the existence check — both stated in the doc per criterion 3. A glob literal (`./dir/*.test.ts`) that the shell never expanded names nothing and is refused; users re-express or let the shell expand. Documented-in-pass judgment, not in the brief's stated limits: the `./` hint is the honest answer since a shell-expanded glob never reaches argv unexpanded.
- bun itself prints its own hint for a lone bare dot-path filter ("To treat the ... filter as a path, run bun test ./...", fork finding A). The run-check refusal fires first for any judged token in a multi-file command, which is where bun goes silent.
- No credentials, no grants, no paid sessions: `akrogon status` shows empty readiness (`inputs: []`, `grants: []`), and no design line names one.
- No model-choice criterion exists in this leaf; every output is mechanical with one right answer.

- 2026-12-05 check.repair B: criterion 1 requires each case red on the base, so the existing six refusal scenarios now run as independent `test.each` cases rather than aborting together after the first assertion. The same argv, no-spawn checks and token assertions remain. Proof selection stays `-t "bun test"`; see review-B.md F1 for the base and restored-head runs.
