# Brief: harden-pages

## What

The guide, the reference, the pictures and the README say what `harden` is, when it runs, what happens with its work and how to turn it on, change its model or turn it off again. It describes the behaviour that `harden-phase` landed on main, which this leaf reads there: the phase, slot D, the config key `slots.d` and the skill `harden-issue`.

## Why

People and agents learn Akrogon from these pages. A page that still says a leaf goes from review straight to merge would be wrong as soon as someone sets a slot D. The operator asked for the documentation to be updated with the feature.

## Done-criteria

1. A person who reads only `docs/guide/` learns that `harden` runs by itself before the last leaf of an issue lands, that it runs once per issue, that it fixes only serious faults, that its runs took 10 to 20 minutes on five finished issues, and that the leaf lands as reviewed when it is dropped.
2. The same person finds which lines to put in which file to turn it on, to use another harness, model or effort for one repo, epic or issue, and that it is off when no file sets it: the line that turns it on is removed where it stands, no nearer file can switch it off.
3. Every sentence, table and picture in `docs/` and `README.md` that lists phases, slots, skills, seats of a leaf or `slots` keys, or says what follows a review or happens at a merge, is true with and without a slot D.
4. The reference pages match the code on main for the phase, its legal moves, slot D's state fields, the drop reasons and the time limit. They say what `akrogon stop` and `start` do to a leaf in `harden`, and that after a rollback to a release from before this change a repo stops working once one `harden` run is in its log, not only for the leaf in `harden`.
5. No page calls a certain model the model of slot D. A sample recipe is shown as a sample.
