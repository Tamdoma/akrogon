# Signposts angles (B), issues-retention

Measured 2026-12-05. Commands: `git ls-tree -r -l HEAD issues`, `git cat-file --batch-check='%(objectsize:disk)'` over `rev-list --objects --all`.

## Fact corrections that move picks

- C1. Tracked bytes under `issues/` at HEAD are 172.7 MiB in akrogon and 439.2 MiB in framework, not 12.3 MB and 64 MB. Almost all on-disk size is tracked. Ignored leftovers are the small part.
- C2. A 90-day cut removes about 0 today. akrogon's first commit is 2026-09-08. Framework closed folders date Sept to Dec (52, 228, 306, 36 by mtime). A 60-day cut in akrogon removes about 9 of 164 MiB.
- C3. Packed size by bucket. Framework: closed 414.6, other code 222.0, chart 32.1, ledgers 29.5 MiB. akrogon: chart 53.4, closed 30.2, ledgers 12.4, code 9.0 MiB. Ledgers delta-pack well, so S7 changes working-tree size far more than `.git`.
- C4. Framework closed at HEAD by type: `zst` 137 MiB (`evidence.tar.zst` from `akrogon pack` and close), `md` 105, `jsonl` 29. akrogon closed plus chart: `png` 69, `md` 42, `jsonl` 32. Text is not small.
- C5. Worktrees already exclude `issues/` (`core.sparseCheckout` true, 0 bytes of `issues/` in the 12 framework worktrees).

## Missed questions

- Q1. What may the cut leave so live readers keep working? Closed folders are inputs, not only history. `unmergedDeps` (src/turn.ts) labels a `blocked-by` dependency `missing` when its closed folder is gone, so the dependent leaf never starts. `twinConflict` (src/turn.ts) and `slugLeafFolders` (src/state.ts) reserve names against closed. `status` and `timing-report` parse every closed `state.yaml`. Options: a) keep a `state.yaml` stub per closed leaf, b) one index file of closed slugs and readers move to it, c) the cut skips any leaf an open or parked leaf names, and old names become reusable. Steers S3 and every reader leaf.
- Q2. Where do resolved records live at all? Option missing from S1 and S2: they leave the code repo (a separate records repo or orphan branch that clones do not fetch, or local-only records plus an archive outside Git). Then one rewrite is enough and the periodic cut never force-pushes. Steers S2, S5, the needs sheet.
- Q3. What dates a record, and when is a chart "resolved"? Options: close date from `state.yaml` or `log.jsonl`, last commit touching the folder, mtime (resets on checkout). Charts have no closed state and are akrogon's largest bucket. Steers the cut rule.
- Q4. Must the cut wait for extraction? `mine-issues` and `learn-issues` are the readers of old records and logs. Options: a) the cut refuses records newer than the last extraction, b) no link. Steers cut preconditions.
- Q5. Is `~/.akrogon` in scope? It holds 37G: worktrees 18G, 41 scratch dirs 19G (39 with their own `.git`). All are dated 12-04 or 12-05 and 11 of 12 worktrees map to open leaves, so they look live. Issue records in both repos total 0.8 GiB. The operator said "gigabytes".

## Options a draft question lacks

- S1. Add two sources: `evidence.tar.zst` archives (C4), and `init.ts` not writing the `issues/**/scratch/` ignore or `/issues export-ignore` into consumer repos (framework lacks the scratch rule).
- S3. c) two tiers: bulky types (`png`, `zst`, `zip`, captures) go at close, text stays for the window. S3b must name the kept files, since `md` alone is 105 MiB (C4).
- S4. d) size cap (keep newest up to N MiB). e) 30 days. See C2.
- S6. c) cut everywhere, rewrite only where it pays. 7 repos are registered. pi-extensions has `issues/` 165M and `.git` 62M. The other four have `issues/` at 5M or less. Two GitHub orgs are involved (Tamdoma, MDConsultingNY).
- S7. c) rotate into dated segment files. d) move ledgers out of the tracked tree. Facts: `readLog` and `readVerifyRuns` are whole-file and strict. Visit count, merge re-entry count and merge queue order of live leaves come from `log.jsonl` rows (src/timing.ts, src/phase.ts, src/turn.ts). src/routing.ts says log history is never rewritten. The budget rule (skills/lifecycle-rules.md) uses the longest green `check_end` over all rows. `learnings/history` cites ledger line numbers.

## Recommendations I would flip

- S2 b to c, taken with S1a or Q2. Once bulk stops entering history, repeat rewrites free little. Each one re-makes 12 worktrees and 17 branches in framework and orphans every recorded SHA (`deploy.yaml`, `releases/<sha>`, `verify-runs.jsonl` same-tree cover).
- S3 a. "Nothing survives" breaks `blocked-by` and name reservation as coded (Q1).
- S4 a. 90 days frees nothing today (C2), so it does not answer the complaint alone.

## Needs sheet rows missed

- N6. Open PRs and branches at rewrite time: operator decides merge or close first.
- N7. Branch protection or rulesets on `main`: an admin lifts and restores them.
- N8. Other clones (other machines, CI, org collaborators): operator lists them and each re-clones. A stale clone that pushes restores old history.
- N9. GitHub forks keep old objects: operator checks for forks.
- N10. Client repos under MDConsultingNY: operator confirms no duty to retain records before any delete or rewrite.
