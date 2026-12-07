# implementation report: pair-repair-rule

## Base and head

- Base (AKROGON_BASE): e38917ba20c7eafb2b720ec9e4838605f913792a
- Committed head: 51d6ef0be15f49bfaebb64c7bc67e94f60c0cb9f
- Branch: pair-repair-rule (even with the main tip before the leaf commit; the leaf commit is the only branch content)

## Refresh records

- 2026-12-07 opening refresh: rebased onto origin/main; prior base/head 02cf8b37, new base/head e38917ba20c7eafb2b720ec9e4838605f913792a. The five charting commits had already landed on main, so the branch became even with the main tip (zero branch-only commits) and implementation started from there. AKROGON_BASE refreshed from 02cf8b37888a677da5cd3812b8aed39757149002 to e38917ba20c7eafb2b720ec9e4838605f913792a.
- 2026-12-07 post-commit refresh: `git fetch` and rebase onto origin/main; no move (origin/main unchanged at e38917ba), no conflicts. AKROGON_BASE unchanged.

## Changed files and reasons

- `skills/check-issue/SKILL.md` — criteria 1-4: `## check.review` routing echo rewritten (B classifies each Fix first; the direct `check.review -> check.fix` move only when every Fix, including an inseparable item, meets the three exceptions; the sourceless correction does not qualify it); `## check.repair` repair split rewritten (pair route sentence deleted; correction condition rewritten; live-proof clause rewritten; acceptance clause replaced by kept-covering-proof or B's reproduction in proof order; `n` of `--pairs` defined once beside the pair routing it counts; mixed-list, inseparable-item and in-flight sentences added); merge-exit bullets rewritten (leaf-caused pairs are B's, `--pairs <n>` on the inconsistent-red return and the leaf-caused check.fix handoff); finish line carries `--pairs <n>` on both non-direct exits, `failed` unchanged, direct lines unchanged.
- `docs/guide/09-lifecycle.md` — criterion 5: the `Handed to A` pair bullet deleted, the two exception bullets kept.
- `docs/guide/10-merging.md` — criterion 5: outcome 2's "(for example, needing both code and test edits)" dropped; outcome 3's literal command now shows `akrogon phase <slug> merge --slot B --pairs 0`.

No test file was added or changed (standing-design interpretation in design.md: no test pins skill or guide text; proof is the recorded inventory run plus reading), so no `Test-Change:` trailer applies. No `AREA.md` change: `skills/AREA.md` describes repair in general terms and stays true (plan.md `## Doc surface affected`).

## Commands run and results

- `akrogon run-check --name inventory-pair-phrases -- sh -c 'grep -rn -E "B routes before any edit|did not write or change|code-plus-proof|needing both code and test|changing both product code and the proof" skills/ docs/ ...'` — post-edit inventory on the worktree content of head 51d6ef0b: `check inventory-pair-phrases: 0 /home/ivan/Work/infra/akrogon/issues/open/pair-repair/pair-repair-rule/implementation/check-inventory-pair-phrases-1796644872046-3995103.log`; zero hits (grep exit 1, no matches).
- `akrogon run-check --name inventory-pair-phrases-base -- sh -c 'for f in $(git ls-tree -r --name-only e38917ba skills docs | grep -v ^docs/pictures/); do git show e38917ba:$f | grep -Hn -E ...'` — baseline inventory of the same phrases at base e38917ba: `check inventory-pair-phrases-base: 0 /home/ivan/Work/infra/akrogon/issues/open/pair-repair/pair-repair-rule/implementation/check-inventory-pair-phrases-base-1796644899893-3996061.log`; 4 hits (listed with dispositions below).
- `akrogon run-check --name targeted-prose-tests -- sh -c 'bun test --timeout=120000 tests/lessons.test.ts tests/docs-pictures.test.ts tests/docs-links.test.ts tests/hold-retired.test.ts --no-isolate'` on the edited content: `check targeted-prose-tests: 0 .../check-targeted-prose-tests-1796644948878-3997992.log` — 37 tests, 1044 expects, green in 632ms.
- `akrogon run-check --name targeted-run-units -- sh -c 'bun test --timeout=120000 tests/run-units.test.ts --test-name-pattern "skills name akrogon stop-run" --no-isolate'`: `check targeted-run-units: 0 .../check-targeted-run-units-1796644952083-3998802.log` — green.
- `akrogon verify` in the leaf worktree on committed head 51d6ef0be15f49bfaebb64c7bc67e94f60c0cb9f: setup 0, format 0, typecheck 0, test 0, `verify leaf 51d6ef0be15f49bfaebb64c7bc67e94f60c0cb9f: green` — the leaf green receipt. Logs: check-setup-1796644993489-4000650.log, check-format-1796644996830-4000650.log, check-typecheck-1796644999807-4000650.log, check-test-1796645129395-4000650.log under this folder. Wall time: about 2 minutes 16 seconds end to end (setup start 1796644993489ms to test receipt 1796645129395ms).

