# Map (B), issues-retention

Paths: `A/` = akrogon, `F/` = framework, `SK/` = `F/.claude/skills/admin-factory-update/scripts`. Line cites come from two Haiku reads. I spot-checked sync.ts, phase.ts, pack.ts, config.ts, turn.ts, state.ts, release-build.ts and run-factory-update.ts. Sizes are packed MiB from `cat-file --batch-check='%(objectsize:disk)'` over `rev-list --objects --all`, 2026-12-05.

## 1. Open forks

**K1. How 2a is done.** `.gitignore` cannot do it. The release tree already drops `issues/` (`SK/release-build.ts:16`, `:102-109`). The leak is ancestry: each release commit takes main as second parent (`SK/release-build.ts:113-114`), and the consumer fetches every framework branch (`SK/run-factory-update.ts:924`, no refspec). Ignore rules and `export-ignore` do not change what a fetch transfers.
- O1 (pick): release commits get no main parent, the consumer fetches `release` only, and the release chain is rebuilt without main parents. No shipped code reads the main parent (the walk is `--first-parent`, `SK/run-factory-update.ts:660`, `:674`) and the main sha stays in the subject. Chain size drops from 739 to about 144. Breaks: every release sha changes, so `.claude/installed-release` markers (`:16`, read by sha at `:953`) and `RELEASE_GENESIS` (`:19`, `:672`) need a cut-over step. Three tests pin the parent (`SK/../test/release-strip.fixtures.ts:186`, `fixture-harness-proof.test.ts:107-116`, `framework-history/history-read-parity.fixtures.ts:64-65`).
- O2: ship an archive with a shipped-files manifest, no Git chain. Removes the chain for good, but replaces the provenance walk (`:573-577`) and the unshallow path (`:632-641`). Larger change.
- O3: narrow the fetch only. Fails, since `release` alone reaches 636 of the website's 713M.

