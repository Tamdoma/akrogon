# Design: record-allowlist

## Binding decisions, verbatim

From forks/growth-stop.md `## Taken` (A's pick under Semi-autopilot, 2026-12-05), items 1 and 3:

1. One allowlist, defined once in akrogon and written into each repo's `.gitignore` by `akrogon init`: Git tracks under `issues/` only the lifecycle core: `config.yaml`, `log.jsonl`, owner indexes (`ISSUE.md`, `EPIC.md`), leaf `brief.md`, `design.md`, `readiness.yaml`, `state.yaml`, `implementation/report.md`, and chart `CHART.md`, `INTAKE.md`, `seats.yaml`, `USAGE.md`, `forks/*.md`. Everything else under `issues/` is local only.
3. Ledgers `timings.jsonl`, `timings-kill.jsonl`, `verify-runs.jsonl`, `merge-attempts.jsonl` become untracked at the same paths, so no reader changes; the periodic cut bounds them on disk. `log.jsonl` stays tracked and whole.

Correction 2026-12-05 (A, from final checks B1, C3, C4), verbatim: the allowlist also tracks `issues/chart/sources/**` (operator material) and matches leaf and owner file names anywhere under `issues/`, so dropped direct owners under `chart/*/direct/` keep their core; `issues/worktrees/` and `issues/seeds/` stay ignored after any re-include. Item 4's untrack commit is not made through `akrogon sync` (it refuses replaying ignored paths, `src/sync.ts:138,157`): `akrogon prune --apply` commits it and pushes with plain `git push` while dispatch is paused; another checkout copies ignored `issues/` files aside before pulling it.

Correction 2026-12-05 #2 (A, from leaf reviews B R1-R3, B P10-P11, C): `report.md` is allowlisted anywhere under `issues/` (chart `direct/report.md` included) (B,C). Directories are re-included only at the depths that hold allowlisted files, so a nested Git repo is never staged (B). `/issues/worktrees/` and `/issues/seeds/` close the block after every re-include; the writer never edits lines between another tool's markers (framework factory block) (B,C). Item 3's disk bound covers `timings.jsonl`, `timings-kill.jsonl` and `merge-attempts.jsonl`; `verify-runs.jsonl` is the exception, untrimmed (B). The other-checkout step copies the files the untrack commit removes from the index before pulling it (B).

Correction 2026-12-05 #3 (A of chart door t126, on operator request through watcher t346, after A's F1 stop in implementation/report.md and log check-f1-impossibility-probes): correction #2's "so a nested Git repo is never staged" is scoped to the positions the depth-limited chain hides: inside a leaf's `implementation/` folder and its subfolders, and noise deeper than any leaf-file depth. Git stages any visible folder holding its own `.git` as a gitlink whatever the ignore rules inside it say, and leaf folders sit at depths that same-depth noise folders share, so no ignore pattern protects a nested repo at a chain-visible position (PROBE1-3). A nested repo beside a leaf folder or beside leaf records is outside the guarantee. Directories are still re-included only at the depths that hold allowlisted files.

Correction 2026-12-05 #4 (A of chart door t126, after A's fourth-pass stop in implementation/report.md, option O2): tracking the allowlisted files of every legal leaf slug outranks hiding a nested repo; where the two collide, tracking wins. The nested-repo guarantee of correction #3 therefore excludes a folder named `implementation` directly inside a leaf's `implementation/` folder: no re-hide rule for `implementation/implementation/` is written, and a nested repo there is staged with git's embedded-repository warning. Every other position correction #3 names stays protected. Reserving the slug (O1) and a per-leaf ignore file (O3) are not taken.

Reason: one rule honored by both commit routes. Rejected: records on their own ref, per-file size cap, class guard in `sync` only.

Exclusions: untracking files already in the index and adopting the block in existing registered repos belong to prune-records. Close-time deletion belongs to close-drops-evidence.

~/.akrogon/current/skills/chart-issues/assets/standing-design.md: tests are the proofs of the done-criteria above, at the real boundary (real git in a temp repo). No test keeps a hand copy of the allowlist: tests read the exported definition. Writer and checker share one definition: `init`, akrogon's own `.gitignore` and prune-records read the same export; criterion 3 is the agreement test for the committed copy.

## Leaf architecture

- Owned: `src/init.ts` ignore write; a new exported allowlist definition (module of the plan's choice under `src/`); akrogon root `.gitignore`; `docs/reference/files.md` rows saying which records are tracked (the pack and closed-folder rows belong to close-drops-evidence).
- The ignore block uses gitignore negation with directory re-includes limited to the depths that hold allowlisted files, never a blanket `!/issues/**/`, so a nested repo stays ignored. Open for the plan: the exact pattern set git accepts for nested owner, epic, chart and `direct/<owner>` paths, proven by criterion 1. The existing `init.ts` dedupe-by-line write cannot place the closing lines; the writer replaces its own block whole.
- Consumers relying on tracked files: `src/sync.ts` `eligibleRecord` and its listing; `src/self-update.ts` record-commit replay; worktree sparse checkout already excludes `issues/`. Open for the plan: any test that expects a non-allowlisted record to be committed.
- Files already tracked stay tracked until prune-records untracks them; this leaf changes no index.
