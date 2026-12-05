# Design to implementation, slot B

Source: the warm and fresh run-3 leaves and slot A sessions, medians over 10 cases. Script: `/tmp/claude-1000/s/637162472956/scratchpad/seg.py`.

## What the plan repeats

- F1. Not the design's words: 4-word overlap of `plan.md` with brief plus design is 1-2%. A fresh plan is 2,822 words against 443 (brief) and 308 (design). It restates the criteria and writes the code in prose: 8.5 decisions a plan at about 106 words each. Fresh docs `plan.md:5-6` describe `del` and `rename` call by call.
- F2. 16.0 minutes pass before the first test file is written, in both arms. Three turns over two minutes take 12.8-14.2 of them and 22k of the plan's 43-47k output tokens. Writing tests takes 3.0-4.6 minutes, writing `plan.md` 3.2-3.3 minutes and 5.5-6.5k output.
- F3. All 10 designs fix the tests at the boundary (`D-tests`), and the criteria state literal output (docs `brief.md:13-19`). Tests need only the brief.
- F4. The reset costs 2.5 minutes: fresh takes 9 turns and 2.3 minutes before its first edit, warm 3 and 0.4. Implement is 5.4 against 2.9 minutes at about equal cost (181-354k against 158-358k units).

## Three ways

- W1. Test phase, not plan phase. Session 1 reads brief, design and the existing test file, writes the criterion tests at the design's boundary with the criterion number in each title, shows them red once, commits, and lists what the tests had to assume beyond the brief (the Q8 gap list). No `plan.md`, no steps, no implementation decisions. Fresh session 2 makes those once, in code.
  - Removes: all `plan.md` writing (F2) and the implementation thinking inside the 13 long minutes. Size is low confidence: about 30% of planning thought sits outside test design, proofs and process (speed-map-B T5).
  - Guard: nothing reviews plan decisions before code today, so none is lost. B reviews code and gap list. Test titles replace the criterion → test map.
  - Could break: a design that leaves an interface open (docs has one `Open for the plan:` line) gives no boundary to test. Rule: what shows in behaviour goes on the gap list, the rest session 2 decides. Session 2 may run past 5.4 minutes.
  - Proof: rerun the 10 cases, arms O1 and W1, two models: hidden failures, confirmed defects at first review, cost units, minutes.
- W2. One session, reset only at review. Already measured as warm: it removes F4 and 12% of cost, but was not faster to review end (39.6 against 37.7 minutes) and scored lower (10 against 8 Fixes, 2 against 4 clean, `forks/trial.md` run-3 table). Reject: quality ranks first.
- W3. Independent tests in parallel. Under W1, tests and code each depend only on brief and design, so B can write the tests while A implements, neither reading the other. A red afterwards is a defect or a brief gap.
  - Removes: the serial wait. Tokens rise by one more read of the code.
  - Quality: this is what the hidden suite did. Brief-derived tests by a non-implementer caught both docs misses that plan-derived tests and B passed.
  - Could break: reconcile rounds, a blocked B stalling the leaf, A without a red-first loop.
  - Proof: a third arm in the same rerun.

Not proposed: the door writing tests. It has the longest context and cannot show a test red.

## Build

W1. O1 is not yet the best: its "ordered steps with files" still has session 1 design the implementation, which session 2 then does again in code. W3 is better more than faster. Try it after W1 holds.
