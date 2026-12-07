# Design: suite-guard

## Binding decisions, verbatim

### akrogon's own whole-suite guard (issues/chart/seat-suite-fence/forks/suite-guard.md `## Taken`, A's pick under semi-autopilot)


A's pick (semi-autopilot, 2026-12-06), signpost 3a and the evidence above:

1. Build it. At the top of tests/isolation.ts, before the temp sweep: when `AKROGON_CHECK_CALLER` is `run-check` and the run is whole, exit non-zero with a message naming `akrogon verify` and the `./path` form. Any other value or unset passes.
2. Whole means no token that starts with `./` or `/` and names an existing regular file, or any such token naming a directory. Tokens are read from `/proc/self/cmdline`, or the parent's when the process is a `--test-worker`. A bare filter and a space-separated flag value count as whole.
3. Its own leaf `suite-guard`, owning tests/isolation.ts (and tests/AREA.md if it describes the preload), `blocked-by: [run-fence]`.
4. No `AKROGON_SEAT_CGROUP` condition. Stated gaps: a bare seat `bun test`, the package.json service and a glob naming every file pass.

Reason: real harm, an existing text rule that did not stop it, and an existing code point every spelling passes through (3a). The split proves the guard through the landed export and keeps the producer free of Bun argv handling (D R3, B R7).

