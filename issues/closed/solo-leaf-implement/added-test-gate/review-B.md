# Review B: added-test-gate

Date: 2026-12-05. Phase: check.review. Verdict: **fix**.

Base: `080fa0ff7e2979015a8e9c8fc05d33c120f0a839` (`origin/main`).
Reviewed head: `df46a54c9a7c15e012dc714e5d04b957565086cb`.
The worktree stayed clean and unchanged. Initial review was independent of slot A.

## Fixes

### F1 — A relative ledger spelling bypasses the changed-ledger refusal

Location: `src/phase.ts:708-718` (`ledgerCuts`).

Criterion 3 requires a changed ledger to refuse the move. A planning seat can cite the ordinary repository-relative spelling `ledger:./cuts/ledger.md`. Git resolves that to the same base file as `cuts/ledger.md`, but `touched.has(ledger)` compares the unnormalized spelling against Git's canonical diff paths. The changed-ledger refusal is skipped and the move succeeds.

Trace: base contains `x.test.ts` and `cuts/ledger.md` listing it. Branch deletes the test and edits that ledger. With `Test-Change: *.test.ts ledger:cuts/ledger.md approved cuts`, the real CLI refuses. Amending only that trailer to `ledger:./cuts/ledger.md` makes the same `phase ledger-alias implement --slot A` print `moved implement`. Thus the explicitly required changed-ledger outcome fails, even though the base contents remain the source of approved deletions.

Evidence: `check review-b-ledger-alias: 1 implementation/check-review-b-ledger-alias-1796484240181-2263805.log`. The assertion requires the alias move to refuse. Normalize or reject noncanonical ledger spellings before comparing and reading them, keeping one path identity.

### F2 — The no-touch frozen branch still counts ledger lines as exact citations

Location: `src/phase.ts:604-610` and `src/phase.ts:784-789`.

Criterion 2 preserves the frozen guard, criterion 3 forbids a deletion-only ledger from excusing edits, and plan D4 explicitly excludes ledger lines from the frozen guard too. The new `trailerCitedPaths` filters ledger citations, but `requireFrozenCitations`'s `lastTouch === ''` branch obtains first tokens directly from `emptyCommitTrailerValues` without that filter.

Real source: the supported fetch/rebase flow can leave a recorded path different from its frozen blob while no remaining branch commit touches it. This is the same flow covered by the kept no-touch frozen tests. The proof freezes a planned edit of `file`, rebases over a main edit, and resolves in favor of main while retaining another branch file. The no-citation CLI call correctly refuses frozen drift. A fresh empty commit carrying only `Test-Change: file ledger:cuts/ledger.md approved cuts` then makes `phase frozen-ledger check.review --slot A` succeed, with the path still present and changed from the frozen record. The valid untouched base ledger lists `file`; there is no deletion to excuse.

Evidence: `check review-b-frozen-ledger: 1 implementation/check-review-b-frozen-ledger-1796484262785-2315781.log`. The assertion requires frozen drift to remain refused. Apply the ledger/exact-citation distinction to this empty-commit path as well.

### F3 — The new unconditional rename instruction contradicts the frozen guard

Locations: `skills/implement-issue/SKILL.md:63`, `skills/implement-issue/brief-template.md:49`, and `docs/reference/checks.md:107`.

Criterion 4 requires the writer's instructions to state the checker's rule. The new sentences tell a seat that a moved test file needs one trailer naming its old path. A seat renaming a test after planning can follow that instruction and still be refused for the new path by the unchanged frozen guard.

Trace: base has `x.test.ts`; planning changes one line while retaining enough content for Git to recognize the eventual rename, cites the old path, and moves to implement. Implementation renames it to `moved.test.ts` with `Test-Change: x.test.ts moved to moved.test.ts`. The ordinary trailer gate accepts the recognized rename, but `requireFrozenCitations` refuses `Test-Change: moved.test.ts <source and reason>`. Its added target is outside the frozen record. The kept frozen rename case also already asserts this second citation requirement.

