# Merged map, issues-retention

Sources: map-A.md, map-B.md, map-C.md, map-D.md (blind). Tags name the slots that hold a line. The map returns also serve as each slot's blind notes for the forks below; each fork gets A's pick after one disagreement-only rebuttal per peer on this file.

## K1 · How 2a stops framework history reaching client repos

- Not `.gitignore` (A,B,C,D): the release tree already drops `issues` (FW `release-build.ts` `RELEASE_DROPS`); the leak is ancestry (`commit-tree ... -p prev -p refSha`, `release-build.ts:113-114`) plus the client fetching every framework branch (`run-factory-update.ts:924`, refspec `+refs/heads/*`).
- Option a (A,B,C,D): new release commits take only the previous release as parent (main SHA stays in the message); the existing chain is rebuilt from its own release trees with release-only parents, keeping first-parent shipped-file comparisons (`run-factory-update.ts:660-674`) (B,C,D); the client fetch, first fetch and unshallow are narrowed to `release` and the updater rewrites an existing wildcard refspec and prunes other `tamdomasource/*` refs (C,D); `RELEASE_GENESIS` and `.claude/installed-release` markers migrate through an old-to-new SHA map without treating client edits as factory originals (B,C,D); parent-count fixtures change (`release-strip.fixtures.ts:185-186`, `history-read-parity.fixtures.ts:64`, `fixture-harness-proof.test.ts:107-116`) (B,C). Proof: a fresh client, an old marked client with local edits and a markerless client each update twice without fetching main (D).
- Rejected: narrow fetch only, `release` alone reaches 636 of website's 713M (B); orphan snapshot or tarball, breaks provenance and `CANONICAL_FETCH_URL` (B,C,D).
- Order: updater that understands the new chain ships on the old chain first; old chain kept under another ref until clients cut over (B).
- Website's own `main` holds framework history to 2026-09-22, about 125 MiB, pushed (B); client-owned history needs a separate owner decision (D).

## K2 · How growth stops for good

- Allowlist (B,D): `issues/` ignores everything except named record files and the kept ledgers; both commit routes honor it (`akrogon sync` lists with `--exclude-standard`, `src/sync.ts:177-190`; hand "add issues" commits use plain `git add`) (B). Already-tracked non-allowlisted files need one `git rm --cached` on main (B).
- Class and size guard in `sync` `eligibleRecord` (C): misses hand commits (B).
- Evidence moved out of `issues/` to the state home (A): rejected by B, C, D as a new store needing its own sweep; A withdraws.
- Records on their own ref checked out at `issues/` (B, O2, "needs the operator's yes"): code history never holds records; changes `sync.ts`, `self-update.ts:87-112`, `init.ts:69-77`.
- Remaining growth with the allowlist is core text only (B: framework text about 40 MiB per 2.5 months before compaction; most is per-round review and plan text, A: `review-B.md` 29.9 MiB over 1280 files, `plan.md` 19.7, `design.md` 13.5, `report.md` 11.3).
- Ledgers: `timings.jsonl`, `timings-kill.jsonl`, `verify-runs.jsonl`, `merge-attempts.jsonl` become untracked at the same path so readers do not change (A,C; D "local rolling detail"); `log.jsonl` stays tracked and whole, its readers are strict (`src/log.ts:27-32`, `src/routing.ts:23`) (B).

## K3 · Bulky evidence at close

- Delete every non-allowlisted file in the owner at close; `completeOwner` already deletes `*.log` (`src/phase.ts:405-415`) (B,C,D). Retire `akrogon pack`, the `evidence.tar.zst` reader in `src/evidence.ts` and the status "Unpacked" prompt (`src/status.ts:433-455`) (B,C,D).
- Before deleting, keep failed test names for receipts that lack them so `flaky` keeps comparisons (`src/flaky.ts:148-162`, `:219`) (B,D). `mine-issues` then reads report and verdicts, not raw logs (B,C,D). Screenshots are gone after close, so `report.md` carries what they showed (B).

## K4 · What decides keep vs drop (operator 4a note, 5b, 7a)

- Lifecycle state first, close time second (A,B,C,D). Never cut open, parked, held, pending-broadcast or still-referenced records (B,C,D); `issues/chart/sources/` and charts with open or parked leaves stay (C).
- Close time is the `to: merged` row in `log.jsonl` (`src/log.ts:12,51`) or the chart's end marker, never mtime or last commit (A,B,C).
- Look-back about 60 days for the core (5b) (A,B,C,D).
- Close-time compaction to a core (C, A): per-round chatter goes at close (falls out of K2 if chatter is never allowlisted).
- Slug and blocked-by after a cut: pin referenced closed owners (B,C,D) and/or let `log.jsonl` merged rows act as the tombstone for `unmergedDeps` and name reservation (C). A reused slug inherits old ledger rows otherwise (A,B).
- Size cap valve, oldest first above a per-repo cap (C). Mining pin: refuse records newer than the last `/mine-issues` extraction (B,C), and run `learn-issues` before a cut (B).
- Opt-in: no config key, running the command in a repo is the opt-in, `repoSchema` is strict (`src/config.ts:74-103`) (B); opt-in key in `repoSchema` (C).
- Command and skill: `akrogon` command with dry-run default plus a thin operator skill (B,C); command only (A).

## K5 · The one rewrite (3b)

- Last, after growth stop, release fix, client cutover and the first cut (A,B,C,D).
- Paths: drop all of `issues/` from history, then one baseline commit of kept records; one path rule, no rename misses (B). Drop bulky and purged paths only (C,D).
- Refs: explicit disposition for every advertised and local ref (main, rebuilt release, other branches, notes, `refs/audit`, `refs/codex`, stash, framework's second root) (A,B,C,D).
- Rehearse in a disposable mirror; prove restore from bundle into an empty clone; measure a fresh full clone, not the checkout (C,D). Disable `release-branch.yml` during (C). Redeploy akrogon right after (B,C). GitHub `refs/pull/*` keep old objects on the server until GitHub GC (A,B,C).

## K6 · `~/.akrogon` cleanup (7a)

- Ownership and liveness by the existing reconciler checks, never age or name (`src/reconcile.ts`) (A,B,C,D). Protected: releases, current, config, deploy, materials, reconcile, locks, held/paused/stopped (C,D).
- New scratch goes under the leaf temp that reconcile already sweeps (`src/config.ts:402-421`) (B,C,D); agent briefs create `~/.akrogon/scratch-*` today (B, `F/issues/open/lean-tests/test-cuts/emdash-test-audit/implementation/brief-1.md:50`).
- Existing 41 scratch dirs without provable owner: report-only, then one operator-approved delete (N7) (B,D).

## Split (A,B,C,D, merged)

- akrogon L1 growth stop: allowlist, close-time delete, retire pack, scratch under leaf temp, docs.
- akrogon L2 periodic cut command (+ skill per K4), blocked by L1.
- akrogon L3 home cleanup, independent.
- framework L4 release-only history and narrow fetch, independent.
- Main and operator steps: framework `.gitignore` adoption and `git rm --cached` after L1 deploys; mining and lessons runs; the rewrite per repo; client cutover; scratch delete.

## Where slots differ

1. Records ref (B) vs allowlist on main (A,C,D).
2. Rewrite paths: all of `issues/` plus baseline (B) vs bulky only (C,D).
3. Size cap valve (C) vs none (A, operator's "no arbitrary deterministic limits").
4. Mining pin (B,C) vs none.
5. Opt-in key (C) vs none (B).
6. Skill (B,C) vs command only (A).
7. Referenced closed owners: pinned (B,C,D) vs `log.jsonl` tombstone (C).