## Proof results per done-criterion

Criteria 1-5 and 7 are reading proofs (plan.md `## Proof forms per criterion`); the reviewing seat checks them against the final diff. Criterion 6 is the recorded inventory runs above. What the leaf supplies:

### Criterion 1 — the `## check.repair` text

Read `skills/check-issue/SKILL.md` at head 51d6ef0b, `## check.repair` repair-split paragraph:

- Opening sentence kept verbatim: "B repairs every Fix except a change to a locked brief or design decision, a new or widened live action, and a recorded model choice."
- Acceptance: "A B code repair is accepted by a kept proof that already covers it, adding nothing, passing on the repaired head; otherwise it is accepted by B's reproduction from the Fix's realistic source, red on the head before the repair and green after, taking standing-design's proof order (a recorded red/green run first, then a step in a kept small test, then a new test file last). Then come the leaf receipt and the land: the `Test-Change:` trailer and frozen-citation gates are unchanged."
- Correction on changed code: "B may correct an existing test on code B changed in this leaf under the same correction evidence." with the existing evidence sentences unchanged (cited source, old run red, deliberate break) and "B never deletes a case, skips or filters a test, or widens what an assertion accepts beyond the cited source."
- Mixed list and inseparable item: "A pure pair Fix is B's, never handed to A; in a mixed list B repairs the pair part and hands the remaining exceptions to A in one list, while an item that cannot be separated from a recorded model choice or a live-action grant goes to A whole."
- Sourceless unchanged: "A correction with no such source goes under `Handed to A`."
- In-flight: "A `Handed to A` list written before the release carrying this rule is finished unchanged: the new rule applies to findings classified after it."

### Criterion 2 — the seven sentences

Each is deleted or rewritten; cross-check the dispositions in criterion 6 below: (i) "B routes before any edit" — deleted at both occurrences; (ii) the pair part of the correction condition — deleted, the condition rewritten to plain "are B's" plus the changed-code correction sentence; (iii) the pair route in the live-proof clause — deleted, the clause now ends at the fresh-call rule and pairs take the new acceptance; (iv) "accepted only by a proof B did not write or change in this leaf" — replaced by the new acceptance sentence; (v) the merge-exit lines sending a leaf-caused pair to A — rewritten so leaf-caused pairs stay with B; (vi) "besides that reproduction test, B changes or adds a test in repair only under the correction rule above" — rewritten to "besides it B writes or changes a test in repair only under the correction rule above" with the reproduction named the acceptance evidence; (vii) the review-time echo — rewritten per criterion 3.

### Criterion 3 — routing at review

The rewritten echo reads: B classifies each Fix under the repair split before routing; the direct `check.review -> check.fix` move is taken only when B is the sole required reviewer of a non-direct leaf and every Fix, including an inseparable item, meets one of the three exceptions; when any B-owned Fix remains the leaf keeps the check.review to check.repair path; the sourceless correction does not qualify the direct move. Consistency read against `src/phase.ts` `pairMove`: `--pairs` is required only on explicit `--slot B` exits of a non-direct leaf from check.repair to merge or check.fix and refused everywhere else, so the review-time direct move (`check.review -> check.fix --verdict fix`) carries no `--pairs` and needs none — the text never asks for one there.

### Criterion 4 — `--pairs <n>` on every non-direct exit

