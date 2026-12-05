# Implementation report: record-allowlist

## What was built

One allowlist, exported once from `src/record-allowlist.ts`, decides which files under `issues/` Git tracks. `akrogon init` writes it as one marked block into `.gitignore`, replacing its own block whole, dropping the retired per-folder `*.log` lines and never touching another tool's marked region. Akrogon's own `.gitignore` carries the same block.

## Changed files and reasons

| File | Change | Reason |
|---|---|---|
| `src/record-allowlist.ts` | new | The exported definition: `ALLOWLIST_BEGIN`, `ALLOWLIST_END`, `ALLOWLIST_PATTERNS` (D1's pattern set verbatim), `allowlistBlock()` and the pure writer `applyAllowlist` (D3, D4) |
| `src/init.ts` | ignore write replaced | Per-line additions list dropped; writes `.lock` when absent then `writeFileSync(ignore, applyAllowlist(prior))` (D5) |
| `.gitignore` | block added, retired lines removed | Akrogon's own checkout carries the same block per D4 |
| `docs/guide/02-set-up-a-repo.md` | `.gitignore` bullet rewritten | Retired per-line list removed, describes the allowlist block |
| `docs/reference/files.md` | tracked-ness stated | One line naming what Git tracks under `issues/`; ledger intro corrected (only `log.jsonl` is tracked); `plan.md` and review rows marked local-only |
| `src/AREA.md` | init mention extended | Names `src/record-allowlist.ts` as the allowlist export (line count unchanged, still 40) |
| `tests/AREA.md` | close-pack wording | "init log ignores" replaced by the record-allowlist test description (line count unchanged at 49, pre-existing overage untouched) |
| `tests/record-allowlist.test.ts` | two corrections + formatting | Wrong expected sort order and prettier rewrite; see below |
| `tests/init.test.ts` | one correction | Wrong `trees` assertion narrowed to `work/trees`; see below |

`src/sync.ts`, `src/self-update.ts`: unchanged per D6.

## Base, head and refreshes

- Base before implement-end refresh: `61a934e7` (rebased onto it at pass start, prior base `080fa0ff`, prior head `9212b6b6` -> `99587094`).
- Implement-end refresh moved the branch again: prior base `61a934e7`, new base `7f63eb96`; prior head `f29b80dd` -> new head `72f8d666`. One conflict in `docs/reference/files.md` (upstream rewrote the review row's seat description): resolved keeping upstream's new wording plus this leaf's local-only note.
- Final base `7f63eb96`, final head `72f8d666`.

## Commits on the leaf branch

1. `99587094`/`c20425b9` red-first test commit (planning pass).
2. `ac9ab600` product: allowlist module, init writer, root `.gitignore`, docs.
3. `934e8f87` test corrections (two wrong planned expectations, `Test-Change` trailers).
4. `04858b43` prettier rewrite of `tests/record-allowlist.test.ts` (`Test-Change` trailer).
5. `72f8d666` em-dash removal in `docs/reference/files.md` (docs guard refusal).

## Proof results (each command, commit, result)

All proofs are real-git fixture tests. Red-first evidence from the planning pass is in `plan.md` (`check c1-allowlist-red`, `check c2-inittests-red` logs).

| Criterion | Command (all through `akrogon run-check`) | Commit | Result | Kept log |
|---|---|---|---|---|
| 1,2,3,4 (all five tests in `tests/record-allowlist.test.ts`) | `bun test --timeout=120000 ./tests/record-allowlist.test.ts` | `72f8d666` (rebased) | 5 pass / 0 fail | `check allowlist-rebased: 0 implementation/check-allowlist-rebased-1796489145630-3395408.log` |
| 2/1 support (existing suites) | `bun test --timeout=120000 ./tests/init.test.ts ./tests/close-pack.test.ts` | `72f8d666` (rebased) | 33 pass / 0 fail | `check inittests-rebased: 0 implementation/check-inittests-rebased-1796489146375-3396939.log` |
| `akrogon verify` (format, typecheck, test, on fresh checkout) | `akrogon verify` | `72f8d666` | green | `implementation/check-test-1796489357089-3409243.log` (test), `check-typecheck-1796489156280`, format same run |

Earlier runs on pre-rebase heads (superseded, kept for history): `allowlist-tests3` green on pre-rebase head; `inittests2` green; `verify leaf f29b80ddd65ff78f08106d835d9c4d5390ab1e28: green`. First verify was red on format (prettier, fixed in `04858b43`); second red on `test` (em-dash guard, fixed in `72f8d666`). Both causes were in this leaf's own diff, so no retry/known-red path applied.

## Wall times (commands sized minutes or unknown)

- `akrogon verify` test command: about 2-3.5 minutes per run on this leaf's heads.
- The targeted proof commands run in seconds and are not minute-sized.

## Corrections of wrong planned expectations (implement-issue exception)

Both in `934e8f87`, each with a `Test-Change` trailer:

1. `tests/record-allowlist.test.ts` criterion-1 exact set sorted `USAGE.md` after `seats.yaml` case-insensitively; real `git ls-files` output sorts byte-wise so `USAGE.md` precedes `direct/report.md`. Cited source: real `git ls-files` output (probed in a scratch repo).
2. `tests/init.test.ts` `expect(before).not.toContain('trees')` refused the block's own `/issues/worktrees/` line; the assertion exists to prove the configured worktree store path (`~/work/trees`) is never written. Narrowed to `not.toContain('work/trees')`, cited to brief criterion 2's user-line preservation.

Neither weakens a criterion; each checks the same outcome with a correct expectation. The prettier rewrite (`04858b43`) is whitespace-only, no expectation changed.

## Notes for review

- The two plan "note for review" items stand implemented as written: per-chart `issues/chart/<chart>/sources/` folders are not tracked (verbatim design reads the central `chart/sources/**` only), and nested git repositories are protected by the depth-limited chain at every noise position deeper than depth 5/6 chain-visible positions (criterion 1's nested repo sits inside `implementation/`, where protection holds; probed in the planning pass).
- `verify-runs.jsonl` is untracked like the other non-`log.jsonl` ledgers; its design exception covers only the disk trim.
- No credential, env var, live service, model or paid input is involved; no `Missing:` lines on `akrogon status`.

## Known limitations and unverified criteria

- None. All four done-criteria are proven green on the committed head `72f8d666`; `akrogon verify` green on the same head.

## check.fix 2026-12-05

Input: `review-B.md` 2026-12-05 check.repair, `Handed to A`: F1 (nested repo beside leaf records staged), F2 (new test file lacks justification and break evidence). Reviewed head `8c845059`, base `7f63eb96`.

### Refresh

Opening refresh moved the branch: prior base `7f63eb96`, new base `916b66ec` (`close-drops-evidence` merged); prior head `8c845059` -> rebased. Conflicts in `docs/reference/files.md` (upstream rewrote the `.lock` and review rows) and `tests/AREA.md` (upstream replaced close-pack lines with owner-completion lines): resolved keeping upstream's restructure plus this leaf's local-only note and record-allowlist test mention; the stale "init log ignores" phrase dropped since no test on the new base asserts it. Baseline after rebase: `check baseline-targeted: 0 implementation/check-baseline-targeted-1796490698865-4057261.log` — 35 pass / 0 fail on `tests/record-allowlist.test.ts tests/init.test.ts tests/owner-completion.test.ts`. Closing refresh: branch already at `origin/main`, no move.

### F2 repaired: proof-form redo and break evidence

- The proof-form choice is redone with the missing-input harm named and recorded in `plan.md` `## Implementation notes` (2026-12-05 check.fix entry): why a recorded run, a kept end-to-end test and steps in kept tests do not hold for these four criteria, and why the shared fixture machinery has one cohesive home in the new file.
- Break evidence: one deliberate break of the real code — the `!/issues/chart/*/direct/*/*/` chain link removed from `ALLOWLIST_PATTERNS`, uncommitted — run once together with the relevant kept tests: `check allowlist-break-evidence: 1 implementation/check-allowlist-break-evidence-1796490814269-4063824.log`. Red: `the chain reaches epic and dropped direct-owner leaf cores and prunes noise copies` and `the committed .gitignore carries the exported block and ignores the right paths`, both in the new file. Green in the same run: every `tests/init.test.ts` and `tests/owner-completion.test.ts` test (33 pass total, both failures inside `tests/record-allowlist.test.ts` only). Break reverted, reverted-state rerun green: `check allowlist-after-revert: 0 implementation/check-allowlist-after-revert-1796490837687-4066930.log` — 35 pass / 0 fail.
- `Test-Change` trailer for the file addition: commit `f6d5d121`, citing the recorded gap and the green-under-break evidence.

### F1 blocked: locked design decision undeliverable — operator action required

- **Decision name:** design correction 2026-12-05 #2: "Directories are re-included only at the depths that hold allowlisted files, so a nested Git repo is never staged" — the result "a nested Git repo is never staged" is locked, and brief done-criterion 1 requires `git add issues` to stage nothing from the nested repo and print no embedded-repository warning.
- **Attempted operation:** satisfy the no-gitlink outcome at chain-visible depths with the committed ignore block, and every alternative pattern shape.
- **Error:** B's reproduction (`check review-b-nested-sibling-argv` log): `warning: adding embedded git repository: issues/open/grp/leaf/nested`, mode `160000` staged. My confirming probes: `check f1-impossibility-probes: 0 implementation/check-f1-impossibility-probes-1796490864845-4070572.log`, three confirmations:
  - PROBE1: hiding the nested repo's own `.git` directory and all of its contents does not stop the gitlink; git's embedded-repository detection is structural — the warning and the mode-160000 entry appear anyway.
  - PROBE2: a file cannot be re-included when a parent directory is excluded; leaf `brief.md` is unreachable whenever the chain hides leaf-directory positions, so leaf directories must stay visible.
  - PROBE3: at the depth-4 noise position `issues/open/grp/nested` — the same depth the grp-shape leaf-directory re-include `!/issues/*/*/*/` must expose for `open/grp/leaf/` to exist — a nested repo is staged as a gitlink while the leaf files are tracked.
- **Why no pattern set can deliver the result:** gitignore matches paths by name only. Leaf folders sit at depth positions indistinguishable from arbitrary noise (`open/grp/leaf` at depth 4, epic leafs at depth 5, direct-owner leafs at depth 6-7); any re-include that keeps leaf files trackable also exposes same-depth noise directories, and git stages any visible directory holding `.git` as a gitlink regardless of ignore rules inside it. Hiding `.git` fails (PROBE1), hiding the noise positions kills the leaf files (PROBE2), and no file-only or name-shaped discriminator exists in gitignore. No alternative means exists either: the criterion fixes plain `git add` behavior, and `.gitignore`/`.git/info/exclude` are the only ignore surfaces git reads; neither has other semantics. The result "never staged" holds only at positions the chain already hides (inside `implementation/` subtrees and deeper noise), never at chain-visible positions.
- **Owner:** operator (the design is locked; only the operator can amend it).
- **Exact operator action:** amend the design's correction #2, either scoping the nested-repo guarantee to the positions a depth-limited chain can protect (inside `implementation/` subtrees and deeper noise positions — exactly what the current implementation already delivers and criterion 1's test exercises), or dropping the universal "never staged" requirement; then restart the leaf. No code change can deliver the current wording.
- **Next action after amendment:** re-run criterion 1's test with the nested repo at the positions the amended design names, then `akrogon verify`.

### Proofs after repair

- `check allowlist-after-revert: 0` — all five criterion tests plus init and owner-completion suites green on the final head (see above).
- `akrogon verify` on committed head `f6d5d121`: green — format, typecheck, test all exit 0 (`implementation/check-test-1796491007088-4071277.log`). Base `916b66ec`, head `f6d5d121`.
- F2 is repaired with evidence; F1 cannot be repaired by this seat and the pass ends `failed` per the locked-decision stop.

## check.fix 2026-12-05 (second pass, after design amendment)

Input: the operator amended the locked design through correction 2026-12-05 #3, scoping the nested-repo guarantee to the positions the depth-limited chain hides: inside a leaf's `implementation/` folder and its subfolders, and noise deeper than any leaf-file depth. A nested repo beside leaf records is outside the guarantee.

### F1 resolution

No product repair was needed: the implementation already delivers exactly the amended scope. The first pass's probes (PROBE1-3, `check f1-impossibility-probes`) established why the universal wording was undeliverable; correction #3 adopts the deliverable scope. Amended-scope confirmation against the committed block: `check amended-scope-probe: 0 implementation/check-amended-scope-probe-1796491686770-270786.log` — nested repos inside `implementation/` at epic-shape and direct-owner-shape leafs produce no gitlink and no embedded warning while the leaf cores stay tracked. Deeper noise positions are unreachable by chain construction (their parent directories are hidden, PROBE2 semantics). The grp-shape `implementation/` position is proven green by criterion 1's own test. The plan's note-for-review is updated to record that correction #3 locks the scope the note described.

Refresh: branch already at `origin/main` (`916b66ec`), no move. No code or test changed in this pass, so every proof of the previous pass stands on the unchanged head `f6d5d121`: the five criterion tests plus init and owner-completion suites green (`check allowlist-after-revert: 0`), and `akrogon verify` green on `f6d5d121` (format, typecheck, test exit 0). Base `916b66ec`, head `f6d5d121`.

## check.fix 2026-12-05 (third pass, F1 remaining instance)

Input: `review-B.md` 2026-12-05 check.repair after amended-scope re-check. `Handed to A`: F1 alone — a nested repository at `issues/open/grp/leaf/implementation/implementation` is still staged, because `!/issues/**/implementation/` re-includes any directory named `implementation` at any depth, defeating the chain protection inside the amended boundary. F2 remains closed.

Refresh: branch already at `origin/main` (`916b66ec`), no move, worktree clean.

### Repair (fixed-bug exception form)

1. Reproduction: one scenario added to the kept criterion-1 test — a second nested repository at `issues/open/grp/leaf/implementation/implementation` — committed first in `24462cc5` with a `Test-Change` trailer citing the realistic source (an operator copies a foreign checkout of a leaf's implementation folder into `implementation/` as evidence, the copy holding its own implementation subfolder with a nested repository). Shown red on the unfixed head: `check repro-red: 1 implementation/check-repro-red-1796492123492-297296.log` — `init allowlist stages exactly the allowlisted files of criterion 1` fails.
2. Product fix in `c297145d`: `!/issues/**/implementation/` replaced by the three exact leaf implementation depths (`!/issues/*/*/*/implementation/` for grp/closed/parked shapes, `!/issues/*/*/*/*/implementation/` for epic shapes, `!/issues/chart/*/direct/*/*/implementation/` for dropped direct-owner leafs) plus the trailing re-hide `/issues/**/implementation/implementation/` for an implementation folder nested inside another, which no real leaf produces. Root cause fixed once in the shared definition; the committed `.gitignore` regenerated through `applyAllowlist` so the agreement test keeps proving the copy.
3. Green after fix: `check fix-green: 0 implementation/check-fix-green-1796492137648-298169.log` — 35 pass / 0 fail on `tests/record-allowlist.test.ts tests/init.test.ts tests/owner-completion.test.ts`, covering all four done-criteria including the epic/direct chain shapes and noise pruning.

### Proofs after repair

- All done-criterion proofs green on committed head `c297145d` (the fix-green run above; inputs unchanged since).
- `akrogon verify` on `c297145d`: green — format, typecheck, test exit 0 (`implementation/check-test-1796492276292-302156.log`). Base `916b66ec`, head `c297145d`.
- Plan `## Implementation notes` records the pattern correction and its proofs.

No test file added or removed; the reproduction joined the kept criterion-1 test as a step per the fixed-bug form. No new exposure is introduced: the depth-scoped re-includes match only positions leaf implementation folders actually occupy, positions already chain-visible, and every other `implementation`-named directory stays hidden by the depth chain or the trailing re-hide.

## check.fix 2026-12-05 (fourth pass, F3) — stopped failed, operator action required

Input: `review-B.md` 2026-12-05 check.repair for F3. `Handed to A`: F3 alone — a valid leaf named `implementation` (legal per `src/state.ts` slug schema) loses its `implementation/report.md` because `/issues/**/implementation/implementation/` also matches the leaf's real implementation folder at grp-shape depth four.

Refresh: branch already at `origin/main` (`916b66ec`), no move, worktree clean.

### What was repaired and proven

1. Reproduction committed first in `c4bf30de` (`Test-Change` trailer citing the handoff-of-a-leaf-named-implementation source): grp-shape and direct-shape leafs named `implementation` with brief and report, expected staged. Red on the unfixed head: `check f3-repro-red: 1 implementation/check-f3-repro-red-1796493841107-752720.log` — both tests fail.
2. Product fix in `8493f153`: the re-hide narrows to depth five (`/issues/*/*/*/implementation/implementation/`), the only depth where the grp-shape noise it targets is ever re-included. `.gitignore` regenerated through `applyAllowlist`.
3. Green after fix: `check f3-fix-green: 0 implementation/check-f3-fix-green-1796493853861-753980.log` — 35 pass / 0 fail across the three suites; the F1 reproductions (both nested repos hidden, no `embedded` warning) still pass alongside the new implementation-leaf scenarios.
4. `akrogon verify` on `8493f153`: green (`implementation/check-test-1796493992131-757151.log`).

### Why this pass stops failed instead of passing to review

The full F3 contract cannot be met in gitignore for one position, and the choice is a locked-decision amendment, not mine to make:

An **epic-shape** leaf named `implementation` has its real implementation folder at `issues/open/<epic>/<issue>/implementation/implementation` — depth five, ending in `implementation/implementation` with three arbitrary slugs before it. The grp-shape noise correction #3 protects is `issues/open/<grp>/<leaf>/implementation/implementation` — the identical textual shape at the identical depth, since slugs are free text. Proof: `implementation/probe-residual-epic-implementation.sh` / `check-residual-epic-implementation-1796493900000-1.log` — under the fixed block, the epic-shape implementation leaf's `brief.md` stages and its `implementation/report.md` does not. Hiding the noise necessarily hides that report; un-hiding the report necessarily exposes the noise. No ordering or scoping distinguishes them because there is no distinguishing feature in the paths.

There is also no second mechanism: probe 1 of the first impossibility round already showed ignoring the nested repo's `.git` does not prevent gitlink staging, so exposure of the noise cannot be neutralized another way.

### Operator amendment options

- **O1: reserve the slug.** Amend the design so leaf slugs may not be exactly `implementation` (charting validates or refuses at handoff). Then the depth-five re-hide is exactly correct, this branch is already complete as committed, and the review can proceed with no further change. Cost: one exotic slug becomes illegal; any existing leaf so named would need renaming (none exists in this repo today).
- **O2: accept the noise hole.** Amend correction #3 to exclude noise folders themselves named `implementation` directly inside implementation folders. Then the re-hide line drops entirely and every implementation-named leaf keeps its report. Cost: an operator evidence copy shaped `<leaf>/implementation/implementation` containing a nested repository becomes visible; `git add issues` then warns or fails on the gitlink instead of ignoring it.
- **O3: per-leaf implementation .gitignore.** Amend the design so leaf lifecycle writes a one-line `.gitignore` (`implementation/`) inside each leaf's implementation folder. Locality solves the collision completely (the epic leaf's real impl folder is a different directory than the noise's parent), but this is a new mechanism with new ownership and lifecycle complexity, beyond this leaf's current scope.

F1 and F2 remain closed and their proofs stand. Worktree clean. The phase is not advanced; the operator's amendment decision determines whether this branch is final (O1) or needs one further edit (O2/O3).

## check.fix 2026-12-05 (fifth pass) — no amendment present, pass ends failed

Input: re-invocation with no new review and no design correction beyond #3. Verified: `design.md` and `chart/issues-retention/forks/growth-stop.md` both end at correction #3; nothing newer in the chart forks, seeds or log names an amendment.

The impossibility analysis of the fourth pass stands unchanged: an epic-shape leaf named `implementation` (legal slug per `src/state.ts`) has its real implementation folder at the exact textual path shape of the grp-shape noise correction #3 protects, and gitignore matches paths only, so no pattern set both hides the noise and tracks the report. Probe evidence: `implementation/check-residual-epic-implementation-1796493900000-1.log`. Choosing among the amendment options (reserve the slug, accept the noise hole, per-leaf implementation .gitignore) changes locked decisions and in O1/O3 touches surfaces outside this leaf's ownership (`src/state.ts` slug validation, leaf lifecycle writes), so it is the operator's to record as a design correction, not mine to implement.

No code or test edits this pass; the branch stands at `8493f153` with verify green. Failed per the locked-decision stop: the decision needing amendment is correction #3's protected scope for noise inside implementation folders against the leaf report tracking contract for all legal slugs.

## check.fix 2026-12-05 (sixth pass, correction #4 implemented)

Input: operator amendment — correction 2026-12-05 #4 in `design.md`, verbatim in the fork file: tracking the allowlisted files of every legal leaf slug outranks hiding a nested repo where the two collide; the nested-repo guarantee of correction #3 excludes a folder named `implementation` directly inside a leaf's `implementation/` folder; no re-hide rule for `implementation/implementation/` is written; O1 and O3 not taken.

Refresh: branch already at `origin/main` (`916b66ec`), no move, worktree clean.

### Repair (fixed-bug form for the remaining proven bug)

1. Reproduction and contract-amendment test edit committed first in `c1c4a653` (`Test-Change` trailer citing correction #4): the epic-shape leaf named `implementation` scenario added to the chain test (the proven product bug of the fourth pass), shown red on the unfixed product — `check c4-repro-red: 1 implementation/check-c4-repro-red-1796494526471-1152650.log` — and the noise scenario correction #4 now excludes removed in the same commit. The `implementation/nested` noise scenario (not named `implementation`, still inside the guaranteed scope) stays and still passes.
2. Product fix in `6c26c4dd`: the `/issues/*/*/*/implementation/implementation/` re-hide line removed; the implementation re-includes unchanged at their exact depths; `.gitignore` regenerated through `applyAllowlist`.
3. Green after fix: `check c4-fix-green: 0 implementation/check-c4-fix-green-1796494539423-1155642.log` — 35 pass / 0 fail across the three suites: exact staged-set criterion-1 equality (including grp-shape implementation leaf), epic/direct/parked/closed chain shapes (including epic and direct implementation-named leafs), init writer tests, owner-completion carry-over.
4. `akrogon verify` on `6c26c4dd`: green — `implementation/check-test-1796494674557-1158741.log`. Base `916b66ec`.

### Accepted cost per correction #4

A nested repository at `<leaf>/implementation/implementation` is now visible to git and staged as a gitlink with git's embedded-repository warning, exactly as the correction prescribes. No test asserts that position either way; the removed scenario is the only test change it causes.

All four done-criteria proofs green on the committed head. F1, F2, F3 repairs all stand: F1's remaining in-scope positions (noise not named `implementation` inside implementation folders, deeper noise) stay hidden and are covered by the kept criterion-1 and chain tests; F3's grp and direct implementation-leaf scenarios pass; the epic implementation-leaf scenario now passes too.
