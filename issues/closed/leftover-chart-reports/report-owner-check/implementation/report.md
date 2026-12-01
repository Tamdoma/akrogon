# Implementation report: report-owner-check

Base 54387e430cb8d2ad8d660e460509451348a9eec1, committed head ef9ea0f639b07c19356f0285c33987fd634bac63. Direct leaf, no plan.md; implemented serial-solo by A (the chart door). Refresh: fetched origin, branch already on origin/main, no move.

## Changed files
- `src/status.ts`: `reportsCommand`, `reportHolders`, `provenanceSources`, `ownerText`. Reads open/parked/closed leaf inventories, chart end markers (`lastStage`) and INTAKE.md `## Provenance` `- GitHub:` lines across every registered repo; prints each seed of the scoped repos (current repo inside one, all outside) with leaf > chart > none. Unreadable or foreign leaves print as JSON `unreadable` lines and exit 1, since an owner could hide there.
- `src/pull.ts`: `seedFiles` (shared seed/Source parser), `removeSeed` after a close or an already-closed read; `closeCommand` posts `--by` whole and prints `closed <id> with <text>`. Land keeps `delivered by <slug>` (closeSources unchanged).
- `src/akrogon.ts`, `src/usage.ts`: `--reports` flag, alone only.
- `docs/reference/commands.md`, `tests/command-reference.test.ts`: status contract and close row.
- `skills/chart-issues/SKILL.md`, `assets/shapes.md`, `assets/autopilot.md`: import skip by the printout, judgment closes at handoff in every mode, `## Left open` after every end marker, `- closed:` line, pass-end line; deletions per brief What. Legacy-path rules kept.

## Proofs (all on ef9ea0f6)
- Criterion 1: `bun test tests/status.test.ts -t "reports prints"` 1 pass. Deliberate break (chart beats leaf in `ownerText`): 0 pass 1 fail. Restored.
- Criterion 2: `bun test tests/close.test.ts` 4 pass (whole-text comment and stdout, seed removed and neighbour #40 kept, already-closed removes seed, retry with no seed folder). Land text: `tests/direct-land.test.ts` unchanged and green in verify. Deliberate break (no-op `removeSeed`): 2 pass 2 fail. Restored.
- Criterion 3: diff of the three skill files; for the reviewer.
- Criterion 4: `akrogon verify` green, wall 126 s: setup 0, format 0, typecheck 0, test 0 (logs in this folder, `check-*-1796126*.log`).

## Test changes
Trailers in ef9ea0f6: `tests/close.test.ts` (expectations follow brief criterion 2), `tests/status.test.ts` (added case), `tests/command-reference.test.ts` (contract gains `--reports`).

## Limits
- Seeds reflect the last `akrogon pull`; the printout is as fresh as the mirror.
- Change reaches doors only at the next akrogon release.

## check.fix round 1 (review-B 2026-12-01, verdict fix)

Prior reviewed base 54387e43, head ef9ea0f6. Refresh: origin/main still 54387e43, no move.

- F1: `src/akrogon.ts` parsed `--by` with `.trim()`. Now `z.string().regex(/\S/)`: whitespace-only still refused, text passes whole. Case `close keeps a padded multiline --by text whole`.
- F2: `pullRepo` and `closeSource` now run under one `withLock` on `<git common dir>/akrogon-seeds.lock`. Case `a close overlapping a pull leaves no seed for the closed report` (pull's listing delayed 1.5 s, close started after the pull's gh call).
- F3: `plan.md` written with the proof commands. Kept runs:
  - red before the fix, 7c818440 with old code: `check-red-f1-f2-1796126857013-2151843.log` (4 pass, 2 fail: the two new cases).
  - green after the fix, 04ea7eda: `check-green-close-1796126876811-2154507.log` (close, pull, direct-land, phase: 92 pass 0 fail).
  - break 1 (`ownerText` charts before leaves) on 04ea7eda: `check-break-owner-precedence-1796126886430-2176077.log` (0 pass 1 fail).
  - break 2 (`removeSeed` no-op) on 04ea7eda: `check-break-seed-removal-1796126888223-2176279.log` (3 pass 3 fail).
  - restored on 04ea7eda: `check-restored-criteria-1796126890907-2177156.log` (43 pass 0 fail).
- Commits: 7c818440 (test, Test-Change trailer), 04ea7eda (fix).
- verify on 04ea7eda: green, wall 130 s (setup, format, typecheck, test all 0; check-*-17961269*.log, check-test-1796127033503-2185673.log).
