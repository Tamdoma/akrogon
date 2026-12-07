# Brief: pair-repair-rule

## What

check-issue tells B, in every repo, to repair code-plus-proof pairs itself in check.repair instead of handing them to A. Owned files: `skills/check-issue/SKILL.md`, `docs/guide/09-lifecycle.md`, `docs/guide/10-merging.md`.

- `## check.repair` keeps its opening sentence "B repairs every Fix except ...". The sentences that route a pair to A are deleted, and the acceptance in criterion 1 replaces them.
- B's `check.repair` exits of a non-direct leaf pass `--pairs <n>`. This leaf consumes the `--pairs` flag and its refusals from `pair-repair-switch`, which it is `blocked-by`: until that lands, the command refuses the flag as unknown.

## Why

Operator 2026-12-06: "Would it be worth asking slot b itself to fix its stuff and retest it instead of returning back to slot a?"

Operator 2026-12-07: "We'll run it everywhere immediately."

Today a Fix that needs both product code and the proof accepting it goes to A in check.fix, then back to B for a re-check. That return is about 70% of A's trips.

A blind replay of 20 past pairs (forks/replay.md) scored B's repair 19 of 20 and A's first repair 19 of 20, both on A's own shipped tests. Under the operator's 2a bar, that gives B the pairs with no added reader.

## Done-criteria

Each criterion's decisions are the ones copied verbatim in design.md.

1. `## check.repair` says:
   - Code-plus-proof pairs are B's. Only three kinds of Fix go to A: a locked brief or design change, a new or widened live action, and a recorded model choice.
   - A B code repair is accepted by a kept proof that already covers it, adding nothing. Otherwise it is accepted by B's reproduction from the Fix's realistic source, red on the head before the repair and green after. The reproduction takes standing-design's proof order: a recorded red/green run, then a step in a kept small test, then a new test file last. Then come the leaf receipt and the land. `Test-Change:` and the frozen-citation gates are unchanged.
   - B may correct an existing test on code B changed in this leaf. The existing evidence applies: a cited source, the old run red, and a deliberate break. B never deletes a case, skips a test or widens an assertion beyond the source.
   - In a mixed list, B repairs the pair part and hands the remaining exceptions to A in one list. An item that cannot be separated from a recorded choice or grant goes to A whole.
   - A correction with no source stays under `Handed to A`.
   - A `Handed to A` list written before this release is finished unchanged. The new rule applies to findings classified after it.
2. These sentences are deleted or rewritten to the rule in criterion 1:
   - "B routes before any edit";
   - the pair part of the correction condition "when the product code ... stays unchanged by B in this leaf";
   - the pair route in the live-proof clause;
   - "accepted only by a proof B did not write or change in this leaf";
   - the merge-exit lines sending a leaf-caused pair to A;
   - "besides that reproduction test ...";
   - the review-time echo in `## check.review`.
3. Routing at review in `## check.review`: B classifies each Fix first. A `fix` verdict keeps the `check.review -> check.repair` path when at least one B-owned Fix remains. It takes the direct `check.review -> check.fix` move only when every Fix, including an inseparable item, meets one of the three exceptions.
4. On a non-direct leaf, every B exit from check.repair passes `--pairs <n>`: the finish line, the inconsistent-red return `merge --slot B`, and the leaf-caused `check.fix --slot B` hand-off.
   - `n` is the number of Fixes B repaired in this visit where B changed product code and also wrote or changed the proof that accepts it: a reproduction, a recorded run, an added case or a corrected test. It is an explicit 0 when there are none.
   - `failed` keeps `--reason` only.
   - Direct-leaf lines are unchanged.
5. `docs/guide/09-lifecycle.md`'s `Handed to A` list and `docs/guide/10-merging.md` outcome 2 drop the pair exception. `10-merging.md` outcome 3's literal `merge --slot B` shows `--pairs 0`.
6. `implementation/report.md` holds one recorded `akrogon run-check` run listing every hit under `skills/` and `docs/` of these phrases, with a disposition per hit:
   - "B routes before any edit"
   - "did not write or change"
   - "code-plus-proof"
   - "needing both code and test"
   - "changing both product code and the proof"
7. For each case below, `implementation/report.md` traces the text the acting seat reads and the move it ends with. The reviewing seat checks each trace at review.
   - (a) one pure pair Fix;
   - (b) a pair plus a locked-design change;
   - (c) a leaf-caused merge red needing code and test;
   - (d) a direct leaf with a pair, where the door repairs;
   - (e) a pair whose reproduction is a recorded run, not a test;
   - (f) a `Handed to A` list written before the release.
