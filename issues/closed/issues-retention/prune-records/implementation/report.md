# Implementation report: prune-records

## check.fix repair: 2026-12-05

Review-B handed F1, F2 and F3 as Fixes with proof exceptions. The review reproduction is `implementation/check-review-prune-safety-1796502285634-1683375.log` (`featurePublished: true`, `heldChartDeleted: true`, `oldLeafDeleted: true`).

Refresh: the pass opened with `origin/main` moved to `4c5b2c5bd1b2dc525ced6298431aa3a68a91f86e`; the branch was rebased onto it (no conflicts; the incoming chart-issues commit touched other sections of the shared files), so `AKROGON_BASE` is now `4c5b2c5b`. The reviewed head was `3fa4b338` (pre-rebase); the rebased reviewed head is `aad58da1`.

Red before repair: one `akrogon run-check --name prune-fix-red -- bun test ./tests/prune.test.ts -t "refuses a checkout on another branch|Held marker after|multi-leaf standalone"` run, all three new tests red on the defective head — `check prune-fix-red: 1 implementation/check-prune-fix-red-1796502780450-2214642.log` — committed in `03fdb488` (tests first, the worktree order for this leaf). An earlier same-name run (`check-prune-fix-red-1796502777063`) matched zero tests because the `-t` pattern named no test title; it is a command error, not evidence.

Repairs in `fb7aa77a`:

