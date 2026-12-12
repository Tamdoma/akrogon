# Brief: tie-test

## What

Under autopilot, before A decides a true tie by the standing values (the no-test route relabel-returns adds), A checks whether a quick objective test can settle it. If one can, A writes a tie block into the leaf design. The block fixes the options, the deciding check, the preferred option, the build order and the winner rule, and the builder follows it inside the leaf. The builder never decides a tie.

This leaf is blocked by relabel-returns and consumes its output: the batch and label vocabulary, the verified-ground rule, the tie boundary and the no-test route in `assets/autopilot.md`, and the autopilot state in shapes.md `## Held disagreements`.

## Why

The operator, 2026-12-12: the builder is an implementer workhorse model and never takes these decisions. A tie that a quick objective test can settle is settled by that test inside the leaf, without much added cost or time.

## Done-criteria

1. chart-issues `assets/autopilot.md` states the order before calling a tie: verified grounds; signposts, then standing values applied to a checked property; a deciding check runnable at charting against today's code. It states the tie-with-test route, which A takes before the no-test route. The door judges eligibility at charting: one small differing part behind a named shared boundary, and an existing quick local check that is not paid or live. It writes the tie block, with its build order chosen by "build the other option's slice only when its result can still change the winner". The reviewing seat reads this against autopilot-drops Taken Q2 and its correction. Door's criterion.
2. chart-issues `assets/shapes.md` `## Leaf files` gives the tie block's form in the design shape, present only when a tie needs it, and the state "set to the tie test in this leaf" in `## Held disagreements`, which the report resolves. The form holds every field autopilot-drops Taken Q2 and its correction list (the amount direction included), and these steps:
   - the leaf brief's winner done-criterion;
   - the planner's freeze of an option-neutral deciding check (a committed test, or a recorded-run script's content hash in `plan.md`), with no option-specific test planned;
   - the builder's steps. It commits the common work and runs the frozen check there as baseline evidence only. It builds each slice as its own commit on the common commit and repairs only inside the slice's named mechanism. It applies the winner rule to the built slices only, and keeps the winner on the common commit. For a pass-or-fail check, the other slice is built only when the preferred one fails with a wrong product result. For an amount comparison, both slices are built and the better passing amount in the named direction wins, with equal results keeping the preferred option. If a later change to the common work or the check's inputs voids the comparison, the seat that made the change reruns the rule before its next phase move.
   - the report's evidence for each built slice only: the dropped slice's hash, the kept slice's commit subject and decisive lines, one line on any switch, and a skipped slice recorded as not built and not disproved;
   - the reviewing seat's checks: each built slice read by hash or subject, the same frozen check and inputs on every built slice, each slice implementing its named mechanism, the rule yielding the kept option, a winner-only diff, and a wrong switch being a Fix.

   The reviewing seat reads this against autopilot-drops Taken Q2 and its correction. Door's criterion.
3. implement-issue `## implement` carries one sentence: when `design.md` holds a tie block, A builds the slices itself (never a worker) and follows the block's steps, deciding nothing the block leaves open. The reviewing seat reads this against autopilot-drops Taken Q2. Door's criterion.
