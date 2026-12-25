# Implementation report: setup-failure-drop

Base: `0b6a3e0fda73f25b0dc74ed1d410e165a8ec418d` (`AKROGON_BASE` from `akrogon config`).
Committed head: `6a2a3b575e1631b45a853a43747cfe040c697f93`.

Branch commits on the leaf:

- `e541358a` test: harden drops D only on a setup-step failure (planning, before this pass)
- `c9c22163` fix: drop harden seat D only on a worktree setup failure
- `6a2a3b57` docs: drop D only on a setup-step failure stated in harden pages

## Changed files and reasons

- `src/next.ts` (`c9c22163`): the setup-step `try` in `ensureWorktree` now throws `WorktreeSetupError` with the original message when the leaf is in `harden`, and the original error in every other phase. The `allocate` catch in `dispatchLeaf` drops D only for that class. Any other `allocate` error calls the new shared `releaseStart()` helper (removes `harden.started` when in `harden` with no recorded D) and rethrows. The busy path uses the same helper in place of its own copy. This is the design's chosen shape (Q1 O1, Q2 O1).
- `docs/reference/state-and-phases.md`, `docs/guide/12-when-work-stops.md` (`6a2a3b57`): corrected after the docs check below. The design leaves harden docs pages to leaf `harden-pages`, but that leaf is already `merged` on the base, so no open leaf owns those pages. Corrections: the drop-reason row now reads "Worktree setup step failed" (was "Worktree setup / `allocate` threw"), the `started` clearing cases now include a non-setup `allocate` error with no recorded D, and "on any fault" is now "on any fault of D itself".

## Refreshes

Fetched `origin` and rebased onto `origin/main` with `--no-rerere-autoupdate` before coding and again after the last commit. Both times: "Current branch setup-failure-drop is up to date." No refresh moved the branch, base is unchanged at `0b6a3e0f`.

## Commands and proof results

Setup for dependency-using proofs ran first: `flock "$(git rev-parse --git-path akrogon-install.lock)" sh -c 'bun install --frozen-lockfile --backend=copyfile'` (checked 9 installs, no changes).

Criteria proofs (kept cases for criteria 1–3, recorded run for criteria 4–5), run on commit `c9c22163` which is the code head (the later docs commit changes no exercised file):

```text
akrogon run-check --name criteria-after -- bun test --timeout=120000 ./tests/harden-setup-drop.test.ts /home/ivan/Work/infra/akrogon/issues/open/harden-setup-drop/setup-failure-drop/recorded-harden.test.ts
check criteria-after: 0 implementation/check-criteria-after-1798133290310-2240190.log
8 pass, 0 fail, 67 expect() calls
```

- Criterion 1: pass. Failed seat read while D works: nonzero exit, error printed, D terminal, commit and untracked file preserved, leaf stays in `harden` with no drop, next pass exits 0, D gets one prompt total.
- Criterion 2: pass. Refused `.env` write (registered checkout no longer ignores `.env`): same preservation, and the next pass after the ignore is restored exits 0.
- Criterion 3 (already in `harden`): pass. Failed read on the starting pass takes `harden.started` back, error printed, nonzero exit, later pass starts D once.
- Criterion 3 (entering `harden` in the same command): pass. Exit code stays 0 (follow-up dispatch), `passing` error in stderr, start note taken back, later pass starts D once.
- Criterion 4 (recorded run, starting pass and later idle pass): pass. One drop with `seat D worktree setup failed: <message>`, HEAD back at entry, `setup-junk` gone, leaf in `merge`.
- Criterion 5 (recorded run): pass. Outside `harden`, `next` reports the setup failure per leaf with nonzero exit and no drop, and `seat` prints the one uncaught error with no drop reason and no per-leaf record.

No deliberate-break run was needed for the new kept test file: the planning red run (`implementation/check-criteria-red-1798133246230-2120800.log`, recorded in plan.md) already showed the kept criterion 1–3 cases red on the base for the real missing behavior while the recorded criterion 4–5 cases stayed green on the same head.

Full verify on committed head `6a2a3b57`, wall time 3m16s:

```text
akrogon verify
verify setup: 0 implementation/check-setup-1798133372913-2506070.log
verify format: 0 implementation/check-format-1798133382707-2506070.log
verify typecheck: 0 implementation/check-typecheck-1798133390869-2506070.log
verify test: 0 implementation/check-test-1798133567559-2506070.log
verify leaf 6a2a3b575e1631b45a853a43747cfe040c697f93: green
```

## Docs check

One read-only helper on A's own model (`hc run --bg --name setup-failure-docs`) searched tracked docs, skills and pictures against the base-to-head diff. It returned three findings, each corrected above: F1 the "allocate threw" drop-reason row in `docs/reference/state-and-phases.md`, F2 the missing `started`-clearing case in the same file (two places), F3 the unqualified "any fault" sentence in `docs/guide/12-when-work-stops.md`. No other false or missing statement was found.

## Known limitations and unverified criteria

None unverified: all five criteria have green proof on the final code head. The design's stated limit stands and is not covered by any criterion: a `state.yaml` write that fails and then works at once, in a repo whose setup leaves files Git does not ignore, keeps the start note and the next pass drops D leaving those files (plan G5).
