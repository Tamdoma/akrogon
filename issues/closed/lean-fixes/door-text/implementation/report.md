# Implementation report: door-text

Base `29d8ed949d363deadeb54bd5583edf64b57cdc7d`, committed head `d01e7e207aa019e854b665db61fa58f76e1f76e6` (one commit; f24aba52 amended to add the `tests/AREA.md` Test-Change trailer, same tree `1e01660e`, `akrogon verify` reused receipt 4212fbf8). Refresh: `git fetch origin` and `git rebase origin/main` left the branch unchanged (main is still the base).

## Changed files

- `skills/chart-issues/SKILL.md`: removed the same-chart consultant sentence, the signposts-round handover sentence, the handover exception in the mode-change paragraph, the signposts trigger and the fresh-A Taken/Needs read in `## Handover`. `## Handover` and its handover.md read line are back to their 8a4a2ebd text (G1).
- `skills/chart-issues/assets/handover.md`: read line restored; signposts-boundary paragraph (with 926521fa's start-prompt suffix) removed; the signposts superseded sentences 295ee5de added removed (G1). Kept: dd28a0f0's start prompt form and 295ee5de's four helper-input-check sentences (G2).
- `skills/chart-issues/assets/autopilot.md`: signposts trigger and superseded consume clause removed.
- `skills/chart-issues/assets/shapes.md`: `continue <mode value> (handover <time> superseded)` entry shape and the signposts clause in the Mode record paragraph removed.
- `docs/guide/05-signposts.md`: reset paragraph removed; worked example back to "moves straight into the territory map". The short-account paragraph stays (G3).
- `docs/guide/08-hand-off.md`: "same handover also runs once per session" sentence removed.
- `tests/AREA.md`: clean-start clause removed.
- `tests/e2e/clean-start.e2e.ts`: deleted (G4), commit trailer `Test-Change: tests/e2e/clean-start.e2e.ts deleted: ...`.
- `skills/chart-issues/assets/handoff.md:21`: presence check runs from the akrogon root two levels above `<skill-folder>`, the real path of the chart-issues skill folder per questions.md's exchange paragraph. The command and "printing names only, never values" are unchanged (G5).

## Hunks of `git diff 8a4a2ebd 3fc72b6b`

Every hunk is reversed. `git --no-pager diff 8a4a2ebd HEAD -- <the 7 text files> tests/e2e/clean-start.e2e.ts` on f24aba52 shows only handover.md's start prompt (dd28a0f0) and the helper input-check sentences (295ee5de), both kept under G2 because the chart switch still uses door-reset.ts. Repo grep for `clean-start`, `same-chart`, `signposts boundary`, `signposts handover`, `fresh conversation on the same`, `handover <time> superseded` (excluding `issues/` and `learnings/`) returns nothing. `learnings/history/` names clean-start only as historical cases. Those were left unchanged.

## Proofs

| Criterion | Command | Commit | Result |
|---|---|---|---|
| 1 | `git --no-pager diff 8a4a2ebd HEAD -- <7 text files>` plus the grep above | f24aba52 | only G2 text differs |
| 1 | `akrogon verify` (format, typecheck, test), wall 166 s | f24aba52 | green. Test: `1703 pass, 0 fail, Ran 1703 tests across 114 files` (`check-test-1797176595201-42720.log`) |
| 2 | `realpath $(realpath ~/.claude/skills/chart-issues)/../..` | f24aba52 install | `/home/ivan/.akrogon/releases/29d8ed94...`. `src/config.ts:263` exports `readGlobal` and `src/readiness.ts:87,103` export `readReadiness` and `gaps` |
| 2 | `cd ~/.claude/skills/chart-issues/../.. && pwd && ls src` | same | `/home/ivan/.claude`, `ls: cannot access 'src'`, so the logical path fails as the charting proof (readiness.yaml `proofs[0]`) recorded |

Verify logs: `check-setup-1797176430148-42720.log`, `check-format-1797176433386-42720.log`, `check-typecheck-1797176436438-42720.log`, `check-test-1797176595201-42720.log` in this folder.

## Known limitations

- Both criteria rest on the reviewing seat's reading of rule text. No live door run (design Proof order: the bench rerun measures it).
- No test, case or step added. No check removed.
