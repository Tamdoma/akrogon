# What decides a repair: the thing or its label

## Question

### Q1 · What does B confirm from slot C's review?
Research: `better-than-training` · skills/check-issue/repair.md `## check.repair`, all 11 `review-C.md` files in the akrogon and frelm repos and the `review-B.md` beside each, read 2026-12-24 · repair.md has B check C's Fixes and forbids repairing C's Nits. 9 of the 11 reviews hold Nits. Four Nits named a fault that is a Fix by the rules: harden-phase N2 (reproduced as Tamdoma/akrogon#229) and N3 (B's own F3), frelm a-stopped-go-live-runs-again N1 (B's own F2), frelm a-new-website-gets-through N1 (B's own F4). B had found three of them itself. N2 was lost · the fault is C's label, so the question became what B judges by.
- O1. Every finding, Fix or Nit, on the code and by the Fix rules of `## check.review`. Reason: one definition, used by the seat that repairs. Cost: B checks one to four more findings per leaf.
- O2. Only Nits that name one of the listed harms. Cost: a second rule beside the Fix rules, and Nits about false documentation or an unmet criterion stay out.

### Q2 · What about C's Nits when nobody votes `fix`?
Research: `better-than-training` · the same 11 leaves, first verdicts · in ten of them B or C voted `fix`, so repair opened. In the eleventh both were `ready` and C had no Nits · showed that a new step would have changed nothing so far.
- O1. No new step. `attack-issue` says that a probe and a reading confirm equally and neither decides the label, since N2 was a Nit with the note "Read, not probed". Cost: a mislabelled Nit on a leaf without any Fix would still land.
- O2. B reads C's review before every merge. Cost: one more step on every leaf.

### Q3 · Where does the keep reason of an added test live?
Research: `better-than-training` · standing-design.md keep rule, plan-issue, implement-issue (two places), check-issue (two places), docs/guide/09-lifecycle.md Planning, `requireTestChangeCitations` in src/phase.ts, read 2026-12-24 · the full reason is asked for twice, and the command checks only that a trailer names the path. The two-place rule was A's pick in issues/chart/test-keep-reason (2026-12-07), not an operator answer · added removing the duplicate as an option.
- O1. In `plan.md` only (`review-B.md` for B's own test). The trailer keeps a short source and reason. Reason: one text to judge, so two texts cannot disagree. Cost: `plan.md` is not in Git, so once a leaf's folder is pruned only the short reason in the commit is left. No rule reads the full reason after the leaf's review.
- O2. Keep both. An incomplete trailer is corrected and is never a reason to remove a test. Cost: one more rule on top of the duplicate.

### Q4 · What happens to the three harden tests?
Research: `better-than-training` · tests/ at cf1a567c, harden-phase plan.md and review-B.md F10, and scratch runs · no kept test configures a slot D or reaches `harden`. The three plan reasons are complete, and F10 names no other ground · made it a question of undoing the wrong decision.
- O1. Put them back, with the strip step corrected. Reason: they meet the keep rule. Cost: 160 lines and about 4 seconds of suite time.
- O2. Put them back as they were. Cost: the strip step passes when the automatic retry is gone.
- O3. Leave them out. Cost: a later change can break entry, strip or drop with the suite green.

### Q5 · How many leaves?
Research: `better-than-training` · the trial diffs · one rule change and its undoing.
- O1. One standalone leaf in akrogon. Cost: none seen.

### Carries

- Session locks: [signposts](signposts.md).

## Findings

Map batch: issues/chart/stalled-next-pass/slots/merged/map.md, points P10 to P14 and `## Rebuttal outcomes`, rebuttal in slots/map-rebuttal-B.md there.

- Seat B on R-Q3: the same rule stands in docs/guide/09-lifecycle.md. Carried.
- Seat B on R-Q4: the strip step accepts an absent batch, and its helper starts the next pass itself, so a missing automatic retry passes. Confirmed by a run and corrected. With that, B's ground against restoring is gone. Its other point, that repairing the rule does not require the three tests, stays as dissent.
- Seat B on the criteria: replay the reported deletion, a missing path and a named existing test. Carried as cases the reviewer reads.
- Which findings of C are never repaired came from the leaf design of attacker-seat, not from an operator answer. The operator's answer there was to ship slot C.
- harden-pages shows the rule at work a second time: C's N1 and N2 there say that a page the leaf wrote is false, and that leaf landed at 0b6a3e0f.
- Leaf review 1 (seat B): a saved attempt does not prove a launch, the invented batch skips `restackedHarden`, and the restoring commit is still judged under the installed rule. All three taken, see slots/merged/leaf-review-1.md.

## Charting proofs

All 2026-12-24, local user, scratch clones of cf1a567c (src/, tests/ and skills/ are the same at 0b6a3e0f), free, nothing left outside the scratch folder. Test command: `bun test ./tests/merge-red-exit.test.ts -t harden`.

- The three removed steps, restored with the strip step corrected twice (`direct/trial-tests.diff`): 3 pass, 0 fail (`direct/restored-tests-green.log`), and the strip step passes in one more run beside it. The first correction had passed eight repeats.
- Five breaks of the real code (`direct/breaks.diff`), one at a time. No entry into `harden`: entry step red. No wake after a strip: strip step red. The retry saved but not launched: strip step red. Any commit past the entry head counted as D's: strip step red at the landing after `b-fix`. No reset at a drop: drop step red (`direct/break-*.log`). The other 27 tests of the file stay green under each (`direct/break-*-kept.log`).
- The strip step as it was before 16167945 passes with the wake removed (`direct/break-k2old.log`).
- Trial of the texts on 0b6a3e0f (`direct/trial-text.diff`): 9 files, 15 lines changed. tests/docs-links, hold-retired and review-seats: 31 pass, 0 fail.
- Limits: no model session was run on the new texts. That a seat follows them stays unproven until the next reviews. The kept tests were run under the breaks for this one file. For the rest of the suite the ground is the search: no other test names `harden` or sets `slots.d`.

## Taken

A's picks (full autopilot), 2026-12-24:
- Q1: O1. Signposts 1a and 3a, one rule where the seat acts. Rejected O2, because a second list beside the Fix rules would drift from them.
- Q2: O1. Signpost 3a, no new review step, and no such case in the sample. Rejected O2.
- Q3: O1. Signposts 2a and 3a, remove the duplicate that caused the wrong decision. Rejected O2.
- Q4: O1. Signpost 1a: the deletion was the wrong decision, and nothing else in the suite covers these three. Rejected O2 and O3.
- Q5: O1. Standing value simplicity.

Binding for the leaf:
- In `check.repair` B checks every finding of `review-C.md` on the code, Fix and Nit alike, and judges it by the Fix rules of check-issue `## check.review`, never by C's label. B records in `review-B.md` which it took as a Fix and, in one line with the reason, which it did not. Only what B took is repaired, handed to A or opened again.
- `attack-issue` says that a probe and a reading confirm a finding equally and that neither decides between Fix and Nit.
- When nobody votes `fix`, nothing changes: repair does not open.
- The full keep reason is written in one place, `plan.md` beside the criterion, or `review-B.md` for B's own test. The `Test-Change:` trailer keeps `<exact path> <source and reason>` as the command asks today, and no text asks for the full keep reason there.
- The bar for a keep reason stays: blank, generic or missing one of its three parts in `plan.md`, or a named kept test that already catches the failure, is a Fix, and B removes the addition as today.
- The three harden steps removed in 16167945 come back to `tests/merge-red-exit.test.ts`. The strip step now also demands that the retry was launched by itself before the test runs any other pass, and its later red landing uses a batch the command built from B's repair commit.
