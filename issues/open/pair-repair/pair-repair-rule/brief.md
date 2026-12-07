# Brief: pair-repair-rule

## What

check-issue tells B, in a repo whose `akrogon config` prints `pair_repair: true`, to repair code-plus-proof pairs itself in check.repair instead of handing them to A. While the key is false or not printed, every seat reads today's rule (B).

Owned files:
- `skills/check-issue/SKILL.md`
- `docs/guide/09-lifecycle.md`
- `docs/guide/10-merging.md`

What changes:
- `## check.repair` keeps its opening sentence "B repairs every Fix except ...". One switch sentence says that, with the key true, the pair sentences listed in criterion 2 do not apply and the acceptance in criterion 1 replaces them (B).
- With the key true, B's `check.repair` exits of a non-direct leaf pass `--pairs <n>`. The flag, its refusals and the key are built by the sibling leaf `pair-repair-switch`.

## Why

Operator 2026-12-06: "Would it be worth asking slot b itself to fix its stuff and retest it instead of returning back to slot a?"

Today a Fix that needs both product code and the proof accepting it goes to A in check.fix, then back to B for a re-check. That return is about 70% of A's trips.

A blind replay of 20 past pairs (forks/replay.md) scored B's repair 19 of 20 and A's first repair 19 of 20, both on A's own shipped tests. Under the operator's 2a bar, that gives B the pairs with no added reader. Akrogon runs the change first as the trial (signposts 5a).

## Done-criteria

Each criterion's decisions are the ones copied verbatim in design.md.

1. With the key true, `## check.repair` says:
   - Code-plus-proof pairs are B's. Only the three exceptions go to A: a locked brief or design change, a new or widened live action, and a recorded model choice.
   - A B code repair is accepted by a kept proof that already covers it, adding nothing. Otherwise it is accepted by B's reproduction from the Fix's realistic source, red on the head before the repair and green after. The form follows standing-design's proof order: a recorded red/green run first, a step in a kept small test next, a new test file last. Then the leaf receipt and land. `Test-Change:` and the frozen-citation gates are unchanged.
   - B may correct an existing test on code B changed in this leaf, with the existing evidence: the cited source, the old run red and a deliberate break. B never deletes a case, skips a test or widens an assertion beyond the source.
   - In a mixed list, B repairs the pair part and hands the remaining exceptions to A in one list. An item that cannot be separated from a recorded choice or grant goes to A whole.
   - A correction with no source stays under `Handed to A`.
   - A `Handed to A` list written before the key turned on is finished unchanged. The key applies only to findings classified after it (B,D).
2. With the key false or not printed, each sentence the rule-text decision lists still holds and is scoped to that case:
   - "B routes before any edit";
   - the correction condition "when the product code ... stays unchanged by B in this leaf";
   - the live-proof clause;
   - "accepted only by a proof B did not write or change in this leaf";
   - the merge-exit lines sending a leaf-caused cause to A;
   - "besides that reproduction test ...";
   - the review-time echo in `## check.review`.
3. Review-time routing in `## check.review` matches the key. With the key true, B classifies each Fix first. A `fix` verdict keeps the `check.review -> check.repair` path when at least one B-owned Fix remains. It takes the direct `check.review -> check.fix` move only when every Fix, including an inseparable item, meets one of the three exceptions (D).
4. With the key true on a non-direct leaf, every B exit from check.repair passes `--pairs <n>`:
   - the finish line;
   - the inconsistent-red return `merge --slot B`;
   - the leaf-caused `check.fix --slot B` hand-off.

   `n` counts the Fixes B repaired in this visit where B changed product code and also wrote or changed the proof that accepts it: a reproduction, a recorded run, an added case or a corrected test. It is an explicit 0 when there are none (B,C). `failed` keeps `--reason` only. With the key false or not printed, or on a direct leaf, the lines are unchanged.
5. Each of these states, in one reader sentence, that the pair exception applies only while `pair_repair` is false:
   - `docs/guide/09-lifecycle.md`'s `Handed to A` exception list;
   - `docs/guide/10-merging.md` outcome 2.

   `10-merging.md` outcome 3's literal `merge --slot B` shows `--pairs 0` when the key is true (C).
6. `implementation/report.md` holds one recorded `akrogon run-check` run listing every hit of these phrases under `skills/` and `docs/`, with a disposition per hit:
   - "B routes before any edit"
   - "did not write or change"
   - "code-plus-proof" (C)
   - "needing both code and test"
   - "changing both product code and the proof"
7. `implementation/report.md` traces, for each case below, the text the acting seat reads with the key true and with it false or not printed, and the move it ends with. The reviewing seat checks each trace at review (D).
   - (a) one pure pair Fix;
   - (b) a pair plus a locked-design change;
   - (c) a leaf-caused merge red needing code and test;
   - (d) a direct leaf with a pair, where the door repairs (B);
   - (e) a pair whose reproduction is a recorded run, not a test;
   - (f) a `Handed to A` list written before the switch (B,D).