Evidence: `check review-b-frozen-rename-wording: 1 implementation/check-review-b-frozen-rename-wording-1796484299560-2353800.log`. This is a prose correction: qualify the old-path-only rule as the ordinary range gate and state that the frozen guard can separately require the new path after planning. Preserve the design's unchanged frozen protection. A preliminary tiny-file probe (`check-review-b-rename-wording-1796484290950-2348046.log`) did not retain Git rename similarity; the cited revised probe isolates the frozen guard.

## Verification and criterion reading

The implementation's receipt `99009ba3-e0fd-41f6-9ba5-197082cd9479` is complete on the reviewed head and tree `db008860223df1f53144eaea92210ed92c3103d3`, with setup, format, typecheck and test all exit 0. I read the receipt and its kept logs with `akrogon log`. Full suite: 1575 pass, 0 fail across 108 files. Changed-file reruns: 580 pass, 0 fail across 3 files.

The planned commands and final deliberate breaks are current with respect to the test/helper files and product head:
- `check c1c2-proof: 0 implementation/check-c1c2-proof-1796483906791-1430964.log`: planned added-file command, 1 pass.
- `check c3-proof: 0 implementation/check-c3-proof-1796483907259-1431406.log`: planned ledger command, 1 pass.
- `check c2-kept: 0 implementation/check-c2-kept-1796483917828-1431781.log`: planned four-file command, 118 pass, including the test-file classification and frozen cases.
- `check final-break-added: 1 implementation/check-final-break-added-1796483924434-1468797.log`: disabling additions removes the required added-path refusal.
- `check final-break-ledger: 1 implementation/check-final-break-ledger-1796483924737-1469084.log`: disabling ledger excuses wrongly refuses approved deletions.

No test, runner or config changed after those proofs. No planned test was skipped, filtered away from its planned scope, or disabled. No proof-command correction was needed. No full-suite rerun was warranted for this unchanged review head. The additional focused CLI proofs above expose conditions the green planned tests do not catch.

Criterion 4: I compared all four skill files against `namedTestFile`, `requireTestChangeCitations`, and `requireFrozenCitations`. The added-file name rule and deletion-only base-ledger form agree. The unconditional rename sentence fails that reading under F3. The ledger promise also fails on the F1/F2 paths.

The review probes use the existing temporary-repository, CLI and cleanup helpers. `verified` supplies only the fixture's prerequisite receipt, as in the kept gate tests. Product gate code and Git are real. These probes are not substitute full-check receipts. Every fixture is removed in `finally`. Exact reproduction commands are preserved in [implementation/review-b-probes.md](implementation/review-b-probes.md).

Paid sessions and covered live operations: none. Setup was run first through `check review-b-setup: 0 implementation/check-review-b-setup-1796484226320-2195362.log`.

## Test-Change audit

In `080fa0ff..HEAD`, only `ff87e09b6fde7bd9fe394c7c141cae3657daabaa` carries these trailers:

```text
Test-Change: tests/phase.test.ts brief criteria 1-3 (Tamdoma/akrogon#187): flips "added-only test files move without a trailer" into a refusal with fixture, rename and recovery steps, adds the cut-ledger case, and trailers frozenBranch's plan.test.ts; no other expectation changed
Test-Change: tests/batch-dispatch.test.ts brief criterion 1: commitFile and the fail.test.ts fixture commit now carry the trailer the added-file gate requires; no expectation changed
Test-Change: tests/merge-attempts.test.ts brief criterion 1: the three pass.test.ts fixture commits now carry the trailer the added-file gate requires; no expectation changed
```

All three cite the brief outcomes their changes implement. The flipped old expectation contradicts criterion 1. The ledger case proves criterion 3. Fixture commit-message additions let the existing tests reach their original behavior under the new criterion-1 gate and weaken no assertions. No added test file, removed test, or unrelated expectation change appears in this diff. The product commit changes no test file.

## Documentation and area paths

I read the changed behavior's existing `docs/reference/checks.md` page, the changed lifecycle/state text, the source-area entry, the reference index, and the changed skill paragraphs. The new rename claim has the live consequence in F3.