- Finish line: "Finish on a non-direct leaf with `akrogon phase <slug> merge --slot B --pairs <n>` when nothing is handed to A and no operator action is open, or `akrogon phase <slug> check.fix --slot B --pairs <n>` when any `Handed to A` item remains; `n` counts this visit's pairs as the repair split above defines, an explicit 0 when there are none, `failed` keeps only `--reason`, and direct-leaf lines are unchanged."
- Inconsistent-red return: "return it unchanged with `akrogon phase <slug> merge --slot B --pairs <n>` on a non-direct leaf, on a repeated red too; a leaf returned unchanged passes 0, and `n` otherwise counts this visit's pairs."
- Leaf-caused check.fix handoff: covered by the same finish line; the merge-exit bullet routes only exception repairs there, so the exit is the finish line's check.fix form.
- `n` definition, once, in the repair-split paragraph (D1/D2): "A Fix where B changed product code and also wrote or changed the proof that accepts it — a reproduction, a recorded run, an added case or a corrected test — is a pair, counted once per such Fix as the `n` of this visit's `--pairs` exits; a pure proof correction with no product-code change is not a pair, and the count is an explicit 0 when there are none."
- `failed` exit text untouched: it keeps `--reason` only. Direct-leaf lines untouched: no direct move mentions `--pairs`. Consistent with `docs/reference/state-and-phases.md` line 33 and `src/phase.ts` 544-547 (read-only consistency; both owned by pair-repair-switch and unedited here).

### Criterion 5 — guide edits

- `docs/guide/09-lifecycle.md`: the `Handed to A` bullet list now holds exactly two bullets (locked-decision/live-action and recorded model choice); the pair bullet is gone. No heading added, removed or renamed.
- `docs/guide/10-merging.md`: outcome 2 drops the pair example; outcome 3's literal command reads `akrogon phase <slug> merge --slot B --pairs 0`.
- `tests/docs-pictures.test.ts` green above: `sections(..., BUILD_PAGES).length` still exactly 14, every section still embeds its picture.

### Criterion 6 — inventory of the retired phrases

Recorded runs: `check inventory-pair-phrases-base: 0 .../check-inventory-pair-phrases-base-1796644899893-3996061.log` (baseline at e38917ba) and `check inventory-pair-phrases: 0 .../check-inventory-pair-phrases-1796644872046-3995103.log` (post-edit). Baseline hits with a disposition per hit:

1. `skills/check-issue/SKILL.md:77` — echo line holding "B routes before any edit" and "code-plus-proof pair". Disposition: rewritten per criterion 3; both phrases retired.
2. `skills/check-issue/SKILL.md:87` — repair-split line holding "B routes before any edit" (routing sentence), "did not write or change" (acceptance clause) and the pair part of the correction condition. Disposition: routing sentence deleted; acceptance clause replaced per criterion 1; correction condition rewritten per criterion 2.
3. `docs/guide/09-lifecycle.md:162` — `Handed to A` bullet holding "changing both product code and the proof". Disposition: bullet deleted per criterion 5.
4. `docs/guide/10-merging.md:85` — merge outcome 2 holding "needing both code and test". Disposition: example dropped per criterion 5.

Post-edit inventory: zero hits of any of the five phrases under `skills/` and `docs/` (grep exit 1). The phrases remain quoted inside this report and the brief, which live under `issues/` in the registered checkout, outside the inventoried trees.

### Criterion 7 — six traces

Each trace names the text the acting seat reads from `skills/check-issue/SKILL.md` at head 51d6ef0b (and `skills/chart-issues/SKILL.md` for (d)) and the move it ends with.