**K2. How growth is stopped for good.** Bulky kinds are 385 of framework's 518 `issues/` history and 66 of akrogon's 97. Text and ledgers are the rest: framework text 90 plus ledgers 30 in about 2.5 months.
- O1: allowlist only. `issues/` ignores everything except named record files (`A/docs/reference/files.md:46-61`) and the top ledgers. Both commit routes honor it: `akrogon sync` lists with `--exclude-standard` (`A/src/sync.ts:177-190`) and the operator's hand "add issues" commits (140 of the last 400 touching `issues/`) use plain `git add`. Leaves text history growing about 40 a month in framework, so a second rewrite comes due within a year.
- O2 (pick, needs the operator's yes because it is wider than signpost 3 assumed): O1, plus records live on their own ref checked out at `issues/`. Code history never holds records again, and the cut can re-root the records ref without changing a code sha, worktree, release or consumer. Changes `sync.ts`, `self-update.ts:87-112`, `init.ts:69-77`. Makes `/issues export-ignore`, `RELEASE_DROPS "issues"` and `phase.ts:584-592` unnecessary later.
- O3: denylist by extension. New bulky kinds slip through.

**K3. Bulky evidence at close.**
- O1 (pick): close deletes every ignored file in the owner. Close already deletes all `*.log` and packs nothing (`A/src/phase.ts:405-415`), so this widens one rule. Loses: `akrogon log` on closed runs throws `nomatch` (`A/src/evidence.ts:67-79`). `flaky` shows `(log gone)` only for legacy rows without stored `failures` (`A/src/flaky.ts:148-162`, `:219`). `mine-issues` names the source unreadable and continues (`A/skills/mine-issues/SKILL.md:36`). `status` loses nothing, and its "Unpacked" line (`A/src/status.ts:433-455`) and `akrogon pack` for closed owners become dead. Screenshots are gone after close, so `report.md` must carry what they showed.
- O2: keep ignored evidence in place until the cut. Keeps look-back on one machine and keeps the leftover files the operator complained about.
- O3: move to `~/.akrogon/evidence/`. `evidence.ts:42,49` only looks under `issues/`, so readers change, and a new store needs its own sweep.

**K4. Keep or drop a closed record.**
- O1 (pick): drop when nothing needs it and the look-back floor has passed. Needs: no open or parked leaf names it in `blocked-by` (else `missing`, never starts, `A/src/turn.ts:26-34`), `mine-issues` has extracted past its close (marker is the newest materials file, `A/skills/mine-issues/SKILL.md:16`), and `learn-issues` has run (missing evidence pins a lesson as "Stays", `A/skills/learn-issues/SKILL.md:24`). Floor: 60 days since the `to: merged` row (`A/src/log.ts:12,51`, the only close time) or the chart's `Closed`/`Handed off` line (`A/skills/chart-issues/SKILL.md:97`). `Held` charts stay.
- O2: size budget, oldest first. Self-adjusting, but busy repos fall under two months.
- O3: age only. The operator rejected it.
- Sub-fork: ledger rows. Pick: `timings.jsonl` rows go with their leaf (reader skips bad lines and re-reads a shorter file, `A/src/timing.ts:138-158`, `:199-202`). `log.jsonl` stays whole (strict readers, `A/src/log.ts:27-32`, `A/src/routing.ts:23`). Otherwise a reused slug inherits old visit counts (`A/src/timing.ts:240-246`).
- Sub-fork: opt-in. Pick: no config key. Running the cut in a repo is the opt-in. `repoSchema` is strict (`A/src/config.ts:74-103`), so a new key breaks older releases.

**K5. Rewrite scope and order.**
- Paths. O1 (pick): drop all of `issues/` from history, then one baseline commit of kept records. One path rule, no rename misses (owners move open to closed, and `direct-drop` moves them into charts, `A/src/direct.ts:135-149`). Framework 740 to about 222, akrogon 106 to about 9. O2: drop bulky kinds only. Keeps record history, leaves about 120 and 31, and needs kind lists.
- Refs. Rewrite `main` and the rebuilt `release`. Delete every other branch and local leftover (`refs/tmp-*`, `refs/audit`, `refs/codex`, stash, framework's second root `8e7c181ca2`), or old objects stay reachable. Framework has 13 heads and 12 worktrees.
- Order: growth stop deployed, then K1 adopted by consumers over the old chain, then extraction, then the rewrite, then the first cut.

**K6. `~/.akrogon`.** 37G: `worktrees/framework` 18G (11 of 12 map to open leaves), 41 `scratch-*` dirs 19G (all dated 12-04/05, `git init` copies).
- O1 (pick): safe means ownerless by the existing reconcile test: owner leaf finished, no process inside, no pane cwd inside, not locked (`A/src/reconcile.ts:625-633`, `:949-968`, `:872-875`). `scratch-*` is outside every sweep because agent briefs create it (`F/issues/open/lean-tests/test-cuts/emdash-test-audit/implementation/brief-1.md:50`). Skill text moves scratch into the leaf temp, which reconcile already sweeps on owner death (`A/src/config.ts:402-421`, `A/src/reconcile.ts:1217`). The 41 existing dirs get one operator-approved delete (N7).
- O2: age rule. Kills long leaves.
- Never delete `~/.akrogon/materials` (the `mine-issues` marker).

## 2. Practitioner questions

- P1. Is the rewrite run in a fresh clone with a bundle kept? filter-repo refuses otherwise and prunes reflogs at once. Primary: git-filter-repo manual. Precedent: `framework-pre-history-trim-20260420-092217.bundle` beside the repo.
- P2. Does the server need to shrink, or only clones? GitHub marks `refs/pull/*` read-only, and Support purges only sensitive data. A fetch sends reachable objects only, so success is fresh-clone size. Primary: GitHub docs. Practitioner: Atlassian threads on host size staying high until server GC.
- P3. Who holds a clone that can push old history back? Primary: GitHub docs. Practitioner: Red Hat sysadmin.
- P4. What reads the release provenance parent? Practitioner: git-build-commit uses the same two-parent shape and warns it drags source history. Acquia resets branch history with an orphan branch.
- P5. What stops regrowth? Framework was trimmed 2026-04-20 (root `1b47c6a21b`) and regrew to 1.1G. Model knowledge. The search "git repository bloat append-only log regrew after cleanup filter-repo" returned only generic guardrail advice (DZone).
- P6. Which shas live outside Git? Markers in about 8 consumers, `RELEASE_GENESIS`, `~/.akrogon/deploy.yaml`. Model knowledge plus code.

## 3. Pitfalls and the step that removes each

- Regrowth as after April: growth stop lands and is measured before the rewrite.
- Files tracked before the allowlist keep committing when modified: one `git rm --cached` pass in the baseline.
- A stale main checkout replays old history: `sync` replays `incoming..HEAD` and pushes (`A/src/sync.ts:119-123`, `:166`, low confidence on the exact failure). Every checkout is reset before dispatch resumes.
- Consumers get the new chain before the updater that understands it: ship the K1 updater on the old chain first, and keep the old chain under another ref until N6 is done.
- The website's own `main` holds framework history to 2026-09-22 (125 MiB, pushed). None of this removes it. Accept or chart separately.
- akrogon's deployed sha vanishes (`~/.akrogon/current`, `A/src/release.ts:150-170`): deploy right after the rewrite.
- Lessons cite record paths and ledger lines as plain text (`A/learnings/history/2026-11-15-background-wait-fails-leaf.md:11-12`): `learn-issues` before each cut.

## 4. Split

- akrogon L1, growth stop: allowlist in `init.ts:69-77` and this repo, close deletes ignored files, retire `pack` and "Unpacked", skill text for evidence and scratch (`A/skills/AREA.md:25`, `check-issue/SKILL.md:20`, `implement-issue/SKILL.md:25`), `files.md`.
- akrogon L2, `akrogon cut` with dry-run default plus a thin operator skill: K4 rule, `timings.jsonl` trim, ownerless `~/.akrogon` report. Depends on L1.
- akrogon L3, records ref (only if K2 O2 is taken). Depends on L1. L2's cut then re-roots.
- framework L4, K1: release-build, updater refspec, marker cut-over, tests. No akrogon dependency.
- framework L5: adopt the L1 allowlist. Depends on L1 deployed.
- On main or by the operator: N1 to N8, extraction runs, the rewrite per repo at the quiet moment, consumer cut-over and prune, delete of the 41 scratch dirs.

Sources: [git-filter-repo manual](https://man.archlinux.org/man/git-filter-repo.1.en), [GitHub: removing sensitive data](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository), [Atlassian thread](https://community.atlassian.com/forums/Bitbucket-questions/Repository-size-not-reduced-after-git-filter-repo-history/qaq-p/3239572), [Red Hat](https://www.redhat.com/en/blog/clean-git-repository), [git-build-commit](https://pypi.org/project/git-build-commit/), [Acquia](https://docs.acquia.com/blog/reducing-acquia-git-repository-size), [DZone](https://dzone.com/articles/shrink-git-repo-optimize-pack-files).