`check review-b-area-paths: 0 implementation/check-review-b-area-paths-1796484180705-2021511.log` lists the paths named by `src/AREA.md` from the worktree root. Source, test and documentation paths exist. The sparse worktree omits the runtime issue-state tree, so I also listed from the registered repository root: `check review-b-area-registered-paths: 0 implementation/check-review-b-area-registered-paths-1796484321119-2356463.log`. Every listed path exists there. No dead source pointer was found.

## Nits and operator actions

None. F1-F3 are blocking. No code or branch commit was changed in this pass.

## check.repair — 2026-12-05

Starting head: `df46a54c9a7c15e012dc714e5d04b957565086cb`. Read both initial reviews before routing. References below retain each review's finding number, qualified by its slot.

### Routing before edits

- B-F3 stays with B: prose-only correction against criterion 4 and the existing frozen-rename behavior. No product or test changes are needed.

### Handed to A

- A-F1: ledger-cut rename source also excuses the added target. Needs a product change and a new ledger/rename case, since the unchanged kept proofs pass on the defect. Code-plus-proof exception.
- A-F2: empty or directory ledger paths are accepted as Git trees. Needs a product change and missing-blob cases absent from the unchanged kept proof. Code-plus-proof exception.
- B-F1: `./` ledger spelling bypasses the changed-ledger refusal. Needs a product change and a canonical-path case absent from the unchanged kept proof. B's own review probe cannot accept B's product repair. Code-plus-proof exception.
- B-F2: ledger citations enter the no-touch frozen citation path. Needs a product change and a ledger case in the no-touch frozen proof. The unchanged kept tests lack that case, and B wrote the review probe. Code-plus-proof exception.

No operator actions or missing proof machinery. No design change is needed for these four product repairs. B leaves their product code and tests unchanged for A.

### B-F3 repaired

Commit: `67e59beae6bd32ff1470cdab83854f8ef53840d5` (`docs: qualify rename citations under the frozen guard`). Only `skills/implement-issue/SKILL.md`, `skills/implement-issue/brief-template.md`, and `docs/reference/checks.md` changed.

Before: the two implementation instructions said "a moved test file needs one line naming its old path" and the checks page said "A moved test file needs one trailer, naming its old path."

After: the instructions say "a test rename detected against the base needs an old-path line for the range gate and may also need a new-path line under the frozen guard after planning". The checks page distinguishes its range check from the drift check: "For a rename detected against the base, this check needs the old-path trailer. After planning, the drift check can also require the new-path trailer."

Criterion 4 reading: the corrected statements agree with the source's separate `requireTestChangeCitations` and `requireFrozenCitations` gates. `tests/phase.test.ts:2630-2647` already shows the old-path citation followed by a refusal for the new path, then passage after the new-path citation. That unchanged case passed in the reviewed `c2-kept` proof. No source, test, helper, fixture or check configuration changed, so the existing behavior proofs remain applicable and no new test is justified for this prose-only correction. The four product defects above remain for A to repair and prove.

Validation: `check repair-b-f3-diff: 0 implementation/check-repair-b-f3-diff-1796484514182-2378680.log` (`git diff --check`), read back with `akrogon log`; inspected the committed diff and confirmed a clean worktree on `67e59bea`. No full `verify` ran because this pass hands off to `check.fix`, not merge. No paid sessions or covered operations ran.

Handoff base remains `080fa0ff7e2979015a8e9c8fc05d33c120f0a839`. Head for A is `67e59beae6bd32ff1470cdab83854f8ef53840d5`. B-F3 is complete. A-F1, A-F2, B-F1 and B-F2 remain under `Handed to A` above.

## check.review re-check — 2026-12-05

Verdict: **fix**. One new repair regression, B-F4, remains. The four original product reproductions are repaired, and B-F3's wording correction remains intact.

Prior reviewed base/head: `080fa0ff7e2979015a8e9c8fc05d33c120f0a839` / `df46a54c9a7c15e012dc714e5d04b957565086cb`.
B's prior repair handoff head: `67e59beae6bd32ff1470cdab83854f8ef53840d5`.
Current base/head: `080fa0ff7e2979015a8e9c8fc05d33c120f0a839` / `3d194d4e2bcb9749f2665238dc3c320ce098b945`.

