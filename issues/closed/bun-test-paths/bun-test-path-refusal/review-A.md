# Review A: bun-test-path-refusal

Initial review, blind. Base `080fa0ff7e2979015a8e9c8fc05d33c120f0a839`, reviewed head `3a9964a8ac66a0fa04faef15114763a2cd33ad2e` (empty trailer-only commit on `e083d586`; the verified tree is identical).

## Verification evidence

- `implementation/report.md` records the planned proof commands exactly as plan.md names them: `akrogon run-check --name impl-proof-final -- bun test --timeout=120000 ./tests/run-check.test.ts -t "bun test"` green on the committed tree (`check impl-proof-final: 0 .../check-impl-proof-final-1796482069808-145186.log`), the whole-file regression green (42 pass, `check-impl-run-check-file-1796481718566-3622555.log`), and `verify leaf e083d586c31842779a3f44bb89eeb28ec90fe46f: green` with format/typecheck/test legs at 0. The plan.synthesis red-first evidence and the violation probes are recorded in plan.md with their logs.
- Receipt reuse note: the verify ran on tree `e083d586`; head `3a9964a8` is a `--allow-empty` trailer commit, so the tree and the receipt coverage are unchanged.
- Own live probes this pass (ad-hoc, through the worktree entry since the installed release binary predates the leaf): `bun src/akrogon.ts run-check -- bun test ./tests/run-check.test.ts tests/helpers.ts` refused with `tests/helpers.ts: write it as ./tests/helpers.ts`; `bun test ./tests/run-check.test.ts ./tests/missing.test.ts` refused with `./tests/missing.test.ts: nothing exists there`. Text shape matches the tests' assertions. Note: a first probe through the PATH `akrogon` binary exercised the pre-leaf release, not this code — evidence above is from the worktree entry.
- Report's recorded in-pass repair (em-dash removal) matches the diff: no em dash remains in `docs/reference/checks.md` or `src/run-check.ts`; `tests/docs-em-dash.test.ts` green inside the verify receipt.

## AREA.md review

Diff touches `src/AREA.md`, `skills/AREA.md`, `tests/AREA.md`. Path-existence listing from the repository root for the paths the changed lines name: `tests/install.test.ts` and `tests/phase.test.ts` both exist (the `./` rewrites point at real files). The src/AREA.md run-check sentence now names the bun-test refusal accurately against the implementation (`/`-holding or name-form non-flag token, missing `./`/`/` prefix or nonexistent, exit 1 before spawn, `--flag=value` guidance). One divergence, informational: the implementation also treats `_test.ext`/`_spec.ext` basenames as name forms while checks.md lists the brief's four forms verbatim; both admit `_test_`/`_spec_` per the brief, so this is wider, not contradictory. AREA line counts stay at/below 40 (`src/AREA.md` 40, `skills/AREA.md` 36, `tests/AREA.md` 49 — already above before the leaf; the leaf's edit neither adds a line nor is required to reduce pre-existing overflow).

## Behavior docs

`docs/reference/checks.md` carries the rule paragraph and the refusal-table row; the claims check out against the implementation line by line (path-looking definition, both refusal conditions, `--flag=value` never judged, space-separated values read as positionals, `5000`/`-t` never judged, `sh -c`/wrapped forms not judged, `--cwd` not moving existence). `docs/reference/commands.md` — see Nit N2.

## Adversarial trace of the scan

Traced: argv[0] forms (`bun`, `/usr/bin/bun`, `sh -c` judged correctly as not-a-bun-argv), tokens starting with `-` never judged (covers `=` forms), optional-value flags cannot hide positionals since no flag table exists, existence resolved against the same `cwd` the spawn uses, `--cwd` correctly ignored per the stated limit, broken symlinks read as nonexistent which matches what bun would do with them. The `-t` space form (`-t some/name`) is refused when the pattern names nothing — the documented position of the design ("passed in `=` form"); the admission test covers the `=` form. The scan runs before `leafTarget`, matching the merge_checks refusal's before-anything shape. No mock anywhere: tests exercise the real CLI, real bun 1.4.5, real fixture repos.

## Findings

N1 — The doc test's existence assertion is vacuous. `expect(page).toMatch(/bun test[^\n]*existent|exist/)` in `tests/run-check.test.ts` binds the alternation loosely, so it reduces to `exist` anywhere in the file; probed: the base `docs/reference/checks.md` (no rule at all) already matches it. Reproduction: delete "must exist" from the rule paragraph and the test stays green. Deferred as a Nit because the rest of the criterion-3 doc assertions (`--flag=value`, `--cwd`, the `./` line) do bind, a full removal of the paragraph fails them, and coverage gaps are Nits by the review rule; promotion evidence: if the doc is later edited to drop only the existence condition with the flags intact, this test would not catch it.

N2 — `docs/reference/commands.md`'s run-check row enumerates its two other refusals but not the new bun-test one. Not a Fix: the row makes no completeness claim, checks.md (the authoritative page the row links toward) carries the rule, and no test contracts refusal enumeration in commands.md. Reproduction: a reader of only the command table misses one refusal cause and meets it as a surprise exit 1. Promotion evidence: a user report hitting exactly that surprise.

N3 — The exit-propagation half of the admission proof rides on bun 1.4.5's zero-match exit being 1 (`-t=some/name`). If a bun upgrade changes that exit, the test turns red for a behavior outside akrogon's control, while the propagation property itself is bun-version-independent. Deferred: green today, the suite pins no bun version anywhere else either, and a red there correctly flags *something* changed that a human should look at. Promotion evidence: a bun release notes entry changing the zero-match exit.

No Fix found. Nothing mocked; done-criteria each have tests that catch their failure; the report's proofs ran on the tested tree after the last change to every helper they use; report gap none.

## Verdict

nits