- (a) One pure pair Fix. B in check.repair reads the repair split: "A pure pair Fix is B's, never handed to A". B repairs it with its reproduction red-before/green-after, counts it in `n` ("a reproduction ... is a pair, counted once per such Fix"), ends with `akrogon phase <slug> merge --slot B --pairs 1` when nothing is handed to A.
- (b) A pair plus a locked-design change. Same paragraph: "in a mixed list B repairs the pair part and hands the remaining exceptions to A in one list". B repairs the pair, writes the locked-design Fix under `Handed to A` (one line with the exception it meets), ends with `akrogon phase <slug> check.fix --slot B --pairs 1`.
- (c) A leaf-caused merge red needing code and test. B in check.repair on a `red` merge exit reads the third bullet: "every other leaf-caused failure is repaired under the repair split, a leaf-caused pair included". B repairs the pair under the acceptance rule, runs `akrogon verify` for the receipt, ends with the finish line's `akrogon phase <slug> merge --slot B --pairs 1`.
- (d) A direct leaf with a pair. The acting seat is the chart door as A, reading chart-issues' `## Direct route` step 4: "On `fix`, the door moves from `check.repair` with `akrogon phase <slug> check.fix --slot A`, repairs with the implement-issue `check.fix` form and returns the leaf to review." The finish line's "direct-leaf lines are unchanged" applies: no `--pairs` appears on the door's move, and `src/phase.ts` refuses the flag there. The door repairs the pair in check.fix and returns the leaf to check.review for B's re-check.
- (e) A pair whose reproduction is a recorded run, not a test. Updated in check.repair at 353acaae: B reads the acceptance sentence's recorded-run-first proof order, the count sentence listing a recorded run as a pair proof form, and the behavior-Fix paragraph: "a recorded run or unchanged covering proof needs no separate reproduction commit". B keeps the realistic-source reproduction red before and green after through run-check, commits the product fix, and cites both outputs in review-B.md. With this one pair repaired, B runs verify on the committed head and exits with `akrogon phase <slug> merge --slot B --pairs 1`. If an unchanged kept proof already covers the repair and B writes or changes no accepting proof, B adds no proof commit and this Fix contributes zero to the visit's pair count. Only a reproduction that adds or changes a committed proof needs its own commit before the fix, with any required Test-Change trailer; those gates remain unchanged.
- (f) A `Handed to A` list written before the release. B reads: "A `Handed to A` list written before the release carrying this rule is finished unchanged: the new rule applies to findings classified after it." B leaves the list as written, hands it to A (or A is already repairing it), and only findings classified after the release take the new rule. If B itself made pair repairs in this visit they still count in `n`; a visit with no repairs exits `--pairs 0`.

## Known limitations and unverified criteria

- No limitation known. All seven criteria are reading or inventory proofs as planned; no behavioral test exists or was added by design. The review-time echo and exit lines were consistency-checked against `src/phase.ts` and `docs/reference/state-and-phases.md` by reading only (both are pair-repair-switch's surfaces, unedited here).
- Guide pictures: checked for pair-routing content; every `pair` hit inside `docs/pictures/*.svg` is a substring of "repairs"/"repaired"/"paired", and the visible labels ("all repaired", "Handed to A") stay true under the new rule, so no picture changes (plan.md Implementation notes).

## check.repair outcome — 2026-12-07

Before: 51d6ef0be15f49bfaebb64c7bc67e94f60c0cb9f. After: 353acaae782d48e9a9f495b1084d179a3ea28603. Base unchanged at e38917ba20c7eafb2b720ec9e4838605f913792a.

- F1, f7c62858: the normal repair exit in guide page 09 now carries `--pairs <n>`, using this visit's count and explicit zero when none.
- F2, 353acaae: the skill requires a reproduction commit only when adding or changing a committed proof. A recorded run or unchanged covering proof needs no separate reproduction commit. Required trailers and frozen-citation gates remain. Trace (e) above now reads the corrected paragraph through the run-only pair exit.

Before/after quotations and reading proof are in review-B.md. No test file, fixture, command implementation, or locked decision changed. All seven criteria were rechecked against the repaired text, retaining the original base inventory and its dispositions.

Criterion 6's final inventory was rerun on repaired head using the five phrases and the command recorded in review-B.md: `check inventory-pair-phrases-repair: 0 /home/ivan/Work/infra/akrogon/issues/open/pair-repair/pair-repair-rule/implementation/check-inventory-pair-phrases-repair-1796645406466-186051.log`. Read-back output: `No retired phrase hits`.

`akrogon verify` on committed head 353acaae782d48e9a9f495b1084d179a3ea28603 exited 0 and printed `verify leaf 353acaae782d48e9a9f495b1084d179a3ea28603: green`. Wall time: about 2 minutes 17 seconds. Setup, format, typecheck and test all returned 0. Logs under implementation/: check-setup-1796645411140-186519.log, check-format-1796645414417-186519.log, check-typecheck-1796645417458-186519.log, check-test-1796645547836-186519.log. The full suite includes the planned targeted checks and reports 1671 pass, 0 fail, 17610 expectations across 114 files in 130.21 seconds. The logs were read back with akrogon log.

No open finding or unverified criterion remains. No paid launch was made. Both repairs are text corrections, so this visit's pair count is 0.
