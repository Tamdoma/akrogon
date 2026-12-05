# Final-shape check (B)

Breaks only. `A/` = akrogon, `SK/` = framework `.claude/skills/admin-factory-update/scripts`.

- B1. growth-stop 4 breaks `akrogon sync`. The `git rm --cached` commit makes its paths ignored files on disk. While that commit is unpushed, sync lists every ignored file (`A/src/sync.ts:102`), collects the paths of `incoming..HEAD` (`:119-122`), and refuses any ignored path among them (`:138`, `:157` "Cannot sync over ignored operator paths"). `self-update` uses the same integrate. Second effect: any other full checkout that pulls that commit has the files deleted from disk, ledgers included. Fix: the Pending step pushes the untrack commit with plain `git push` while dispatch is paused, and other checkouts copy ignored `issues/` files aside before pulling.

- B2. evidence-at-close breaks `completeOwner`. The widened delete replaces `A/src/phase.ts:412`, after `.closing` is written (`:411`) and while `.lock` is held (`:406`). Both are local-only non-text files. Deleting `.closing` makes `rmSync` at `:415` throw after the folder has moved. Fix: the delete skips `.lock` and `.closing`, the same two names `eligibleRecord` skips (`A/src/sync.ts:11-12`).

- B3. cut-rule 1 and 3 leave a later `blocked-by` dead. Rule 1 pins only owners named at cut time. A leaf written after the cut that names a cut slug gets `missing` (`A/src/turn.ts:28`, `:33`) and never starts, and the wake set reads closed folder names only (`A/src/next.ts:1192`, `:1201`). Rule 3 extends name reservation to `log.jsonl` but not these two readers. Fix: both treat a slug with a `to: merged` row as merged.

- B4. one-rewrite contradicts growth-stop 2 and signpost 7a. It copies only untracked ledgers into the fresh checkout. Local-only text (plan, reviews, sub-briefs, slots) is the two-month look-back and exists on disk only. A fresh checkout loses it, including a parked leaf's `plan.md`, which `status` points seats at (`A/src/status.ts:726`). Fix: reset the main checkout in place (`git reset --hard` keeps ignored files), or copy every ignored file under `issues/`.

- B5. evidence-at-close contradicts signpost 6a. Retiring the `evidence.tar.zst` reader (`A/src/evidence.ts:55`, `:76`) ships to every registered repo in one release. Repos that have not opted in still hold tracked archives (pi-extensions has 33 closed owners), and `akrogon log` then throws `nomatch` for them. The same applies to the close delete if "local-only" is decided by akrogon's list. Fix: "local-only" means ignored by that repo's Git, and the reader retires after the last opted-out repo has no archive.

- B6. cut-rule 4 can lose ledger rows. `appendTiming` appends with no lock (`A/src/timing.ts:126`). A prune that rewrites `timings.jsonl` while a leaf runs drops rows appended between its read and its rename. `verify-runs.jsonl` already has a locked rewrite (`A/src/verify.ts:890-968`). Fix: `--apply` refuses unless dispatch is paused, and uses the verify lock for `verify-runs.jsonl`.

- B7. release-history, narrow. A current client is safe: the release's own updater takes over before the genesis walk (`SK/run-factory-update.ts:950`, `:796-803`). A client whose updater predates that handover does not ("older generations never do", `:802`) and meets the rebuilt chain with the old `RELEASE_GENESIS` (`:19`, refusal at `:672`). Ten consumers have the remote but no marker, so their updater generation is unknown. Fix: N6 records each client's updater generation, and the proof set adds one pre-handover client.

Checked, no break: `flaky` treats a commit missing after the rewrite as not on main (`A/src/flaky.ts:190`). No framework code outside `issues/` reads `issues/history`, `issues/continuity` or `token-ledger.yaml` (grep).
