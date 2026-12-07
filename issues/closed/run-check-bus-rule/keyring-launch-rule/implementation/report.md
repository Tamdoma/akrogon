# Implementation report: keyring-launch-rule

## Base and head

- Base: 5bbb68c4ce30ac7a905c5cc202227db6be9acd15 (origin/main, `AKROGON_BASE`)
- Committed head: fe66ad414cef1c68fd6c3dffbab35d95d483f578
- Branch fetched at pass start and at implement end: no movement either time, no rebase performed.

## Mode

`implement: inline`; the entire pass ran serial-solo with no workers, no sub-briefs and no test written, edited or deleted by any seat. No `Test-Change:` trailer applies: the diff holds no test file.

## Changed files and reasons

- `skills/lifecycle-rules.md` (+4/−2 lines), the leaf's only owned surface:
  1. `## Grant reuse and paid sessions`, directly after "Every covered launch runs through `akrogon run-check`.": the bus cut and its reason, the unreachable keyring login, the persistent-core-outside rule, the free sign-in read gate in the launch's exact form, the one-launch inline bus form with unset-or-empty fallback, the re-run read and the operator-blocker stop, the never-on-browser-checks limit and the throwaway-core clause. Placement per plan D1.
  2. `## Unattended commands`, inside the existing env-file-path bullet: the two inline exceptions this file prescribes, the paid-test budget form and the inline bus form. Per plan D1.
  3. `## Kept command output`, own paragraph after the output-keeping paragraph: the scope sentence (processes still in scope stopped, `setsid`/`&` children included; outside-scope processes not; start what must outlive outside run-check). Per plan D1.
- `skills/implement-issue/brief-template.md`: unchanged (criterion 2), confirmed by `git status` and the diff.

## Commands run with results

- `bun install --frozen-lockfile --backend=copyfile` under the setup flock: ok, "Checked 9 installs across 10 packages (no changes)".
- `akrogon run-check --name targeted-docs -- bun test --timeout=120000 ./tests/docs-em-dash.test.ts ./tests/docs-links.test.ts ./tests/run-units.test.ts` on commit fe66ad41: exit 0, 51 pass 0 fail, wall time 44.6 s. Log: `check targeted-docs: 0 /home/ivan/Work/infra/akrogon/issues/open/run-check-bus-rule/keyring-launch-rule/implementation/check-targeted-docs-1796589934931-2080876.log`. The first formulation without `./` prefixes was refused by run-check's bun-path guard before running; reformulated, same intent.
- `akrogon verify` on the committed head fe66ad41 in the leaf worktree: green. Wall times: setup 8 s, format 14 s, typecheck 6 s, test 133 s execution plus 562 s admission wait (land runs of land-leg-deadline and empty-span-accept held the runner; per lifecycle-rules a `waiting for <repo>/<leaf> land` wait is no failure). Receipts:
  - `verify setup: 0 .../implementation/check-setup-1796589962618-2369923.log`
  - `verify format: 0 .../implementation/check-format-1796589970638-2369923.log`
  - `verify typecheck: 0 .../implementation/check-typecheck-1796589976536-2369923.log`
  - `verify test: 0 .../implementation/check-test-1796590671826-2369923.log`
  - `verify leaf fe66ad414cef1c68fd6c3dffbab35d95d483f578: green`
  Total verify wall time roughly 16 minutes, dominated by the test admission wait.
- Em-dash and retired-phrase scan of the diff-added lines (python3 regex `\u2014|&mdash;|&#8212;|&#x2014;` and `manual mode|manual route|quick fix|autopilot signposts`, case-insensitive): NONE. Free corroboration of plan D2 ahead of the kept tests, which enforce the same.

## Done-criteria proofs

1. Criterion 1 (rule text in `## Grant reuse and paid sessions`): locked proof is the reviewing seat's read against the readiness.yaml records (p5-cut-read exit 1, p5b-form-set exit 0, p5c-form-unset exit 0, p5d-form-unset-both exit 0, gh-cut-read exit 1). Implement-side evidence: the added sentences state every enumerated element — the cut and its reason, the keyring login unreachable, the persistent-core-outside rule, the exact-form sign-in read gate, the inline bus form with the unset-or-empty fallback, the re-run read, the stop, the browser/Playwright never, the throwaway-core clause — verbatim as the design's binding text. Visible in the leaf diff `git --no-pager diff "$AKROGON_BASE"...HEAD -- skills/lifecycle-rules.md` on head fe66ad41.
2. Criterion 2 (env-file-path line names exactly the two exceptions; brief-template.md unchanged): the bullet names exactly `env AKROGON_SESSIONS=<n> AKROGON_SESSION_MINUTES=<m>` and the bus form, nothing else; brief-template.md untouched in the diff. Same diff read, same head.
3. Criterion 3 (scope sentence in `## Kept command output`): the sentence stands in its own paragraph verbatim as plan criterion 3 quotes it. Same diff read, same head.
4. Criterion 4 (configured checks pass; diff holds no test file): `akrogon verify` green at fe66ad41 (receipts above); `git diff --name-only "$AKROGON_BASE"...HEAD` lists only `skills/lifecycle-rules.md` — no test file.

## Known limitations and unverified criteria

- None. All four criteria are proven per their locked proof forms; criteria 1–3 are read proofs handed to the reviewing seat as designed, criterion 4 ran green on the committed head.
- No harness was launched, no paid session spent, consistent with signpost 7a.
- No lessons applied or retired; the leaf is rule text only.
