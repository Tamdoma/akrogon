# Leaf review C: seat-shell-tests

## 1. Name-based predicate (2b, 3c): no disagreement.

Checked every consumer. tests/run-check.test.ts:304-308 uses `<home>/tool-entry` names, green under the rule. No fixture or test in the repo puts a legit bash inside a folder named `tool-entry` (grep over tests/ and src/: only akrogon-owned usage). `spawnHelper` (src/tool-cgroup.ts:228-272) does not filter PATH, so the wider predicate cannot regress it. `realBash`'s own-entry-dir filter (src/tool-cgroup.ts:102) only widens, never narrows. One accepted casualty: a user project with a real `tool-entry` folder on PATH loses its bash inside realBash and checked runs. That is the price the brief states ("Akrogon owns that name", brief.md:5) and the fallback `/usr/bin/bash` (src/tool-cgroup.ts:115) bounds it.

## 2. Implementer review: one disagreement.

### R1: the realBash instruction contradicts the literal interface, and criterion 2 hangs on it.

design.md Leaf architecture says "realBash uses it on each candidate's real path". The candidates are `resolve(dir, 'bash')` paths (src/tool-cgroup.ts:104), so a candidate's real path ends in `bash`, never `tool-entry`; the literal interface (design.md:44) matches basenames or real-path basenames equal to `tool-entry`. Read literally, the predicate never fires inside realBash and the symlink half of criterion 2 (brief.md:17) stays red on head. Read as intended — apply the predicate per PATH `dir`, as the current loop already does at src/tool-cgroup.ts:102 — the symlink case is caught because `realpathSync` resolves the symlink dir to the real `tool-entry` folder. The design must say which: filtering per directory entry reusing the existing loop shape, or testing the candidate file's parent directory. Either works; as written the implementer guesses, and a faithful literal read fails the done-criterion.

## Otherwise

- Criterion 1's nested `bun test` child is provable red on base (the strip does not exist) and its isolation holds: the child's own preload cuts a fresh suite root and session namespace, so no cross-contamination.
- tests/isolation.test.ts and tests/AREA.md both exist as named.
- The open question (design.md:57) is genuinely plan-level; either answer proves the criterion.