Rejected: fold into the code leaf (proof cannot go through the installed export, B R7). Text only (3a's bar is met). A count limit for globs (no named source). `AKROGON_SEAT_CGROUP` condition (no recorded harm from bare seat runs, 3a; D: not provenance).

Standing dissent: B and C, add the `AKROGON_SEAT_CGROUP` condition.

Binding avoidance mechanisms for suite-guard: done-criteria (a) under `run-check`, `bun test`, `sh -c 'exec bun test --parallel=4'`, `bun test scoreboard` and `bun test --timeout 120000` exit non-zero before any test body, naming `akrogon verify`; (b) under `run-check`, `bun test ./tests/scoreboard.test.ts` and a two-file `./` run run their tests; (c) with the value unset or `verify-leaf`, a whole run runs (the leaf's own `akrogon verify` receipt shows the last); (d) the second half of `checks.test` (changed files by `./` path, `--rerun-each=5`) still runs. No criterion names a duration or stderr line count.

Correction 2026-12-06 by A after the final-shape check (slots/final-check-B.md F4-F7, final-check-C.md 3-4, final-check-D.md F1, F3):
- Pick 2 reads only the tokens after the `test` subcommand. A token counts as narrow only when it starts with `./` or `/`, names an existing regular file, and the file name follows Bun's test file naming (`*.test.*`, `*_test.*`, `*.spec.*`, `*_spec.*`), the outside standard for what `bun test` runs. Non-test paths such as `--preload ./tests/isolation.ts` or `./bunfig.toml` do not count.
- Criterion (a) adds `/usr/bin/bun test` and `bun test --preload ./tests/isolation.ts`, both refused.
- Criterion (c) is shown by a cheap whole run: `env -u AKROGON_CHECK_CALLER bun test -t '<one test name>'` inside run-check runs one test body. The leaf's own `akrogon verify` receipt shows `verify-leaf`.
- Criterion (d) is shown by a recorded run-check of `checks.test`'s rerun argv with one `./tests/<file>.test.ts`, since the leaf changes no test file and its verify feeds that half nothing.
- Proof form: recorded runs at the real boundary. A kept test, if the planner's proof order picks one, is a new file this leaf owns.
- Brief precondition: the installed release (`readlink -f $(command -v akrogon)`) contains run-fence's landed commit. When it does not, the seat stops `failed` with that reason.
- tests/AREA.md:12 describes the preload, and area-stale-ref's leaf edits tests/AREA.md. suite-guard is written only after area-stale-ref's leaf lands (6a).

Correction 2026-12-06 by A after the re-check (slots/final-recheck-B.md C1, final-recheck-C.md 1, final-recheck-D.md F1-F2), replacing the file-name rule in the correction above:
- A narrow token's file name matches akrogon's own test-file name list, the `basenames` patterns in src/test-files.ts:13 (`*.test.*`, `*.spec.*`, `*.e2e.*`, `*_test.*`). This is an akrogon restriction, not Bun's: Bun runs any explicit file (D F2), and the refusal message says to name a test file. Open for the plan: export that list from src/test-files.ts and import it in the preload rather than keep a second copy (src/test-files.ts joins suite-guard's files).
- Criterion (b) adds `bun test ./tests/e2e/brake.e2e.ts`-style one-file e2e runs, which pass the guard (lifecycle-rules runs e2e tiers through run-check).
- Stated gap: a path-valued flag written with a space and pointing at a test-named file (`--coverage-dir ./a.test.ts`) reads as narrow. The guard has no flag table, and run-check's own rule has the same gap (src/run-check.ts:231-238).

### What run-check exports to the child (issues/chart/seat-suite-fence/forks/check-caller.md `## Taken`, A's pick under semi-autopilot; the value this leaf reads)


A's pick (semi-autopilot, 2026-12-06), signposts 3a and 5a:

1. `AKROGON_CHECK_CALLER`, one of `run-check`, `verify-leaf`, `verify-merge`. `checkedRun` takes it as an argument and always writes it into the child env, overwriting any inherited value. Reserved against repo `env` and `pass_env` like `AKROGON_BASE`.
2. Every `run-check` (leaf, worker, `--leaf`, `--holder`, nested) exports `run-check`. `akrogon verify` exports `verify-leaf` or `verify-merge` from the pass's verify scope, so `verify --holder` exports `verify-merge`. Documented as "who started the check", never as "a land".
3. Keep the argv refusal unchanged. No retirement seed.

Reason: three values are the smallest set that lets framework refuse core outside `verify-merge` and akrogon refuse a whole suite under `run-check` while its leaf verify still runs. "Caller" avoids a fourth meaning of "scope". Always writing the direct caller's value needs no admission change and cannot inherit a stale merge value.

Rejected: `leaf | merge` (turns every akrogon leaf verify red under the guard). Two names (more for consumers to combine, no gain). Nested keeps the outer value (needs RunRecord changes for a case nothing uses; B withdrew). Removing the argv refusal (leaves other `merge_checks` repos open).

Standing dissent: none on the shape. C and D proposed `AKROGON_CHECK_SCOPE`.

Binding avoidance mechanisms for L1: done-criteria (a) a checked command sees `AKROGON_CHECK_CALLER=run-check` from a leaf run-check, a `--holder` run-check and a nested run-check under `verify-merge`, even when the caller's env sets another value; (b) it sees `verify-leaf` and `verify-merge` under the two verify scopes; (c) a repo config naming it in `env` or `pass_env` is refused; (d) the existing literal-form refusal still refuses before any log. Door steps: one message each to t4vv (framework S3: name, values, that `verify-merge` includes `verify --holder`, forgery and glob gaps) and t126 (land-light-runs: the leaf it depends on, the gaps).

Correction 2026-12-06 by A after the final-shape check (slots/final-check-D.md F5): the t126 message also says that its L-arm recipe (a private-home `run-check --holder` wrapping full framework verify, land-light-runs/forks/load-test.md:12) exports `run-check`, so it runs unchanged only until framework's S3 consumer ships, and cannot stay a charting step after that.

### Leaf split, owners and holds (issues/chart/seat-suite-fence/forks/split.md `## Taken`, A's pick under semi-autopilot; the 13:00Z correction at its end governs)

A's pick (semi-autopilot, 2026-12-06), signpost 6a:

- Issue `seat-run-fence`, sources Tamdoma/akrogon#191 and #193 on both leaves:
  - `run-fence`: land-slice.md and check-caller.md. Files: src/scope.ts, src/land.ts, src/verify.ts, src/verify-pass.ts, src/run-check.ts, src/config.ts, src/AREA.md, docs/reference/checks.md, docs/reference/config.md, and the kept tests its proofs extend (tests/green-merge.test.ts, tests/run-check.test.ts, tests/verify.test.ts, tests/config.test.ts). Written when land-leg-deadline and suite-waits have landed.
  - `suite-guard`: suite-guard.md. Files: tests/isolation.ts, tests/AREA.md. `blocked-by: [run-fence]`.
- Issue `plan-whole-run`, source Tamdoma/akrogon#192, leaf `plan-whole-run`: skills/plan-issue/SKILL.md, skills/chart-issues/assets/shapes.md. Written when lean-proof-rules has landed. Independent of the code leaves.
- No grants, inputs, produces or retained. No paid session (7a).

Reason: two completion owners close each report when its own work lands; the guard's split is the prerequisite-leaf rule.

Rejected: one leaf for everything (#191/#193 would wait on lean-proof-rules, C). The guard folded in (suite-guard.md). An epic (every leaf would carry all three sources).

Correction 2026-12-06 by A after the final-shape check: run-fence also owns docs/reference/commands.md (land-slice.md correction). plan-whole-run also owns skills/AREA.md. suite-guard is written only after run-fence is written and area-stale-ref's leaf has landed (tests/AREA.md, 6a). Conditional: if watch-unstick adds a verb it edits src/AREA.md, which run-fence owns. That chart orders around it.

Correction 2026-12-06 by A after the re-check (slots/final-recheck-B.md N2): the watch-unstick conditional covers src/AREA.md and docs/reference/commands.md, both owned by run-fence. suite-guard also owns src/test-files.ts (suite-guard.md re-check correction).

Correction 2026-12-07 by A (semi-autopilot) after the leaf-review check (slots/leaf-review-B.md, leaf-review-C.md, leaf-review-D.md `## Task 2`): suite-guard leaves issue `seat-run-fence`. run-fence is written now under `seat-run-fence` with sources Tamdoma/akrogon#191 and #193. suite-guard is written later as its own issue `seat-suite-guard` with `sources: []` and `blocked-by: [run-fence]`, kept after run-fence merges since a merged leaf satisfies it (src/turn.ts `unmergedDeps`, D), after area-stale-ref's leaf budget-clause-drop lands (6a), keeping suite-guard.md's installed-release precondition (D). CHART.md takes no `Handed off` marker until seat-suite-guard is written (C).
Reason: run-fence's waits have cleared while budget-clause-drop (it owns tests/AREA.md, which suite-guard must edit) is still in plan.synthesis. An owner closes its sources and moves to issues/closed when its last written leaf lands (src/phase.ts `completeOwner`, C), so a later leaf cannot join it. One owner would hold run-fence (the load-157 fix), framework's S3 consumer and run-check-truth's code leaf behind an unrelated one-line leaf. land-light-runs was scrapped 2026-12-07 (issues/chart/land-light-runs/CHART.md), so no t126 dependency remains (C, D). #193's akrogon half is the export (INTAKE.md: "run-check exports its scope ... so the repo's own suite entry can refuse core in a seat", B), which run-fence delivers; the guard came from Fog.
Rejected: hold run-fence until budget-clause-drop lands (delays its dependents). Write suite-guard now with blocked-by on budget-clause-drop (two open leaves would own tests/AREA.md, against 6a's words). A message to t126 that #193's close covers the export only (B G2): land-light-runs is scrapped, so no reader depends on it.
Cost: #193 closes before akrogon's own guard exists; the guard stays recorded in CHART.md Pending steps.
Agreement: B, C, D agree with the owner split; C's and D's wording fixes are taken above.

Correction 2026-12-07 by A after the leaf re-check (slots/leaf-recheck-B.md N1, leaf-recheck-C.md 1, leaf-recheck-D.md F1): run-fence also owns tests/display-env.test.ts. Its two launch tests assert no `UnsetEnvironment=` word at all, and run-fence's services now unset an absent `AKROGON_RUN_SLICE`; the assertions narrow to the display names. No open leaf owns the file (6a holds). Rejected: forwarding a blank value instead (B O2), which changes criterion 2 and the refusal's blank handling for no gain.

Correction 2026-12-07 13:00Z by A (semi-autopilot): the two 2026-12-07 corrections above that moved suite-guard to its own issue `seat-suite-guard` are superseded; the run-fence ownership of tests/display-env.test.ts stays. Reason: area-stale-ref's budget-clause-drop merged at 12:53Z (issues/log.jsonl `to: merged`, commits becb055f and 3e8c96fb on origin/main), so the wait that forced the move is gone before any leaf was written. The original split holds: issue `seat-run-fence`, sources Tamdoma/akrogon#191 and #193 on both leaves, run-fence and suite-guard (`blocked-by: [run-fence]`, installed-release precondition kept), written together in one handoff with issue `plan-whole-run`. One owner closes #193 only when akrogon's own guard exists too. Rejected: keep the separate owner (two owners and an unsourced leaf for no remaining reason).

Correction 2026-12-07 by A after the suite-guard review (slots/guard-review-B.md, guard-review-C.md, guard-review-D.md): the 13:00Z line's "the two 2026-12-07 corrections above" means only the leaf-review correction, which moved suite-guard to `seat-suite-guard`; the re-check correction giving run-fence tests/display-env.test.ts stays (B, C). suite-guard also owns tests/isolation.test.ts: its tool-entry child run writes a bare `tests/tool-entry.test.ts`, which the guard would refuse when the parent runs under run-check, and only an owned edit to `./tests/tool-entry.test.ts` fixes it (B, C, D). No other leaf owns the file.

### Door corrections at leaf writing (A, 2026-12-07)

These restate the decisions above for main 3e8c96fb; each keeps the decided result.
- Criterion (b)'s one-file e2e case is shown without running an e2e test body: akrogon's e2e files launch real sessions (tests/e2e/brake.e2e.ts runs with `AKROGON_SESSIONS`), and signpost 7a allows no paid session. The criterion is that the preload does not refuse such a run.
- The decision's criterion (c) "the leaf's own `akrogon verify` receipt shows `verify-leaf`" is kept as brief criterion 3's verify-leaf half: the leaf's verify runs the whole suite under `verify-leaf` and is not refused.
- The e2e case uses tests/e2e/notices.e2e.ts with a `-t` filter matching no test: it has no import-time side effects, while watch-consults, watch-live and watch-stop take the host e2e session lock on import (`holdSession` in tests/e2e/watch-tier.ts) and brake.e2e.ts parses `AKROGON_SESSION_MINUTES` on import. The proof is Bun's "matched 0 tests" line with no refusal message, not the exit code (B,C,D).
- The name list is imported from src/test-files.ts, not copied (standing-design: no hand-copied list of another file's entries); this answers the decision's open question (B).
- tests/isolation.test.ts joins the owned files: its tool-entry child run's bare `tests/tool-entry.test.ts` becomes `./tests/tool-entry.test.ts` (split.md correction after the suite-guard review) (B,C,D).
- Flag values: the guard parses no flags, so a value like `120000` or a non-test `./` path is whole, and a test-named `./` path given as a flag value reads narrow (the stated gap) (D).

### Session signposts (issues/chart/lean-proofs/forks/signposts.md `## Taken`, operator 2026-12-06, verbatim)

Operator 2026-12-06 (door t57w, verbatim): "1a | 2a | 3a | 4a | 5a | 6a | 7a"

Applying here: 3a (real harm, an existing text rule that did not stop it, an existing code point: the bunfig preload) is why the guard is built; 6a no two open leaves edit one file (run-fence owns none of this leaf's files, and budget-clause-drop, which owned tests/AREA.md, merged 2026-12-07 12:53Z); 7a no paid model session, so no e2e body runs. 1a, 2a, 4a and 5a do not change this leaf.

### Excluded here

- run-fence's decisions (forks/land-slice.md, check-caller.md) are that leaf's: this leaf only reads `AKROGON_CHECK_CALLER`. It edits no file run-fence owns, src/AREA.md included: exporting the name list from src/test-files.ts needs no area text.
- Off route (CHART.md): pinning AKROGON_HOME in tests/isolation.ts, an `AKROGON_SEAT_CGROUP` condition, a count limit for globs.
- Stated gaps the decision accepts: a bare seat `bun test` with no caller value, the package.json systemd-run service route, a glob naming every file, a path-valued flag written with a space pointing at a test-named file (`--coverage-dir ./a.test.ts`).

## Standing design

`/home/ivan/.claude/skills/chart-issues/assets/standing-design.md` (release 3e8c96fb at handoff; text unchanged since 353acaae)

Interpretation for this leaf:
- Proof form: recorded runs at the real boundary through `akrogon run-check`, quoted in the report with the revision, the `check` line and the output lines that show each criterion (the refusal message and no test body for criterion 1; the test lines for criteria 2-4), using the commands the brief's What lists. tests/isolation.test.ts is the preload's existing kept test file; a kept test step, if the planner's proof order picks one, goes there or in a new small file this leaf owns (C).
- The deliberate break and the red-before run never run this repo's unfiltered suite in the seat: they use a disposable Bun project that preloads the leaf's tests/isolation.ts and holds one harmless marker test (refused with the guard, the marker runs without it), or a `-t` filter to one test of this repo (B,D). Criterion 3's unset run is filtered to one test body by `-t`; it is the guard's input, not a whole-suite proof run, so plan-whole-run's rule does not stop it (B).
- No criterion names a duration or a stderr line count: under `--parallel=4` the refusal prints once per worker (C, 2026-12-06).
- Criterion 5 is read by the reviewing seat; no wording assertion.
- No build, boot or browser run, no model stage, no paid session (7a), no machinery. No whole-suite run in the seat except through `akrogon verify`; the refused whole runs of criterion 1 stop before any test body.

## Leaf architecture

Owned surfaces: tests/isolation.ts, tests/isolation.test.ts (the tool-entry child argv), tests/AREA.md (the `tests/isolation.ts` preload line), src/test-files.ts (export of the `basenames` patterns), and a new small test file of its own if the planner's proof order reaches one.

Literal interfaces:
- Reads `AKROGON_CHECK_CALLER`; refuses only on the exact value `run-check`.
- Narrow token rule: after the `test` subcommand; starts with `./` or `/`; an existing regular file; its basename matches one of src/test-files.ts's `basenames` patterns; any `./` or `/` token naming a directory makes the run whole.
- Token source: `/proc/self/cmdline`, or `/proc/<ppid>/cmdline` when the process's own argv holds `--test-worker` (charting probe 2026-12-06, bun 1.4.5: worker children carry no selectors; the parent holds the real args, wrapped forms too).
- Message names `akrogon verify` and says to name test files as `./path`.

State this change alters and its consumers:
- Every `bun test` that loads this repo's bunfig.toml runs the preload. Consumers: `checks.test` under `akrogon verify` (caller `verify-leaf` or `verify-merge`, passes), seats' `akrogon run-check` of narrow runs (passes), operator hand runs with no caller value (passes). The refusal runs at the top of tests/isolation.ts, before the temp sweep, so a refused run creates no suite root.
- Kept tests that start a child `bun test`: tests/isolation.test.ts runs this repo's tool-entry file from the repo root with the parent's env, so under run-check the child inherits `run-check`; its argv becomes `./tests/tool-entry.test.ts` (owned). tests/watch-issues-scripts.test.ts runs `bun test scripts` in skills/watch-issues, which has no bunfig, and Bun 1.4.5 loads no parent folder's bunfig (B probe), so the preload does not run there. tests/e2e/watch-consults-deadline.e2e.ts passes an absolute `.e2e.ts` path, which is narrow. The rest run in fixture repos with their own bunfig (B,C,D).
- src/test-files.ts gains an export of its name patterns; its existing consumers (src/phase.ts `namedTestFile`/`testFile`, src/tree-counts.ts, tests/test-files.test.ts, tests/e2e/brake.e2e.ts `namedTestFile`) see no change (B).

Exclusions with owners: every run-fence file (src/run-check.ts and the rest), framework's own suite refusal (framework seat-full-verify S3), package.json's service script (stated gap).

Dependencies: `blocked-by: [run-fence]`, which delivers the `AKROGON_CHECK_CALLER` export this leaf reads, and the installed-release precondition in the brief.