I read the refreshed report and independently ran `git range-diff 080fa0ff..df46a54c 080fa0ff..3d194d4e`: `check review-b-r1-range: 0 implementation/check-review-b-r1-range-1796485485943-1040004.log`. Both original commits are unchanged. The seven added commits are B's prose correction, A's reproduction additions, four product repairs and the ledger/rename documentation correction. No rebase or main commits entered the range. I reviewed only that repair diff. No AREA file changed in it.

### B-F4 — The replacement ledger comparison ignores trailing-whitespace edits

Location: `src/phase.ts:720-725`, introduced by `c04c5e7c`; `run` in `src/shell.ts:120` trims stdout with `trimEnd()`.

Criterion 3 explicitly requires a changed ledger to refuse the move. The repair removes the diff-path check and compares the two `git cat-file blob` outputs using `run`. Because those outputs have trailing whitespace removed, different ledger blobs can compare equal. This weakens the earlier canonical-path check while fixing its alias problem.

Concrete CLI trace: base has `x.test.ts` and an approved `cuts/ledger.md` containing `x.test.ts\n`. The branch deletes the test, changes the ledger to `x.test.ts\n\n`, and commits `Test-Change: *.test.ts ledger:cuts/ledger.md approved cuts`. Git reports `M cuts/ledger.md` and `D x.test.ts`, but `phase ledger-newline implement --slot A` prints `moved implement`. A formatting edit of the approved ledger therefore bypasses the mandatory unchanged-ledger refusal. This does not add an approved deletion, but it does violate the exact changed-ledger outcome criterion 3 names.

Evidence: `check review-b-r1-ledger-whitespace: 1 implementation/check-review-b-r1-ledger-whitespace-1796485464194-981970.log`. Its assertion requires refusal and receives exit 0. The fixture uses real Git and the real CLI and is removed in `finally`. No fake verification receipt is needed for this planning move. The exact command is in [implementation/review-b-r1-probe.md](implementation/review-b-r1-probe.md).

The new case is absent from the kept ledger proof, which changes substantive ledger text. Preserve Git's exact file identity or use byte-preserving comparison rather than the trimmed output helper. The source of this block is criterion 3's explicit changed-ledger condition, not an inferred formatting preference.

### Earlier findings

- A-F1: repaired by `cb628b70`. A ledger-cut source no longer exempts its rename target. The kept ledger test now refuses that addition until its new path is cited.
- A-F2: repaired by `ed797970`. `git cat-file blob` rejects empty paths and trees. Both cases are in the kept ledger loop.
- B-F1: the original substantive `./`-path reproduction is repaired by `c04c5e7c` and its kept case. B-F4 above identifies the regression in its replacement comparison.
- B-F2: repaired by `9cefd463`. The no-touch empty-commit citation set now filters ledger lines, with a refusal step in the kept rebase scenario.
- B-F3: repaired in `67e59bea` and retained. The implementation instructions distinguish the range gate from the frozen guard. The checks page additionally makes explicit that a ledger does not excuse a rename's new path. I read these against the repaired source for criterion 4.

### Proof and trailer audit

I read the kept red-before logs `fix-repro-ledger-head`, `fix-repro-frozen-head`, `fix-a-f2`, and `fix-b-f1`, then the green `fix-a-f1` and `fix-b-f2` logs named in the implementation report. The red sequence reaches the missing-blob, alias, rename and no-touch conditions as each preceding defect is removed.

Current-head planned proofs, read with `akrogon log`:
- `check c1c2-proof-r1: 0 implementation/check-c1c2-proof-r1-1796484744003-2876568.log`: 1 pass.
- `check c3-proof-r1: 0 implementation/check-c3-proof-r1-1796484744964-2881090.log`: 1 pass.
- `check c2-kept-r1: 0 implementation/check-c2-kept-r1-1796484756128-2888173.log`: 118 pass, including the expanded no-touch scenario.

