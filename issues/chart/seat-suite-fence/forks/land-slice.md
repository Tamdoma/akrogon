# Land slice source and the AKROGON_RUN_SLICE name (#191)

## Question

1. Where does a land leg get `akrogon-land.slice`, and what marks a land leg?
2. What happens to the `AKROGON_RUN_SLICE` env name: delete it, honour it only off the real state home, or also filter its value? On the real home, refuse loudly or ignore?

### Carries

- Signposts 3a (code with real harm, existing code point, prefer removal), 6a, 7a: forks/signposts.md.
- Consolidation row #191 and the seat-suite-fence carry (tests that set AKROGON_RUN_SLICE): issues/chart/lean-proofs/forks/consolidation.md.

## Findings

- `runSlice` src/scope.ts:18-24 honours any `*.slice`. Readers run-check.ts:435, verify.ts:1115, land.ts:185. Writer land.ts:46. Forwarded by verify.ts:1095 (A,B,C,D).
- Tests use the name as their real-unit seam: tests/run-units.test.ts:60-77 (about 27 sites, test slices under the running leaf's slice so a leaf stop takes them), tests/e2e/watch-tier.ts:224-261 and watch-consults-body.ts:237 (private AKROGON_HOME), tests/green-merge.test.ts:219-230 and :1049 (B,C,D; B R1).
- K1a delete (A, D): test units leave the leaf's slice and the e2e tiers lose their containment, so a second seam is needed (B R1, C R2).
- K1b real-home rule (B): every test and t126's L-arm recipe already run on a private home, so nothing else changes (B R2).
- K1c value filter (C): refuses `akrogon-land-t…` slices run-units derives inside akrogon's own land unless run-units.test.ts:66 changes (C map pitfall 2). C R1: scope.ts:10 compares with `resolve`, so a symlinked private home reaches the real home under K1b.
- D R1: K1b reuses a hash-uniqueness check as a permission. D prefers deletion.
- Marker: an explicit argument from `land()` through verify and the pass record (B i, D). A merge receipt is not a land: a hand `verify --attempt` and `verify --holder` must not get land weight (B, D). The marker joins `PassKey`/`samePass` (src/verify.ts:1175-1190) or a land can join a hand verify's pass in `akrogon.slice` (B R3, C R2). `readPassRecord` uses a strict schema (src/verify-pass.ts:24, :60-66) (C R2).
- Q-a: refuse loudly (B, C). Ignore (D).

## Taken

A's pick (semi-autopilot, 2026-12-06), signpost 3a and the evidence above:

1. The land slice comes from code. `land()` passes an explicit land marker through verify into the pass record, the pass unit's `--slice` and each check run's slice. land.ts:46's `--setenv=AKROGON_RUN_SLICE=…` is removed. The marker is part of `PassKey`/`samePass`, so a land never joins a non-land pass and the reverse. A hand `verify --attempt`, `verify --holder` and every `run-check` get no land slice. src/verify-pass.ts joins L1's files. Open for the plan: how the strict pass-record schema reads a record written by the release before or after the change.
2. K1b with loud refusal: `runSlice` refuses with a non-zero exit naming `AKROGON_RUN_SLICE` when the state home, resolved through `realpathSync` on both sides, is the real `~/.akrogon`. Off the real home it is honoured as today (the test seam). No value filter.

Reason: it removes the reported case (a seat on the real home taking land weight) with one condition beside an existing one, keeps the 27 run-units sites, the e2e tiers and t126's L-arm recipe working with no second seam, and the loud refusal matches `runSlice`'s existing throw on a bad value (B Q-a). The realpath comparison closes C's symlink route.

Rejected: K1a (breaks test-unit containment and needs a second seam, B R1, C R2). K1c (a value filter only binds private homes, where no harm is recorded, and turns akrogon's land red through run-units' `akrogon-land-t…` slices). Silent ignore (lands a run where the caller did not ask, B Q-a). `phase === 'merge'` or `scope === 'merge' && attempt` as the marker (gives a hand `verify --attempt` land weight).

Standing dissent: D, delete the name and adapt fixtures (K1b reuses a hash-uniqueness check as permission). C, add the value filter.

Binding avoidance mechanisms for L1: done-criteria (a) a run-check with `AKROGON_RUN_SLICE` set on the real state home exits non-zero naming the name and starts no unit; (b) a land's pass and check runs carry `--slice=akrogon-land.slice` with no `AKROGON_RUN_SLICE` set; (c) a hand `verify --attempt` and `verify --holder` run outside `akrogon-land.slice`; (d) a land and a hand verify of the same tree do not share a pass.
