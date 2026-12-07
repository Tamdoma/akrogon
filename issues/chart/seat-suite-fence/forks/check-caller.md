# What run-check exports to the child (#193 akrogon half)

## Question

1. Name and values of the exported variable.
2. What a `--holder` run-check, a `verify --holder` and a nested run-check export.
3. Keep or remove the three-form argv refusal (src/run-check.ts:278-287).

### Carries

- Lock: not `AKROGON_SCOPE` (src/admission.ts:319-323). Signposts 3a, 5a (framework refusal stays with framework seat-full-verify S3).
- Consolidation carry: a holder run-check gets no merge value (D). Framework S3 expects a signal (seat-full-verify.md:27). t126's land-light-runs depends on this leaf (INTAKE.md Agent findings).

## Findings

- Set in `checkedRun` after `constructedEnv` (src/run-check.ts:429-432), value passed by the caller as an argument, not read from env, not in `copied` (:57-70), reserved in src/config.ts:105-125 (A,B,C,D).
- akrogon's leaf verify runs the whole suite on purpose (verify.ts:179-187), so `leaf | merge` cannot drive akrogon's own guard: three values (A, B, D; C allows a two-name split).
- "Scope" already means three things in src (B).
- `--holder` run-check has no phase and must not read as merge (C pitfall 2). `verify --holder` produces a merge receipt (docs/reference/checks.md:69), not a land (D Q-c).
- Nested: B withdrew K3b (B R4). Always the direct caller's value (C R3, D). No check in akrogon or framework nests run-check (A, framework capture.ts:36 is a fixture command). Fixture CLI calls blank `AKROGON_RUN` (tests/helpers.ts:131) (B R4).
- Argv refusal: keep (A,B,C,D). It protects every repo with `merge_checks`, so no retirement seed on framework rollout (D R4).
- No same-user fix stops a forged value. The export stops wrapped spellings in repos whose entry reads it (B Q3, D).

## Charting proofs

- Existing merge_checks argv refusal. Command: `bun test --timeout=120000 ./tests/run-check.test.ts -t 'refuses a merge_checks entry'`. Identity: operator user, no secrets. Version: akrogon main 8cb99f5f, bun 1.4.5. Date: 2026-12-07. Result: 1 pass, 0 fail, 22 expect() calls. Cleanup: the test's own fixture. Limits: proves the refusal on main before the change, not on the leaf head.
- Code points re-read on main 8cb99f5f (2026-12-07): `copied`, `constructedEnv`, `checkedRun`, `runCheck`, `bunTestRefusal` src/run-check.ts; the reserved `constructed` set in the repo schema `superRefine` src/config.ts. Unchanged in substance.

## Taken

A's pick (semi-autopilot, 2026-12-06), signposts 3a and 5a:

1. `AKROGON_CHECK_CALLER`, one of `run-check`, `verify-leaf`, `verify-merge`. `checkedRun` takes it as an argument and always writes it into the child env, overwriting any inherited value. Reserved against repo `env` and `pass_env` like `AKROGON_BASE`.
2. Every `run-check` (leaf, worker, `--leaf`, `--holder`, nested) exports `run-check`. `akrogon verify` exports `verify-leaf` or `verify-merge` from the pass's verify scope, so `verify --holder` exports `verify-merge`. Documented as "who started the check", never as "a land".
3. Keep the argv refusal unchanged. No retirement seed.

Reason: three values are the smallest set that lets framework refuse core outside `verify-merge` and akrogon refuse a whole suite under `run-check` while its leaf verify still runs. "Caller" avoids a fourth meaning of "scope". Always writing the direct caller's value needs no admission change and cannot inherit a stale merge value.

Rejected: `leaf | merge` (turns every akrogon leaf verify red under the guard). Two names (more for consumers to combine, no gain). Nested keeps the outer value (needs RunRecord changes for a case nothing uses; B withdrew). Removing the argv refusal (leaves other `merge_checks` repos open).

Standing dissent: none on the shape. C and D proposed `AKROGON_CHECK_SCOPE`.

Binding avoidance mechanisms for L1: done-criteria (a) a checked command sees `AKROGON_CHECK_CALLER=run-check` from a leaf run-check, a `--holder` run-check and a nested run-check under `verify-merge`, even when the caller's env sets another value; (b) it sees `verify-leaf` and `verify-merge` under the two verify scopes; (c) a repo config naming it in `env` or `pass_env` is refused; (d) the existing literal-form refusal still refuses before any log. Door steps: one message each to t4vv (framework S3: name, values, that `verify-merge` includes `verify --holder`, forgery and glob gaps) and t126 (land-light-runs: the leaf it depends on, the gaps).

Correction 2026-12-06 by A after the final-shape check (slots/final-check-D.md F5): the t126 message also says that its L-arm recipe (a private-home `run-check --holder` wrapping full framework verify, land-light-runs/forks/load-test.md:12) exports `run-check`, so it runs unchanged only until framework's S3 consumer ships, and cannot stay a charting step after that.