The new cases were committed in `8ed5b9f1`, before their product repairs and all current-head proof runs. No planned case, runner or fixture was skipped or filtered beyond the planned command scope. No proof-command correction occurred.

The only new trailer since the initial audit is:
```text
Test-Change: tests/phase.test.ts review findings A-F1, A-F2, B-F1, B-F2 against brief criterion 3 ("excuses no addition or edit"; "a missing, added or changed ledger refuses"): adds tree, root and ./ ledger variants to the cut-ledger loop, a ledger-cut file moved instead of deleted, and a ledger line on the no-touch frozen path; no existing expectation changed
```
Its cited findings and brief outcome justify the added steps and the base-ledger fixture needed for the no-touch step. Existing assertions remain intact. The original three trailers audited above remain unchanged, and no new test file was added.

Final receipt `b661c5f6-15c5-488c-bd43-404dc95461bd` is complete on the current head/tree `efea7a93c8f1356471af03841ddf056247a99988`, setup 0 and format/typecheck/test 0. I read its logs: full suite 1575 pass, changed-file reruns 580 pass. The earlier completed receipt `d026a3a3-fa22-43ea-9ca0-7ef14a495e94` is red only for the untouched watch-timer test named in the report. The same-command `test-retry` log is green (1575 plus 580), and the subsequent full verify is green. The diff touches neither watch/timer code nor that test. I agree with the recorded inconsistent disposition, not a known-red cover.

The green suite does not prove B-F4's missing changed-ledger case. Its focused red is leaf-caused and blocks criterion 3. No further full-suite rerun is justified for this unchanged review head.

Setup for the focused proof: `check review-b-r1-setup: 0 implementation/check-review-b-r1-setup-1796485447717-947753.log`. No paid sessions or covered live operations ran. The worktree remains clean at `3d194d4e`. No branch file or commit changed in this re-check. No Nits or operator actions are added.

## check.repair, second pass — 2026-12-05

Head remains `3d194d4e2bcb9749f2665238dc3c320ce098b945`, base `080fa0ff7e2979015a8e9c8fc05d33c120f0a839`. The latest re-check leaves only B-F4 open. The earlier product findings and B-F3 remain repaired.

### Handed to A

- B-F4: code-plus-proof exception. The product ledger comparison must change, and the unchanged kept ledger cases do not cover trailing-whitespace edits. B authored the only current reproduction, so it cannot accept B's own product repair. A must repair the comparison and add its acceptance case in the existing ledger proof, then hand the result back to B.

The earlier B-F1 repair missed `run`'s `trimEnd()` contract: it replaced path-spelling equality with equality of normalized text instead of exact persisted Git state. A focused search of `src/phase.ts` and `src/shell.ts` finds one ledger equality site (`src/phase.ts:725`), its two `cat-file` reads at lines 720/724, and the output normalization at `src/shell.ts:120`. The existing `cut-changed` and `cut-alias` cases both change substantive ledger text, so neither catches the missing distinction.

Current red evidence is unchanged and was read back with `akrogon log`: `check review-b-r1-ledger-whitespace: 1 implementation/check-review-b-r1-ledger-whitespace-1796485464194-981970.log`. It shows Git reporting a modified ledger while the phase command moves successfully. The exact command remains in `implementation/review-b-r1-probe.md`. A's repair must retain the existing changed-ledger and alias cases and demonstrate this missing refusal on the rejected head and repaired head.

No product, test, instruction or proof files changed in this pass. No commit was made. No check was rerun on the unchanged head, and no `verify` ran for this `check.fix` handoff. No operator actions, missing machinery, paid sessions or covered operations. The worktree is clean. B's pass consists only of the required routing record and move to `check.fix`.

## check.review re-check, second repair — 2026-12-05

Verdict: **ready**. B-F4 is repaired. A-F1, A-F2, B-F1, B-F2 and B-F3 remain resolved. No new Fixes, Nits held, or operator actions.

Prior reviewed base/head: `080fa0ff7e2979015a8e9c8fc05d33c120f0a839` / `3d194d4e2bcb9749f2665238dc3c320ce098b945`.
Refreshed base: `12846688beea8cc1dde62c49db3abe0bfd7a4693`.
Rebased prior head: `5897b8b0`.
Reviewed head: `54cd970370f3fd92667893c58560e15ed7a8a5a9`.

