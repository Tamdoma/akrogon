# Map (A), issues-retention

Written blind before reading B, C, D maps. Evidence read 2026-12-05.

## Facts added by A

- framework release commits take main as second parent: `.claude/skills/admin-factory-update/scripts/release-build.ts` `buildReleaseCommit` (`commit-tree ... -p prev -p refSha`). The release tree already drops `issues` (`RELEASE_DROPS`), only the ancestry carries it.
- Client repo `tamdoma/website`: HEAD does not contain framework main or release (`git merge-base --is-ancestor` both false); the bloat is remote-tracking refs. Fetch refspec is `+refs/heads/*:refs/remotes/tamdomasource/*` (all 9 framework branches incl. main), pack 699 MiB. `run-factory-update.ts` fetches the whole remote (`gitTry(["fetch", REMOTE_NAME])`) and unshallows for release history.
- Tracked `issues/` by kind at HEAD: akrogon png 68.6, md 42.1, jsonl 40.5, tar.zst 14.1 MiB; framework md 177.4, tar.zst 138.4, jsonl 74.9, json 15.7, csv 9.0, zip 6.5 MiB. Framework md is mostly per-round review and plan text: `review-B.md` 29.9 MiB over 1280 files, `plan.md` 19.7, `design.md` 13.5, `report.md` 11.3.
- `.gitignore` ignores `*.log` only under `issues/open`, `issues/parked` and chart `direct/`, not `issues/closed`; evidence leaves only through `akrogon pack` into tracked `evidence.tar.zst`.
- run-check captures land in `<leaf>/implementation/` (`src/run-check.ts` `leafTarget`).
- `~/.akrogon`: 41 `scratch-*` dirs, 40 dated 2026-12-05, 1 dated 2026-12-04; 12 framework worktrees at up to 1.8G each, named after open lean-tests leaves plus `-u<n>` unit copies and one `verify-<uuid>`. Nothing in akrogon `src/` or `skills/` names `scratch-`; framework `.claude/hooks` has scratch-repo lifetime tests, so framework hooks or workers make them. These look live today, not stale.

## Forks

F1 · How does 2a work (operator asked: ".gitignore or something else")? Not `.gitignore`: it only stops untracked files and the release tree already drops `issues/`. Two code changes: a) release commits keep only the previous release as parent (message still names the main SHA), and b) the client update fetches only `release` (narrow refspec), then a one-time client step deletes other `tamdomasource/*` refs and runs gc. The old release chain still reaches main until the 3b rewrite rebuilds `release` as a linear chain. Pick a+b. Breaks later: anything in run-factory-update that needs main ancestry (RELEASE_GENESIS, merge-base) must be checked; Open for the plan if found.

F2 · Where does bulky evidence live? a) outside `issues/` entirely: run-check captures and worker artefacts go to a per-leaf folder under the state home (`~/.akrogon/evidence/<repo>/<leaf>/`), deleted when the owner closes; `issues/` holds records only. b) stays in `implementation/` but gitignored by kind. c) keep `akrogon pack`, stop committing its output. Pick a: removes the class, no extension list to keep current. Cost: `flaky`, `evidence.ts`, `status` pack prompt and `mine-issues` must read the new place or lose old logs; `akrogon pack` retires. Workers that write screenshots by hand still need a guard: one ignore rule for `issues/**/implementation/**` except `report.md`.

F3 · What decides keep vs drop for a record (operator 4a note: no arbitrary fixed date; 7a: about two months of look-back)? a) kind first, then age: bulk never tracked (F2); per-round chatter (review rounds, slot briefs and returns, plan drafts) dropped at close keeping one final report per leaf and the chart's CHART.md + forks; final records dropped after 60 days from the owner's close date in `log.jsonl` unless open or parked work still points at them (blocked-by, sources, chart intake). b) age only. c) size budget per repo. Pick a: the date applies only to the small final records, the anchor is the logged close date (never mtime or last commit), and references override it. Breaks later: name reuse after a cut leaf is gone, so its `log.jsonl` rows go with it.

F4 · How is the cut run? a) `akrogon prune [--repo <name>]` operator-run, opt-in through `retention: true` in `issues/config.yaml`, prints what it deletes, commits on main through the existing record-commit path. b) a skill wrapping git commands. Pick a: deterministic file work is a command, a skill adds nothing.

F5 · Ledgers (`timings.jsonl` 37M framework, `log.jsonl`, `verify-runs.jsonl`, `merge-attempts.jsonl`, `timings-kill.jsonl`). a) machine telemetry (`timings*`, `merge-attempts`, `verify-runs`) moves to the state home, untracked; `log.jsonl` stays tracked and the cut drops rows of cut leaves. b) all tracked, cut to window. Pick a, Open: lifecycle-rules budget sizing and `wakeRows` read `issues/timings.jsonl` in the main checkout; path change must reach every reader.

F6 · The one rewrite (3b): scope and order. After F1, F2, F3 land and one cut runs: `git filter-repo` removing every path the cut rules would remove, over all refs (main, release rebuilt linear, other branches, notes, audit refs), at an operator quiet moment, from a backup bundle. Pick: one rewrite per repo, framework first (bigger win), operator runs it with a door-written runbook; not a leaf (it is not code and touches `issues/`).

F7 · `~/.akrogon` leftovers (7a). a) the same prune command removes scratch dirs and worktrees whose owning leaf is closed or gone, never by age. b) by age. Pick a. Open: who creates `scratch-*` (framework hooks) must label them with their leaf so ownership is readable.

## Practitioner questions

- GitHub's own docs on removing sensitive data: force-push does not clear objects referenced by PR refs; GitHub support GC is needed for the remote size. (better-than-training: docs.github.com "Removing sensitive data from a repository", model knowledge, not re-read today.)
- git-filter-repo README: rewrite all refs, expire reflogs, gc; every clone must re-clone. (model knowledge.)

## Pitfalls

- A stale clone pushes old history back: re-clone list (N6) and branch protection restore (N2).
- Cutting a closed leaf that an open leaf is blocked on stalls it forever: references override age (F3).
- Reused slug inherits old ledger rows: rows cut with the leaf (F3).
- Deleting a live scratch dir under a running worker: ownership by leaf state, never age (F7).

## Split

- akrogon: L1 evidence-home (F2), L2 record-cut command (F3, F4, F5 rows), L3 state-home cleanup (F7). L2 and L3 independent; L1 independent.
- framework: L4 release-parent + narrow fetch (F1).
- Operator/door steps: client cutover per repo (N6), rewrite runbook per repo after L1-L4 land (N1-N5).
