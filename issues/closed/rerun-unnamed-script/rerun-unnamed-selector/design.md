# Design: rerun-unnamed-selector

## Binding decisions, verbatim

### Rerun of an unnamed failure inside a describe (issues/chart/akrogon-speed/forks/rerun-unnamed.md)

A's pick under Semi-autopilot, 2026-12-06: 1a (fix in akrogon, not in the framework's rerun script), corrected the same day after the final-shape check (D R4, B, C): the failure name stays as today; only the rerun names file changes.

- `failures`, `timeouts`, `durations`, flaky and known-red keep today's names, `<describe> > (unnamed)` included.
- When the merge rerun writes its names file (src/verify.ts `commandRow`), a failure whose last ` > ` segment is `(unnamed)` and whose output line carried a script chain is written as `(unnamed) <last script of that chain>`, once per script; all other names are written as today. Open for the plan: how the scan hands the chain of each failing name to `commandRow` (src/flaky.ts `scanBunOutput` already holds it per title).
- The rerun comparison (`still`, `finalFailures`) keeps matching on the unchanged names.
- No change to the rerun gate, its cap or the framework script.

Correction 2026-12-06 (A's, after the leaf review; B, C, D):
- One title can fail under several scripts (`scanBunOutput` dedupes names with a Set): the scan hands each failing name the set of scripts it failed under, and the names file holds `(unnamed) <script>` for every such script, so a still-red script is never left out. (B,C,D)
- The names file holds each `(unnamed) <script>` line once, whether it came from a bare `(unnamed)` failure or a projected `<describe> > (unnamed)` one. (B,C)
- On a rescue the first leg's names sit in the row's `rerun.failures` (src/verify.ts `commandRow`); only a red second leg keeps top-level `failures`. (D)

Correction 2026-12-06 (A's, after the corrected-draft check slots/final-review-B.md, -C.md, -D.md, adopted as the check proposed it):
- Each criterion case stays within the unchanged rerun gate (at most 3 names): the mixed case splits into two runs. (B,C,D)
- A title that failed both on a chained line and on an unchained line gets its script selectors and its original title in the names file, so a green script alone cannot rescue the unchained failure. (D)
- The first leg's names are asserted in `rerun.failures`, which holds them whenever the rerun ran. (D)

Reason: akrogon writes the names the rerun script consumes; keeping identity unchanged avoids merging distinct failures in known-red (D), dropping them from flaky (B) and breaking the rerun comparison on the rerun's unchained output (C). Rejected 1b: a second reader of bun's describe format in the consumer repo.

### Scope (issues/chart/akrogon-speed/forks/scope.md)

A's pick 1a: four leaves. Not in this leaf: review-routing, suite-sleeps, read-batching decisions; wider rerun (K4) is Off route.

Standing design: /home/ivan/.claude/skills/chart-issues/assets/standing-design.md. A fixed bug: its reproduction (the crashing names file) is shown red before and green after, kept as the record; lasting checks join the existing verify rerun tests as steps on recorded bun output, no new test file unless the plan shows none fits. No outside call, no paid run; the framework script is not run by the tests (its acceptance of `(unnamed) <script>` is recorded in the fork's Charting proofs P3).

## Leaf architecture

- Owned: src/flaky.ts (`scanBunOutput`: expose, for each failing name, the set of scripts it failed under, without changing `names`) (B,C,D), src/verify.ts (`commandRow`: the names file content only).
- Unchanged consumers: `failureNames`, `nameless`/`named`, `knownRedReceipt`, `timeoutsFor`, `durationsFor`, src/flaky.ts `flips`; the rerun gate (`failures.length > 3`, `(no test name)`).
- Exclusions: the framework's .claude/hooks/scripts/rerun-named-failures.ts; akrogon's own rerun config; leaf-scope rerun.