### Rebase and repair scope

I independently ran `git range-diff 080fa0ff..3d194d4e 12846688..54cd9703`: `check review-b-r2-range: 0 implementation/check-review-b-r2-range-1796485900872-2063379.log`, read back with `akrogon log`. The prior test, documentation and repair commits map unchanged, apart from the original product patch's context line in `docs/reference/state-and-phases.md` incorporating main's `errored` field. The range-diff shows no changed leaf behavior from that context. Main's seven commits were not reviewed as repair.

The only newly added commits are `c98dc332580541c133150a8668a6c0da71ccfe92` (reproduction case) and `54cd970370f3fd92667893c58560e15ed7a8a5a9` (product repair). The diff from the rebased prior head changes only `src/phase.ts` and `tests/phase.test.ts`. No AREA file changed.

### F4 acceptance

The repair compares the two Git object IDs returned by `git rev-parse <base>:<ledger> <to>:<ledger>`. They retain exact blob identity despite `run` trimming output. A failed head lookup still refuses the move, and the existing base `cat-file blob` read continues to reject missing/tree ledgers. Git resolves ledger aliases for both IDs. No broad helper behavior changed.

The new `cut-whitespace` variant appends a newline to the base ledger and reuses the real phase CLI refusal loop. It retains all substantive-change, alias, missing, tree, root and rename cases. The new case goes red on the rejected rebased product and green after the repair:
- `check b-f4-red: 1 implementation/check-b-f4-red-1796485697961-1369832.log`: expected nonzero phase status, received 0 at the loop's refusal assertion.
- `check b-f4-green: 0 implementation/check-b-f4-green-1796485714346-1371080.log`: 1 pass, 35 assertions.

I read both logs and the test/product diff. The new test was committed before the product fix and was not changed after these proofs.

I opened `docs/reference/checks.md`'s existing test-change section. No documented behavior changed in this repair: it restores the required unchanged-ledger refusal. The four skill trailer statements and the corrected range/frozen rename distinction remain consistent with the final checker for criterion 4.

### Current verification and trailer audit

Planned proofs rerun on the final head, all read through `akrogon log`:
- `check c1c2-proof-r2: 0 implementation/check-c1c2-proof-r2-1796485715251-1371766.log`: 1 pass.
- `check c3-proof-r2: 0 implementation/check-c3-proof-r2-1796485716084-1372114.log`: 1 pass, including the F4 variant.
- `check c2-kept-r2: 0 implementation/check-c2-kept-r2-1796485725573-1372731.log`: 118 pass, retaining frozen protection and the earlier repair cases.

Completed leaf receipt `f96ee643-8242-44da-8b66-e90053e63013` matches the reviewed head, base and tree `8d534370886a46da4be83ca23698b8d86ad72b76`, with setup/format/typecheck/test all exit 0. I read its format, typecheck and test logs. The full suite reports 1581 pass across 110 files, then changed-file reruns report 580 pass across 3 files, both with 0 fail. The final test log is `implementation/check-test-1796485863940-1403550.log`. Receipt wall time is 2m18s.

No proof-command correction, case deletion, skip, runner change or new test file was introduced. All final proofs postdate the latest test/helper/product changes. No further rerun is justified for this unchanged review head.

I listed all trailers in `origin/main..HEAD`. The four previously audited trailers retain their text under the rebase (`5eb15f79` and `97652b0f`). The sole new trailer in `c98dc332` is:
```text
Test-Change: tests/phase.test.ts review finding B-F4 against brief criterion 3 ("a missing, added or changed ledger refuses the move"): adds a cut-ledger loop variant appending a newline to the base ledger; no existing expectation changed
```
The cited finding and criterion directly justify this additional case. Existing expectations remain intact. The product fix changes no test file.

No source edits or branch commits were made during this re-check. Worktree clean at `54cd9703`. No paid sessions or covered live operations. Ready for the command-owned merge.



