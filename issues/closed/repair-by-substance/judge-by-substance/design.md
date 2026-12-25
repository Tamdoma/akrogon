# Design: judge-by-substance

## Binding decisions, verbatim

From issues/chart/stalled-next-pass/forks/signposts.md `## Taken` (A's picks, not operator words, Full autopilot, 2026-12-24):

- Q1: a. The operator's order. Avoids the trap of a faster pass that skips owed work. Rejected b.
- Q2: a. Avoids the trap of a cache that hides the repeat and serves old state. Rejected b.
- Q3: a. Avoids the trap of one more rule on top of a contradiction. Rejected b.
- Q4: a. The harm that happens today goes first. Rejected b.

Where Q1 a: no lost work and no wrong decision, then the fewest moving parts, then time to the next prompt. Q2 a: remove the repeated or wrong step itself, and add a cache, state, check or step only when removal cannot reach the fault. Q3 a: one rule in the place where the seat acts, the text does not grow, no new review step, no check of wording. Q4 is the order of the session's charts and does not bind this leaf.

From issues/chart/repair-by-substance/forks/what-decides.md `## Taken`:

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

Where Q1 O1: B judges every finding of C by the Fix rules. O2 was only Nits that name one of the listed harms. Q2 O1: no new step when nobody votes `fix`. O2 was that B reads C's review before every merge. Q3 O1: the full keep reason lives in `plan.md` only. O2 was to keep both places and correct an incomplete trailer. Q4 O1: the three harden steps come back with the strip step corrected. O2 was to restore them as they were, O3 to leave them out. Q5 O1: one standalone leaf.

/home/ivan/.akrogon/releases/0b6a3e0fda73f25b0dc74ed1d410e165a8ec418d/skills/chart-issues/assets/standing-design.md

Interpretation for this leaf: criteria 1 to 5 are about instruction text. No test checks prose, and no paid session is run for them. The reviewing seat reads the text against the named recorded cases. Criterion 6 is mechanical: the restored steps are the kept proof, because no kept test reaches these boundaries, and each is shown red under one deliberate break of the real code. Their keep reasons go into this leaf's `plan.md`. This leaf itself is still built and reviewed under the installed skills, which ask for the full reason in both places until this change is released. So the commit that restores the steps also carries, for each step, all three parts of its keep reason in `Test-Change:` lines in the last paragraph of its message, where Git reads all of them. That holds for this one commit and is not a rule the new text states.

## Held disagreements

- Not a decision, the decision stands. Against Q4 O1. Fact: repairing the rule does not require putting the three tests back. Consequence named: 160 lines of test the rule change itself does not need. Raised by seat B (chart stalled-next-pass, batch map-rebuttal). State: decided by A under autopilot on 2026-12-24. Ground: the deletion was the wrong decision this chart undoes, and a search and four breaks show that nothing else in the suite covers the three boundaries.

## Leaf architecture

- Owned text, by the rule each place states:
  - What B does with C's findings: `skills/check-issue/repair.md` `## check.repair`, second paragraph. `skills/attack-issue/SKILL.md` `## check.review` (how a finding is confirmed) and its last line (what B does with C's findings).
  - Home of the keep reason: the compact line beginning "A recorded run is a run the leaf itself makes", which stands word for word in `skills/plan-issue/SKILL.md`, `skills/implement-issue/SKILL.md` and `skills/check-issue/SKILL.md`, and the keep rule in `skills/chart-issues/assets/standing-design.md`. Further mentions: plan-issue on the commit that adds a case or file, implement-issue "Tests are locked after planning", check-issue on listing the trailers and on when an added case is a Fix.
  - Pages: `docs/guide/09-lifecycle.md` (Planning, Initial review), `docs/reference/skills.md`, `docs/reference/files.md`.
- Trial that covered these places: issues/chart/repair-by-substance/direct/trial-text.diff in the registered checkout. A local reference, not a contract.
- What relies on the changed text:
  - `repair.md` lets B remove an added test only when it "is a Fix under the keep-rule bar of `## check.review`". The bar has to name `plan.md` (`review-B.md` for B's own test) as the place it judges, so a trailer alone can no longer make such a Fix.
  - `repair.md` sends "every Fix" to repair. A Nit of C that B takes becomes a Fix in `review-B.md` and falls under the same repair, evidence and hand-over rules. No separate path.
  - check-issue `## check.review` keeps B from reading `review-C.md` during the review and leaves that file out of the routing to `check.fix`. Both stay.
  - The definition of a Nit ("B writes it down and nobody repairs it") stays: it speaks of what the finding is, not of who labelled it.
- The command does not change. `requireTestChangeCitations` and `requireFrozenCitations` in `src/phase.ts` ask for a trailer that names the path and never read a keep reason. A missing trailer is still refused, and `repair.md` already says how it is added.
- Tests: `tests/merge-red-exit.test.ts` gets back the helper `addSlotD` and the steps "harden entry", "harden strip" and "harden drop" from the parent of 16167945. The strip step changes in two places. After the first red landing the launch log (`landLaunches`) has to show the land run of the new attempt before any other pass runs, and the test lands that same attempt: a saved attempt alone does not prove a launch, and `claimed` starts a pass itself. The later red landing has to use the batch that a normal pass builds from the leaf after `b-fix`, because `restackedHarden` in `src/batch.ts` decides there whether a commit may be stripped, and an invented batch skips it. Working version: issues/chart/repair-by-substance/direct/trial-tests.diff. The breaks used at charting: direct/breaks.diff there.
- Outside this leaf: what the guide says about `harden` itself is not part of this leaf. The fix of N2 itself belongs to leaf setup-failure-drop. How a leaf is dispatched belongs to one-visit-per-leaf. The harden-issue skill, merge-issue and the watcher's brief ask only for source and reason and stay as they are.
- Old records are not rewritten: the closed leaves, charts and lessons that quote the old rule stay.
- Recorded cases for criteria 1 and 4: `review-C.md`, `review-B.md` and `plan.md` in issues/closed/harden/harden-step/harden-phase/ of the registered checkout.
- Dependencies: none. The `harden` step and its guide pages are on main at 0b6a3e0f.
