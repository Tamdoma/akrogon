# Implementation report: status-local-lines

Base: `3e553a1acccc9e780c94f8811450583cfa2d0e44` (`origin/main` at both refreshes, branch already up to date, no refresh moved it)
Head: `1663625b374107feb487cb246bfb46ba0e9c2899`
Prior commit (planning tests, frozen): `abe1e9d7 test: scope plain status boards and run line to current repo`

## Changed files and reasons

- `src/status.ts` (`statusCommand` only): registered entries are filtered by `current === null || name === current.name` before scanning, so inside a repo only the current repo is scanned and printed, and foreign charts are never read. The board loop now iterates the selected `Scan`s themselves (name and root come from the scan, failed scans included), keeping a failed local scan's root for its waiting lookup, unreadable line and exit 1. The text run list is filtered by the same predicate before the any-wait test, so a foreign-only wait prints no run line inside. The `--json` branch keeps `current = null` and its unfiltered `lineRuns()` call.
- `docs/reference/commands.md`: status row states the inside scope (plain: board, waiting line, run-line block only that repo; `--charts`: chart table and run-line block only, no waiting line), the outside scope (plain and `--charts` cover every registered repo), and that `--json` run text covers every repo from any folder.
- `docs/guide/02-set-up-a-repo.md`: status check step states the same inside, `--charts` and outside scope.
- `docs/guide/09-lifecycle.md`: watching-progress text scopes the run line, waiting lines and `--charts` to this repo inside a repo and every repo outside. Picture alt text now reads "any waiting check run line of this repo".
- `docs/pictures/watching-progress.svg`: visible line now reads "a run line when a run here waits" and the description reads "any waiting check run line of this repo" (docs-check helper finding F1).
- `docs/reference/checks.md`: run-line sentence states the inside plain, inside `--charts` and outside plain scope.

Tests were committed at planning (`abe1e9d7`) and not edited in this pass.

## Proof by criterion

| Criterion | Proof | Command | Commit | Result |
|---|---|---|---|---|
| C1 inside/outside waiting lines and pause | kept test steps (planning red run: 2 fail on base) | `akrogon run-check --name criteria -- bun test ./tests/status.test.ts ./tests/status-json.test.ts -t "run line only while\|names charts with waiting steps\|invalid readiness\|foreign-only wait"` | uncommitted working tree on `abe1e9d7` | `check criteria: 0`, 4 pass. Log: `implementation/check-criteria-1797708959246-69138.log` |
| C2 run line plain and `--charts` | same run as C1 | same as C1, rerun green after the deliberate breaks were reverted: `akrogon run-check --name criteria-green -- bun test ...` (same args) | uncommitted working tree on `abe1e9d7` | `check criteria-green: 0`, 4 pass. Log: `implementation/check-criteria-green-1797708984033-70345.log` |
| C3 foreign unreadable chart, failed own scan | kept test steps. Foreign half red on base (planning run). Own-scan half never red by design, proven by one deliberate break: board loop skipped failed scans (`if (!scan.ok) continue;` before the header), which dropped the `waiting steps: local-waiting` line beside the unreadable line. Break reverted before committing. | `akrogon run-check --name break-failed-scan -- bun test ./tests/status.test.ts -t "invalid readiness"` | break on uncommitted working tree on `abe1e9d7` | `check break-failed-scan: 1`, 1 fail on the waiting-line assertion (expected). Log: `implementation/check-break-failed-scan-1797708964173-69803.log` |
| C4 `--json` foreign-only wait, `Listener:`, `deploy failed:`, `--reports`, `status <slug>` | `--json` foreign-only: new kept test, never red by design, proven by one deliberate break: `--json` runs filtered by `currentRepo(cwd)`, which made `env.run` null. Break reverted before committing. Other clauses: kept tests left green (full suite in verify). | `akrogon run-check --name break-json-filter -- bun test ./tests/status-json.test.ts -t "foreign-only wait"` | break on uncommitted working tree on `abe1e9d7` | `check break-json-filter: 1`, 1 fail (expected). Log: `implementation/check-break-json-filter-1797708968376-70006.log` |
| C5 docs scope and links | prose read by the reviewing seat (observation command in plan.md run here: `grep -n "waiting steps\|run line"` over the four docs, sections read whole) plus one read-only helper docs check on A's model (below). Link clause: kept `tests/docs-links.test.ts`. | `akrogon run-check --name c4-guards -- bun test ./tests/docs-links.test.ts ./tests/hc-status.test.ts ./tests/release-deploy.test.ts ./tests/pause-status.test.ts`, then `akrogon run-check --name docs-links2 -- bun test ./tests/docs-links.test.ts` after the helper fixes | uncommitted working tree on `abe1e9d7` | `check c4-guards: 0`, 41 pass (`implementation/check-c4-guards-1797708999856-71399.log`). `check docs-links2: 0`, 20 pass (`implementation/check-docs-links2-1797709053194-82292.log`) |

## Docs check (own step, before verify)

One read-only helper on A's own model (`doccheck`, `meta/muse-ember-1.1`) was given the leaf worktree, base `3e553a1a` and the scope task. It returned two findings, both fixed in this diff:

- F1: `docs/pictures/watching-progress.svg` and the alt text at `docs/guide/09-lifecycle.md:168` stated the run line without the inside-repo scope. Fixed as listed under Changed files.
- F2: `docs/reference/commands.md` had no outside-repository `--charts` entry. Added: outside a repo `--charts` covers every registered repository's chart table and run-line block.

No other false statement about the changed scope was found. `AREA.md` files carry no status-scope line to correct.

## Verify

- `akrogon verify` on head `1663625b374107feb487cb246bfb46ba0e9c2899`: green. Wall time 2m51s.
  - `verify setup: 0` (`implementation/check-setup-1797709060882-82706.log`)
  - `verify format: 0` (`implementation/check-format-1797709064350-82706.log`)
  - `verify typecheck: 0` (`implementation/check-typecheck-1797709067407-82706.log`)
  - `verify test: 0` (`implementation/check-test-1797709231895-82706.log`): full suite 1719 pass, 0 fail, plus the changed test files rerun at 310 pass, 0 fail.
- Refresh before verify: fetch and rebase onto `origin/main` reported up to date at base `3e553a1a`, head `1663625b` unchanged. No in-branch fixes during verify, no reused stages, no blocked checks.

## Known limitations and unverified criteria

None. All five criteria are proven above. Advisory checks: none configured.
