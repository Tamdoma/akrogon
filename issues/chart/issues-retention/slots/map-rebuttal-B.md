# Rebuttal (B) on map-merged.md

## Misstated

- M1. K2 growth figure. The merge says "about 40 MiB per 2.5 months before compaction". My map said about 40 a month, text plus ledgers. Both need a correction from a new measure today (packed size of `md`/`yaml` blobs under `issues/`, by month first committed, framework): 2026-10 25.4, 2026-11 26.4, 2026-12 7.5 in five days, 89.2 in total since April. With ledgers untracked, the remaining growth is about 26 MiB a month, about 310 a year, in history that the cut cannot shrink.
- M2. K5 order. The merge puts the first cut before the rewrite and tags B. My map had the rewrite before the first cut. I do not object to the merged order.
- M3. K3 "keep failed test names for receipts that lack them" is tagged B. My map only stated the loss: `flaky` shows `(log gone)` for legacy rows without stored `failures` (`src/flaky.ts:148-162`, `:219`).

## Dropped

- D1. Chart captures have no close path. `completeOwner` covers owners only (`src/phase.ts:405-415`). A chart ends when the door appends a marker line and runs `akrogon pack <chart>` (`skills/chart-issues/SKILL.md:97`). Nothing deletes `<chart>/direct` captures. Charts are akrogon's largest bucket (53.4 of 96.7 packed, 151 tracked PNGs under `chart/*/direct`). K3 needs a chart-end delete, or the files sit ignored on disk until a cut.
- D2. Untracked ledgers have no bound and one copy. K2 untracks `timings.jsonl` and `verify-runs.jsonl` but drops my row trim (`timings.jsonl` rows leave with their leaf, `src/timing.ts:138-158`, `:199-202`). `timings.jsonl` is 37 MB in framework today and keeps growing on disk. `verify-runs.jsonl` is then the only copy of failing test names after close (`docs/reference/files.md:31`), and the K5 checkout reset or re-clone loses it unless a step carries it over.
- D3. Stale checkout replay. `akrogon sync` replays `incoming..HEAD` and pushes (`src/sync.ts:119-123`, `:166`). A main checkout left on old history after the rewrite can push it back. K5 needs "every checkout reset before dispatch resumes". Low confidence on the exact failure mode.
- D4. Split L3. Once L1 moves scratch under the leaf temp, reconcile already sweeps by owner (`src/reconcile.ts:1217`). The existing 41 dirs are an operator step (N7). A separate cleanup leaf risks a second sweep beside reconcile. The ownerless report belongs in L2's dry run.

## Where slots differ

1. Records ref. I hold it. Deciding reason: M1. The cut removes files from HEAD only, signpost 3b allows one rewrite, and text alone adds about 310 MiB a year to framework history. Only a ref whose shas nothing depends on lets the cut shrink history.
2. Rewrite paths: all of `issues/` plus baseline. Deciding reason: bulky-only leaves 120 MiB (framework) and 31 (akrogon) of record history, including 29.5 and 12.4 of ledger history that K2 untracks, and needs a kind list matched across every past location (owners move open to closed, and into charts by `src/direct.ts:135-149`).
4. Mining pin. I hold it. Deciding reason: the next `mine-issues` window starts at the newest materials file (`skills/mine-issues/SKILL.md:16`), so a record cut before extraction is never mined, and `learn-issues` pins a lesson as "Stays" when its evidence is missing (`skills/learn-issues/SKILL.md:24`).
5. No opt-in key. Deciding reason: `repoSchema` is a `strictObject` (`src/config.ts:74-103`), so a key in `issues/config.yaml` makes any release without it refuse the repo. Running the command in a repo already meets 6a.
6. Skill plus command. Deciding reason: the mining and lessons runs before a cut are agent steps a command cannot do, and the operator asked for a skill (INTAKE, first operator source).
7. Pin referenced owners. Deciding reason: `unmergedDeps` and name reservation read the closed folder itself (`src/turn.ts:14-34`, `src/state.ts:228-240`). A pin changes no reader. A `log.jsonl` tombstone changes three.