- F1: `refusal()` checks `git rev-parse --abbrev-ref HEAD` against the default branch before every other gate, so adoption's commit-and-push of HEAD can never publish another branch; the integrate seam's own branch guard stays in place. Reproducing output: the fixture's feature commit reached remote main before the late refusal.
- F2: `chartEnd` matches all three marker kinds and returns null when the authoritative last marker is `Held`, so a re-held chart and its captures survive at any age.
- F3: `ownerCuts` skips any child that is itself a leaf folder (state.ts's `leafFolders` answering), so a standalone multi-leaf issue is never split; only an epic's child issues evaluate independently, which the new test's mixed-epic control proves unchanged.

Green after repair: `akrogon run-check --name prune-fix-green` same command — 3 pass, 0 fail, `check prune-fix-green: 0 implementation/check-prune-fix-green-1796502866571-2271481.log`; the whole file in `prune-fix-full` — 9 pass, 0 fail, `check prune-fix-full: 0 implementation/check-prune-fix-full-1796502879774-2278084.log`.

The first repair-verify ran red on one unrelated-looking guard: `tests/run-permit.test.ts`'s forbidden-words scan matched `cheap` in the F1 repair comment in src/prune.ts — caused by this leaf's diff (the comment), not a base red; the comment was reworded inside the same repair commit and the guard test passed in isolation before re-verify.

`akrogon verify` on the repair head `fb7aa77aa60a765779b3d16f5791ff4e2454263f`: green — `verify test: 0 implementation/check-test-1796503515185-2648690.log` (full suite plus `--rerun-each=5` on every changed test file), setup, format and typecheck green beside it.

No Nits, no operator actions, no new paid sessions. No docs/index lines needed updates: the repairs are internal to prune's planning, and no doc text claims the old behavior.

## implement pass, 2026-12-05 (the original leaf implementation)

Base: `6461ba434c3a235a15bb9c6b2ad556d328c77012` (`AKROGON_BASE`)
Committed head: `3fa4b33858990b4482f57fb6044e900d3650e2ed` (tree `de2450cf`, byte-identical to `d331e7fb` — the reword-only rebase for the Test-Change citation lines changed no file bytes, trees compared; the criterion run-check below ran on `f2283c0c`, whose head-after differs only by doc edits no criterion proof exercises, and the final verify on `d331e7fb` ran the entire suite green on this tree). `akrogon phase prune-records check.review --slot A` moved the leaf after the citation gate passed.

The Shared context refresh fetched `origin/main` at the same sha as `AKROGON_BASE`; the branch did not move, nothing to record beyond that.

## What was built

`akrogon prune <repo>`, the records cut of the brief:

- `src/prune.ts` (new): the whole command. `computePlan` answers the dry run without writing anything; `ownerCuts` evaluates every closed owner through `readInventory` (state.ts is the only state-marker walker, per the state-inventory guard that caught the first version), a leaf is cut when its newest `to: merged` log row is at least 60 days past and it carries no `broadcast` record and is not missing `report.md`; mixed-age epics evaluate each child issue independently; a chart is cut only when its last end marker is `Closed` or `Handed off` and at least 60 days old, its `direct/` captures (with the owner folder of a dropped leaf as the one carry-over) are cut at any end-marked age; `Held` charts and `issues/chart/sources/` are never cut. Ledger trims drop non-`checkout` rows of `timings.jsonl`/`timings-kill.jsonl` whose slug holds no folder after the cut, plus `checkout` rows 60+ days past their run end, and `merge-attempts.jsonl` rows whose holder and members have all lost their folders; each file is rewritten byte-exact for kept rows by write-then-rename; `verify-runs.jsonl` is never trimmed. The state-home report (unowned `worktrees/<repo>/` entries, `$HOME/.akrogon/scratch-*` with a cwd-inside process flag) is print-only.
- `src/record-allowlist.ts`: `allowlistIgnored(path)`, an in-process matcher for the exported allowlist (directory-prefix patterns, `**`, character classes, brace expansion, anchored and unanchored leaf patterns). Verified against real `git check-ignore` on 47 representative paths in a scratch repo, every answer identical.
- `src/log.ts`: `mergedSlugs(root)`, slugs holding a `to: merged` row. Used in `src/turn.ts` (`unmergedDeps` treats such a slug as satisfied when no folder exists), `src/status.ts` (`blocked_by` labels it `merged` instead of `missing`), `src/park.ts` (unpark stranded-dependency test), `src/next.ts` (merge wake set).
- `src/direct.ts`: `akrogon direct` refuses a name holding a `to: merged` row; the rerun path of an existing folder returns before that refusal.
- `src/akrogon.ts`, `src/usage.ts`, `docs/reference/commands.md`, `tests/command-reference.test.ts`: the `prune` command with `apply` and `paths` flags.
- `skills/prune-issues/SKILL.md` (new): the operator skill: dry run, the records newer than the last mining extraction and the lessons whose history paths point into the cut, the operator's run-or-waive answer for `/mine-issues` and `/learn-issues`, then `--apply` after `akrogon pause`.
- Docs: `docs/reference/files.md` (ledger trim behavior), `src/AREA.md`, `skills/AREA.md`, `tests/AREA.md` entries, `skills/chart-issues/SKILL.md` direct-route create refusal and `assets/shapes.md` slug-uniqueness check both extended to the `log.jsonl` merged-row reading.

## Plan correction recorded in plan.md (## Implementation notes)

Plan D2's recorded "tab or worktree set" refusal was wider than its own lock: criterion 7 has an open leaf with `state.worktree` set and expects `--apply` to succeed. Implemented: tab/batch count as live only on open/parked leaves whose phase is neither `merged` nor `failed`; `worktree` alone never refuses.

## Proofs

Each command's full output is in its cited log; `check <label>: <exit> <path>` lines are the run-check record.

1. `akrogon run-check --name prune-criteria-final -- bun test ./tests/prune.test.ts ./tests/direct-create.test.ts ./tests/park.test.ts ./tests/status-json.test.ts ./tests/next.test.ts` on `f2283c0c`: 249 pass, 0 fail. `check prune-criteria-final: 0 implementation/check-prune-criteria-final-1796501508407-447080.log`. Covers brief criteria 1-6 end to end (dry-run byte-identity; the paused/live-run/remote-tip refusals; the owner/chart deletion matrix; the adoption untracks with the plain push; the ledger trims with `\r` preservation and post-trim reader parses) and criterion 4 (merged-log dependency reads across turn/status/next/park/direct).
2. `akrogon run-check --name prune-command-ref -- bun test ./tests/command-reference.test.ts ./tests/state-inventory.test.ts` on `f2283c0c`: 15 pass, 0 fail. `check prune-command-ref: 0 implementation/check-prune-command-ref-1796501512176-512461.log`. Covers criterion 5 (docs/command-reference coherence) and the state-inventory guard.
3. Deliberate break of the never-red direct-rerun test (the merged-slug refusal moved ahead of the rerun path in direct.ts): the rerun test went red naming the refusal as its cause, the merged-slug-refusal test stayed green; the break was reverted and the reverted test passed, and it passed again inside `prune-criteria-final` on the final head. Red output: `check never-red-break: 1 implementation/check-never-red-break-1796499390544-3202328.log`.
4. `akrogon verify` on the final head `d331e7fb`: **green** — `verify test: 0 implementation/check-test-1796502040952-572754.log` (full suite plus `--rerun-each=5` on every changed test file), with setup, format and typecheck green beside it. An identical-tree verify on `7377082c` was green earlier (`check-test-1796501385011`). Three earlier verify runs were red and repaired: two on format (prettier whitespace in the implementation files, then the prettier blank-line requirement in the compacted `tests/AREA.md`) and one on the state-inventory guard test, a real architectural catch — prune walked for `state.yaml` itself, fixed in `f2283c0c` by routing folder enumeration through state.ts's `readInventory`. All reds were caused by the leaf's diff, so no known-red judgment applied.
5. The allowlistIgnored matcher was validated against real `git check-ignore` during development: 47 representative paths covering brace expansion, `**` middles, character classes, anchored and unanchored patterns, negation absence — all answers identical. Scratch validation under `$TMPDIR`, nothing kept.

## Criterion-by-criterion

1. Dry run: proven by `tests/prune.test.ts` first test (byte-identical tree before/after, same stdout twice).
2. `--apply` refuse rules: proven by the second test (paused gate; running-leaf gate; remote-ahead gate through a `git pull --ff-only` failure message, with the push-failure exit for divergence; a paused clean apply succeeding).
3. Deletion rules: proven by the third test (old owner deleted, recent owner kept, broadcast-carrying owner kept, mtime-owner cut by log-row age not folder mtime, old-closed chart deleted whole, old-held chart kept, young-handed direct captures cut with text survivors, `sources/` untouched) plus the deletion commit's hash change and the `mtime-owner` mtime trap.
4. Merged-log slug resolution: proven by `tests/direct-create.test.ts` (refusal of a merged-in-log name, rerun of an existing folder), `tests/park.test.ts` (unpark accepting the merged-in-log dependency), `tests/status-json.test.ts` (`merged` vs `missing` labels) and `tests/next.test.ts` (blocked report no longer reports the dep missing).
5. Docs/skills coherence: proven by `tests/command-reference.test.ts`.
6. Ledger trims: proven by `tests/prune.test.ts` fifth test (resident drops, checkout age window, repo rows kept, member-slug survival, `\r` byte preservation, post-trim parses, verify-runs untouched).
7. State-home report: proven by the sixth test (orphan named, owned worktree not named, the owner-unknown line, the cwd-inside process flag appearing with a live process and absent without one).

No unverified criteria. No paid sessions, no grants consumed, no outside calls beyond git fetches of the leaf's own repo.

## Known limitations

- The remote-ahead refusal only fires when the local default branch is strictly behind and the fast-forward lands; a diverged or already-ahead local branch falls out of the plain push's failure, exactly as the criterion tests.
- `folderCuttable` leans on `readInventory`'s depth validation: leaf-shaped folders at lifecycle-invalid depths inside a surviving owner count as unreadable, which protects them. No lifecycle-shaped repo is affected.
- The dry run evaluates the same plan the apply would, but the apply's adoption changes what Git tracks; the untrack list is computed against the pre-adoption index on purpose (untracked files are the ones the index holds).
