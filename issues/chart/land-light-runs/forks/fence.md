# Fork: fence

## Question

Which runs may start while another attempt's land holds the repo, and how many at once?

## Options

- 1a Entry-point fence (B S3, A S1 corrected): heavy waits as today: every run akrogon verify starts (setup, checks, merge_checks, rerun; marked by verify's internal caller, not a name), names in `full`, and run-check argv equal to a config form (the existing three-form compare in run-check.ts `runCheck`, extended to `checks`). Every other run-check run passes a live hold. A heavy child never inherits a light parent's pass: a nested `akrogon verify` or `full` run under a light run waits for the hold (admission.ts `nested`) (B M4, C, D). At most 3 runs of a repo pass holds at once, counting every live root that passed any hold and still has populated units, including ones left from an earlier land (D F3); a fourth waits in arrival order.
- 1b 1a plus a repo `heavy:` list of known lanes (C K2).
- 1c Exact-argv allowlist, empty = today (D K3).

## Taken

A's pick under Semi-autopilot, 2026-12-06: 1a.

Reason: names and argv do not identify heavy work here (10,479 names in 13,199 framework runs; live 12-06 waiters `bash -c "bun run framework:core-lane-b | ..."` and `python -c "... subprocess ..."` match no list; an argv matcher was dropped after two Fixes, host-run-load-names). A list adds upkeep and still leaks, so safety must come from the load test and the cap whether a list exists or not (B). 1c recovers an unmeasured, likely small share of the wait (D concedes it is unmeasured). The cap of 3 is the tested level and bounds io fan-out, which no delegated cgroup controller bounds here (C, D; B accepts a cap when no group placement exists). Rejected: 1b (upkeep, leaks), 1c (little gain, operator-reviewed list per repo). Standing dissent: C prefers 1b; D prefers 1c, or cut.

Correction 2026-12-06 (A's, after the final-shape check slots/final-check-B.md, -C.md, -D.md):
- A run that passes a hold is marked in the same locked write that flips its record live (`awaitTurn`); `lineRuns` keeps marked records; the cap counts marked records by `ownLive` (writer live or units populated), so a run between promotion and guard start already holds its place (B C1-C2, C, D F4). Marked runs show in `akrogon status`'s run line.
- Waiting light runs promote oldest first; a run of the holding attempt never takes or waits for a place (C).
- A `checks` form match marks the run heavy (waits), never refuses it; only `merge_checks` keeps the refusal (B C3, C).
- The record carries the pass mark; `nested` lets a child skip admission only under a parent that may run it, so a heavy child (a verify pass, `checks`/`merge_checks` form, `full`) of a marked light parent goes through admission and waits; the parent keeps its place meanwhile, which at worst equals today's rule and cannot deadlock (B C4-C5, C).
