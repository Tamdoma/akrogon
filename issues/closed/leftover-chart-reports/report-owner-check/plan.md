# Plan: report-owner-check

Direct leaf, one serial unit implemented by A (the chart door). Read first: brief.md, design.md, `src/status.ts` (`chartFolders`, `lastStage`, `section`, `since`), `src/pull.ts` (`pullRepo`, `closeSource`, `closeCommand`), `src/state.ts` (`repoInventory`, `withLock`, `sourcePattern`).

## Unit 1: report owners, close text, seed removal, skill text

Owned surfaces as design.md `## Leaf architecture`, plus the seed lock (review F2): `pullRepo` and `closeSource` share `<git common dir>/akrogon-seeds.lock`, so a pull's open listing never lands after a close removed its seed.

## Proof commands

| Criterion | Command | Deliberate break |
|---|---|---|
| 1 owners | `akrogon run-check --name <n> --leaf <leaf> -- bun test tests/status.test.ts -t "reports prints"` | `ownerText` returns charts before leaves |
| 2 close text, seed removal, overlap | `akrogon run-check --name <n> --leaf <leaf> -- bun test tests/close.test.ts` | `removeSeed` made a no-op; base `--by` trim; no seed lock |
| 2 land text | `tests/direct-land.test.ts` (unchanged, `delivered by fix-alpha`) | n/a, unchanged path |
| 3 skill text | diff of `skills/chart-issues/SKILL.md`, `assets/shapes.md`, `assets/autopilot.md` | reviewer reads |
| 4 checks | `akrogon verify` | n/a |

## Implementation notes

2026-12-01: added after review F2. The lock lives in the git common dir like `worktreeLock`, never in `issues/`, so it never shows as an untracked file in the registered checkout.
