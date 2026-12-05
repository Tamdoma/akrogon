# Growth stop: what Git keeps

## Question

How does `issues/` Git growth stop for good (1a), and what happens to the ledgers?

### Carries

Signposts 1a, 3b, 4a note, 7a. Map K2; rebuttals.

## Findings

See slots/map-merged.md K2 and rebuttals. B (rebuttal M1): framework `md`/`yaml` history grows about 26 MiB a month (2026-10 25.4, 2026-11 26.4); `review-B.md` alone is 29.9 MiB at HEAD over 1280 files, `plan.md` 19.7 (A). Hand "add issues" commits use plain `git add` (B). `repoSchema` strict (`src/config.ts:74-103`) (B).

## Taken

A's pick (Semi-autopilot), 2026-12-05:

1. One allowlist, defined once in akrogon and written into each repo's `.gitignore` by `akrogon init`: Git tracks under `issues/` only the lifecycle core: `config.yaml`, `log.jsonl`, owner indexes (`ISSUE.md`, `EPIC.md`), leaf `brief.md`, `design.md`, `readiness.yaml`, `state.yaml`, `implementation/report.md`, and chart `CHART.md`, `INTAKE.md`, `seats.yaml`, `USAGE.md`, `forks/*.md`. Everything else under `issues/` is local only.
2. Local-only text (plan, reviews, sub-briefs, slot exchanges) stays on disk as agent look-back until the periodic cut; local-only bulk goes at close (fork evidence-at-close).
3. Ledgers `timings.jsonl`, `timings-kill.jsonl`, `verify-runs.jsonl`, `merge-attempts.jsonl` become untracked at the same paths, so no reader changes; the periodic cut bounds them on disk. `log.jsonl` stays tracked and whole.
4. Already-tracked files outside the allowlist leave the index once per repo on main (`git rm --cached`), a Pending step.

Reason: one rule honored by both commit routes; per-round revisions, the largest text cost, never enter history; agents still read them locally for the look-back window. Estimate (A, labelled): core-only history growth is a small fraction of B's 26 MiB a month, since reviews and plans are the bulk of it.

Rejected: records on their own ref (B): signpost 3b chose one rewrite, and shrinking a records ref needs a force-push every cut, which is 3c; it also re-architects `sync`, `self-update`, `init`. Per-file size cap (C): a number with no named source (standing design model-choice line; operator's "no arbitrary deterministic limits"). Class guard in `sync` only (C): misses hand commits. Dissent: B holds the records ref (text history still grows and cannot be cut); C holds the size cap.

Correction 2026-12-05 (A, from final checks B1, C3, C4): the allowlist also tracks `issues/chart/sources/**` (operator material) and matches leaf and owner file names anywhere under `issues/`, so dropped direct owners under `chart/*/direct/` keep their core; `issues/worktrees/` and `issues/seeds/` stay ignored after any re-include. Item 4's untrack commit is not made through `akrogon sync` (it refuses replaying ignored paths, `src/sync.ts:138,157`): `akrogon prune --apply` commits it and pushes with plain `git push` while dispatch is paused; another checkout copies ignored `issues/` files aside before pulling it.

Correction 2026-12-05 #2 (A, from leaf reviews B R1-R3, B P10-P11, C): `report.md` is allowlisted anywhere under `issues/` (chart `direct/report.md` included) (B,C). Directories are re-included only at the depths that hold allowlisted files, so a nested Git repo is never staged (B). `/issues/worktrees/` and `/issues/seeds/` close the block after every re-include; the writer never edits lines between another tool's markers (framework factory block) (B,C). Item 3's disk bound covers `timings.jsonl`, `timings-kill.jsonl` and `merge-attempts.jsonl`; `verify-runs.jsonl` is the exception, untrimmed (B). The other-checkout step copies the files the untrack commit removes from the index before pulling it (B).
