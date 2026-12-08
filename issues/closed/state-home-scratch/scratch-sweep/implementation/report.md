# Implementation report: scratch-sweep

Slot A, implement, inline (serial-solo, no workers — the plan holds `## Gap decisions` and the repo
runs `implement: inline`).

Base: 6d04bf52c54e95b7c5fa8142418dad989ee7dffc (origin/main). Committed head: aadb7222684b655fb77cd746cb7095dfdc746d65.
Refresh: the opening refresh rebased the leaf's one planning-era commit c02710a0 from base
dab611876d6a42bc6f5aa31936a0086ea5eafead onto origin/main 6d04bf52 (new head a10f1fcb), no conflicts;
the end-of-implement fetch showed no movement, base unchanged.

## Changed files and reasons

- `src/reconcile.ts` — the scratch sweep inside `reconcileHost` (plan D1): directories named
  `scratch-*` directly under `homePath()` are kept fail-safe while the pane list, the loaded-slice
  list or a registered repo's leaf inventory is unreadable (the `unknown` flag now passed in), while
  any unfinished direct leaf exists, while a live seat of an unfinished lifecycle leaf whose first
  `visit_start` precedes the folder ctime exists (ties and missing starts keep), or while a live run
  record's `since` precedes it; otherwise they go through the existing `dropPath` unmodified. A
  filesystem error on one candidate keeps it as `cannot inspect: <error>` and the pass continues.
  `reconcileHost` gains the trailing `unknown: boolean` parameter; the `repoInventory` read is shared
  between the slice step and the sweep (one read per repo per pass, memoized).
- `src/next.ts` — the single `reconcileHost` call passes `registeredRepos(...).unknown` instead of
  dropping it.
- `tests/store-sweep-safety.test.ts` — the planned kept case (data-loss boundary, plan D5), plus
  three staging corrections in their own commits with `Test-Change:` trailers (no expectation ever
  changed): the older folder is created before the terminal spawn so its ctime provably precedes the
  millisecond-truncated visit start; the seat terminal is awaited live with its label and runs
  `sleep 300` instead of `cat` (cat exits when its stdin closes mid-pass); the newer folder follows
  the visit start by a five-millisecond margin.
- `skills/lifecycle-rules.md` — the one sentence of design binding item 5 inside `## Kept command
  output`, verbatim from plan D4.
- `src/AREA.md` — the reconcile entry documents the scratch sweep.

## Proof results

### Recorded run, criteria 1 to 3 — red first, green after

Command (run from the leaf worktree): `akrogon run-check --name <label> -- bun test /tmp/scratch-sweep-proof.test.ts ./tests/store-sweep-safety.test.ts`

- Red on the base tree 6d04bf52 with the final test files (the sweep missing is the deliberate
  break): exit 1, 9 fail / 7 pass — every proof test plus the kept case red, every pre-existing test
  green: `check criteria-red-base2: 1 implementation/check-criteria-red-base2-1796683592943-194285.log`.
  Wall time about 1 second of test time inside a 30-second run (hc cores dominate).
- Green on the committed head aadb7222: exit 0, 16 pass / 0 fail:
  `check criteria-green-final3: 0 implementation/check-criteria-green-final3-1796683605586-196915.log`,
  same wall size. Quoted results per criterion:

  - Criterion 1 and 3 — `(pass) criterion 1 and 3: older scratch removed with its symlink unlinked,
    newer kept and named, other entries untouched`: the older folder removed, the symlink target's
    files intact, the newer folder kept with reason `live seat of unfinished leaf <repo>/live-sweep
    started before the folder ctime`, `akrogon leftovers` naming it, the non-scratch directory and
    the other home's scratch untouched.
  - Criterion 2 — all six sub-cases pass: unfinished direct leaf, process cwd inside, unreadable
    leaf record in the inventory, unreadable registered repo (leftovers read green from the healthy
    checkout), unreadable child kept with its error while the sibling is removed, pane list
    unavailable, live run started before the ctime.
  - The kept test `(pass) an unfinished leaf with a live seat keeps a scratch folder newer than its
    start while an older one is swept` is green in the same run.
- Stability: six consecutive `--rerun-each=5` rounds of both files under parallel load: 480 pass /
  0 fail.

Earlier red evidence: planning's red run `implementation/check-criteria-red-1796674080040-2971092.log`
(exit 1, 9 fail) and the implement-pass red of the staging-corrected file
`implementation/check-criteria-red-fixed-1796678361255-3193946.log` (exit 1, 9 fail) on the
pre-product head.

### Criterion 4

Text-only: the reviewing seat's reading on the diff, no run (plan's proof form).

### checks

`akrogon verify` on the committed head aadb7222, fresh detached checkout: exit 0, `verify leaf
aadb7222684b655fb77cd746cb7095dfdc746d65: green` — format 0, typecheck 0, test 0 (1727 pass / 0 fail,
including five rerun-each passes of the changed test file). Wall time of the verify run: about
2.4 minutes (receipt start 2026-12-07T22:46:49Z, end 22:49:13Z). Logs:
implementation/check-format-1796683613672-199684.log, check-typecheck-1796683616970-199684.log,
check-test-1796683753964-199684.log.

An earlier verify attempt on 2f303a53 went red in format only (prettier formatting not yet applied)
and the one after red in test (run #2 of five flaked, see below); both superseded by repairs in the
leaf's own diff, no base-red judgment needed since every red had a cause in the leaf.

## Findings during implement

Clock quantization (the dominant defect class of this leaf): measured on this host, the kernel
floors filesystem ctime to its timer tick (uniform down-quantization up to one millisecond, p50
about 0.5 ms) and ISO timestamps truncate to whole milliseconds, so two events in strict wall-clock
order can compare inverted by up to two milliseconds. A folder created microseconds after a seat's
start then reads as created before it and the guard drops it — the data loss the guard exists to
prevent. Measurement: 5000-iteration probe, `ctime - creation_before` in [-0.95, +1.0] ms. The guard
therefore treats `startMs <= ctimeMs + 2` as a keep tie (both guards); removal requires the start
strictly beyond the noise band. Fixtures separate removal-order events by the terminal spawn (tens
of milliseconds) and keep-order creations by five milliseconds. This is recorded in plan.md
`## Implementation notes` with the other D1/D3 refinements.

Proof harness corrections (throwaway file only, never an assertion): fake proc root entries staged
for the child pid in the process-cwd case; the unreadable-child case writes its visit start after
both candidates exist, derived from their real ctimes; the live-run case captures `since` before the
candidate mkdir; tab terminals awaited live with their label; the unreadable-repo case registers an
existing directory missing `issues/config.yaml` because a nonexistent root crashes `currentRepo`'s
git spawn in base code (pre-existing, out of scope, unchanged).

## Known limitations and unverified criteria

- The proof file `/tmp/scratch-sweep-proof.test.ts` lives outside the worktree per design binding
  item 6 and is deleted at leaf close; it is not suite state.
- Criterion 4 carries no run by design; it is the reviewing seat's reading.
- The 2 ms tolerance means a maker whose start falls within two milliseconds after a folder's
  creation still keeps the folder; the design's tie-keep already accepted the millisecond grain.
- No credential or env input was needed; `akrogon status scratch-sweep` printed no `Missing:` line.
