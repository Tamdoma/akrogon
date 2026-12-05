# Plan: record-allowlist

## Read-first paths

- `src/init.ts` — the ignore write this leaf replaces (lines 69-81 today).
- `src/sync.ts` — `eligibleRecord` and the `--others --exclude-standard` listing; unchanged, but the ignore semantics it now rides on are this leaf's product.
- `docs/reference/files.md` — ledger and record rows whose tracked-ness changes.
- `docs/guide/02-set-up-a-repo.md` — documents the retired init lines.
- `tests/init.test.ts`, `tests/close-pack.test.ts` — existing expectations updated in the test commit.
- `tests/helpers.ts` — fixture shape; fixtures write `.gitignore` with `.env` only and never run init unless the test does.

## Decisions

- **D1 — the ignore block's exact pattern set** (answers the design's open question "the exact pattern set git accepts", proven by criterion 1). One marked block, in this order:

  ```
  # >>> akrogon-issues >>>
  /issues/*
  !/issues/open/
  !/issues/closed/
  !/issues/parked/
  !/issues/chart/
  /issues/*/*
  !/issues/*/*/
  /issues/*/*/*
  !/issues/*/*/*/
  /issues/*/*/*/*
  !/issues/*/*/*/*/
  /issues/*/*/*/*/*
  !/issues/chart/*/direct/*/*/
  /issues/*/*/*/*/*/*
  /issues/chart/*/direct/*/*/*/*
  !/issues/config.yaml
  !/issues/log.jsonl
  !/issues/**/ISSUE.md
  !/issues/**/EPIC.md
  !/issues/**/brief.md
  !/issues/**/design.md
  !/issues/**/readiness.yaml
  !/issues/**/state.yaml
  !/issues/**/report.md
  !/issues/**/implementation/
  !/issues/chart/*/CHART.md
  !/issues/chart/*/INTAKE.md
  !/issues/chart/*/seats.yaml
  !/issues/chart/*/USAGE.md
  !/issues/chart/*/forks/*.md
  !/issues/chart/sources/**
  /issues/worktrees/
  /issues/seeds/
  # <<< akrogon-issues <<<
  ```

  How it works, established empirically in this pass (probes in `/tmp/ignv`, full fixture validation green):
  - Git prunes traversal into a directory whose own path matches an ignore pattern, even when deeper negations exist. Files inside re-included directories are un-hidden only when a later file negation matches them. This is why the depth chain (hide depth N, re-include depth-N directories, hide depth N+1, …) reaches exactly the lifecycle positions and nothing else.
  - Depth chain: depth-2/3/4 re-includes are uniform (`!/issues/*/`, owners and chart folders; `!/issues/*/*/` owners; `!/issues/*/*/*/` leaf folders); depth 5 is needed only for epic-shape leaves (`open/<epic>/<issue>/<leaf>`); the only depth-6 re-include is direct-owner leaf folders (`!/issues/chart/*/direct/*/*/`), because open-tree depth-6 directories are implementation subtrees or noise. Everything deeper is reached by the name negations `!/issues/**/implementation/` plus the file negations, never by directory re-includes, so implementation noise copies of whole trees stay pruned.
  - Leaf and owner file names (`ISSUE.md`, `EPIC.md`, `brief.md`, `design.md`, `readiness.yaml`, `state.yaml`, `report.md`) and `implementation/` are negated at any depth under `issues/` per correction #2; chart files are rooted at their fixed positions; `forks/*.md` is rooted one level deep per the brief. Root-level `config.yaml` and `log.jsonl` are rooted exact, so evidence copies of them inside implementation subtrees are not tracked.
  - Nested repositories: a directory holding `.git` is staged as a gitlink whenever it is not ignore-hidden; hiding `.git` inside it does not help (probed). Ignore status is the only protection, and the depth chain re-includes some noise positions, so a nested repo deliberately placed at depth ≤5 under `issues/open` (or the mirrored direct depths) cannot be protected. The depth-limited chain (never `!/issues/**/`, per the design) protects every nested repo at deeper noise positions — inside `implementation/` subtrees and below — which is where real ones live (foreign checkouts in evidence, scratch clones). Criterion 1's test places its nested repo inside `implementation/`, where the design's promise holds.
  - Sources: `!/issues/chart/sources/**` implements the design's verbatim "the allowlist also tracks `issues/chart/sources/**`" literally: the central operator-material folder only. Per-chart `issues/chart/<chart>/sources/` folders exist in the live tree (autopilot, mine-issues) but the verbatim text does not name them; see the note for review below.
  - The closing `/issues/worktrees/` and `/issues/seeds/` lines sit after every re-include per correction #2.

- **D2 — marker format.** Own block markers `# >>> akrogon-issues >>>` / `# <<< akrogon-issues <<<`, matching the `>>> <<<` convention the framework factory block already uses (`# >>> tamdoma-framework >>>` in framework's `.gitignore`). Foreign region recognition: lines matching `^# >>> .+ >>>$` paired with the matching `^# <<< .+ <<<` form a foreign region the writer never edits; its own begin/end markers are recognized separately.

- **D3 — writer algorithm** (in `src/record-allowlist.ts` as a pure function `applyAllowlist(prior: string): string`, consumed by `src/init.ts`): scan lines tracking foreign regions and any existing own block; outside foreign regions, drop own blocks whole (markers included) and drop the three retired lines `issues/open/**/*.log`, `issues/parked/**/*.log`, `issues/chart/*/direct/**/*.log`; inside foreign regions copy verbatim. Append the fresh block at the end of the file (newline-normalized). Fresh repos and re-runs converge to exactly one block ending with the worktrees and seeds lines, retired lines gone outside foreign regions, user lines and foreign blocks unchanged. Non-marker user duplicates (a plain `issues/seeds/` or `issues/worktrees/` user line) stay, per the criterion's "other user lines unchanged".

- **D4 — the exported definition module**: `src/record-allowlist.ts` exporting `ALLOWLIST_BEGIN`, `ALLOWLIST_END` and `ALLOWLIST_PATTERNS: readonly string[]` (the lines between the markers, in order), plus `applyAllowlist`. init's write, the tests and (later) prune-records all read this one export; no test keeps a hand copy of the allowlist. akrogon's root `.gitignore` is updated in this leaf to the same block (replacing its retired `.log` lines), so criterion 3's committed copy and the export agree by construction and the test proves it.

- **D5 — init integration**: `src/init.ts` drops its old per-line additions list. It keeps writing bare `.lock` (unrelated to issues/ content; out of scope to remove) and drops the bare `issues/seeds/` line (the block's closing line now covers it). The `.gitignore` write becomes `writeFileSync(ignore, applyAllowlist(prior))` with the same newline handling. `tests/init.test.ts`'s three content expectations update accordingly in the test commit.

- **D6 — no changes to `eligibleRecord`, self-update replay or any other consumer.** They operate on tracked/committed files and are unaffected by ignore status of untracked paths; the brief names them as consumers to consider, not change. Sync proof is criterion 4.

- **D7 — execution shape**: one unit, serial-solo. Module, writer, root `.gitignore`, doc rows and existing-test updates are one surface whose proof commands all run through `akrogon init` on fixture repos; splitting them would put a unit's tests behind another unit's product (the wave-split lesson). A implements the plan itself per implement-issue's serial-solo rule. Config `implement: inline` agrees.

## Note for review (brief/design tension)

- The design's correction verbatim tracks only `issues/chart/sources/**` (the central folder, which the chart-issues skill contract names). Live per-chart `issues/chart/<chart>/sources/` folders exist (`autopilot`, `mine-issues`) with operator-copied material and are not tracked under the verbatim reading. Implemented literally per the locked design; named here for review rather than silently widened.
- The design originally said a nested git repo "is never staged". Correction 2026-12-05 #3 scopes that guarantee to exactly the positions this note described as protectable (inside a leaf's `implementation/` and its subfolders, and noise deeper than any leaf-file depth), which is what the pattern set delivers; the narrowing this note worried about is now the locked scope, and B's F1 reproduction position (beside leaf records, chain-visible) is outside the guarantee. Criterion 1's test exercises the protected `implementation/` position, and the amended-scope probe in `implementation/report.md` confirms epic and direct shapes.

## Existing tests expecting non-allowlisted records to be committed

Inventory answer to the design's second open question. Fixture repos write `.gitignore` with only `.env` and never run `init` unless the test calls it, so almost every sync/phase test is unaffected. Exactly two files asserted ignore or committed-record behavior that this leaf changes, both updated in the test commit:

- `tests/init.test.ts` — three `.gitignore` byte-exact expectations now built from the module export.
- `tests/close-pack.test.ts` — the init-log-lines loop is removed (the lines no longer exist) and its surviving staging assertions renamed; the stranded-file test's proof file becomes an allowlisted `design.md` because arbitrary `note.txt` is intentionally no longer committed.

## Done-criteria, proofs and red-first evidence

All proofs are real git in fixture repos (real boundary: `git add`, `git check-ignore`, `git ls-files`, `akrogon init`, `akrogon sync` as subprocesses), per the standing design. Each test below is new in `tests/record-allowlist.test.ts` (or modified existing) and was run red-first through `akrogon run-check` before any product code; red outputs recorded here. Sizes are seconds. Rerun trigger for every proof: any change to `src/record-allowlist.ts`, `src/init.ts` ignore write, the root `.gitignore`, or the test files — these are pure mechanical tests with no model or outside stage, so no recording and no paid input exists.

| Criterion | Test (file / name) | Proof command | State before → after; failure it catches | Red-first evidence |
|---|---|---|---|---|
| 1 (git add stages exactly the allowlist; nested repo and worktrees excluded; no embedded warning) | `tests/record-allowlist.test.ts` `init allowlist stages exactly the allowlisted files of criterion 1` | `akrogon run-check --name c1-add -- bun test --timeout=120000 tests/record-allowlist.test.ts` (or `--test-name-pattern` for the single test) | Before: fixture repo with one file per allowlisted kind plus noise, worktrees file, nested repo inside `implementation/`. After: `git ls-files` equals the exact allowlisted set, no gitlink, stderr has no `embedded`. Catches: wrong chain depth, missing file negation, over-broad re-include (noise leak), nested-repo staging, missing closing lines. | `check c1-allowlist-red: 1 …/check-c1-allowlist-red-1796482619493-541658.log` — 5 fail / 0 pass; this test fails on `expect(received).not.toContain` because noise is staged without the block. |
| 1 (depth shapes the criterion's simple fixture doesn't reach: epic leaf at depth 5, dropped direct-owner leaf at depth 7, parked/closed leaves, deep noise pruning) | same file, `the chain reaches epic and dropped direct-owner leaf cores and prunes noise copies` | same command | Before: epic/direct-owner/parked/closed shapes plus `implementation/runs/` noise copies of `brief.md`/`config.yaml`. After: exact set = all leaf/owner cores and `implementation/report.md` only. Catches: missing depth-5/6 chain links (epic and direct cores silently untracked) and missing depth-6/7/8 hides (noise leak). | same red log — fails on exact-set mismatch. |
| 2 (writer idempotency, retired-line removal, user-line and foreign-block preservation) | same file, `init ignore write is idempotent, drops retired lines, keeps user lines and foreign blocks` (four scenarios in one test) | same command | Before: four fixture repos — clean, retired lines present, user `issues/worktrees/` line present, foreign `# >>> tamdoma-framework >>>` block holding a retired line. After: exactly one exported block ending with the worktrees then seeds lines, retired lines gone outside the foreign block, user lines and foreign block byte-identical, second init a no-op. Catches: dedupe-by-line resurrection (old writer), foreign-region edits, ordering bugs. | same red log — fails because init writes the old lines and no module exists. |
| 3 (committed `.gitignore` agrees with the export; `git check-ignore --no-index` behavior) | same file, `the committed .gitignore carries the exported block and ignores the right paths` | same command | Before: fixture repo whose `.gitignore` is the byte copy of the worktree's committed one. After: `check-ignore --no-index` exits 0 on `issues/timings.jsonl` and a leaf `plan.md`, 1 on a leaf `brief.md`; the committed file contains the exported block verbatim. Catches: drift between export and committed copy (the standing-design agreement test), wrong file negations, missing `/issues/` rooting. | same red log — `Cannot find module '../src/record-allowlist'`. |
| 4 (sync interplay) | same file, `sync commits a changed allowlisted file and not a new non-allowlisted one` | same command | Before: init'ed fixture with a committed `state.yaml`, then a modification to it plus a new `plan.md`. After: remote tree carries the changed `state.yaml` content and no `plan.md`. Catches: ignore rules breaking the sync listing (`--others --exclude-standard` interaction) or the eligible filter. | same red log — fails because `plan.md` is committed without the block. |
| 2/1 support (existing-suite expectations) | `tests/init.test.ts` three content expectations; `tests/close-pack.test.ts` two modified tests | `akrogon run-check --name c2-inittests-red -- bun test --timeout=120000 tests/init.test.ts tests/close-pack.test.ts` | Existing behavior assertions moved to the new contract; they prove init still writes `.lock` once, user rules survive, and sync never stages `.log` files. | `check c2-inittests-red: 1 …/check-c2-inittests-red-1796482625124-542446.log` — 7 fail / 26 pass; the failing seven are exactly the gitignore content expectations (module missing, old lines written); close-pack tests pass red-first because fixtures don't run init there. |

### Condition tracing

- *Retired lines must not survive* (criterion 2): the only writer is `applyAllowlist` consumed by init; value traced from `.gitignore` input lines through the scan to output. Case: scenario 2 of the criterion-2 test seeds retired lines and asserts absence. Red shown in `c1-allowlist-red` log (init writes them today).
- *Foreign regions must never be edited* (criterion 2): traced through the same scan; the writer can only violate it by mis-detecting the region. Case: scenario 4 seeds a foreign block containing a retired line and asserts byte-presence. Red shown (no region logic exists today).
- *Exactly one block / idempotency* (criterion 2): repeated runs must not append duplicates. Case: scenario 1 runs init twice asserting byte-identity and exactly one begin marker. Red shown (old writer appends `.log` lines once but writes no block).
- *The block ends with worktrees then seeds after every re-include* (criterion 1/2): ordering is structural in `ALLOWLIST_PATTERNS`; the check-ignore agreement test plus scenario 3's ordering assertions cover it. Red shown.
- *Nothing outside the allowlist becomes staged* (criterion 1): the negative space is the exact-set equality itself — any noise leak fails the equality. The nested-repo case is inside the same test. Red shown. A count over positive cases is never used as proof; each test asserts the exact output set.
- *The writer never edits lines between another tool's markers* — same as foreign-region case; no separate decision can reach it.
- No credential, env var, live service, model stage or paid call is involved; `readiness.yaml` is empty (`inputs: []`, `grants: []`), and `akrogon status record-allowlist` shows no `Missing:` lines. No time-dependent expectations exist; no restart boundaries are needed (no slow run).

## Waves

Serial-solo: one wave, one unit (D7).

**U1 — allowlist module, writer, own gitignore, docs** — owns: `src/record-allowlist.ts` (new), `src/init.ts` ignore write, root `.gitignore`, `docs/reference/files.md`, `docs/guide/02-set-up-a-repo.md`, `src/AREA.md` (init/ignore-write wording if it names the old behavior), `tests/AREA.md` (close-pack wording line), plus the test-commit files `tests/record-allowlist.test.ts`, `tests/init.test.ts`, `tests/close-pack.test.ts`. No shared test resource (fixtures are per-test temp repos).

## Affected docs

- `docs/reference/files.md` — ledger table intro ("`akrogon sync` commits them with the other issue records" becomes false for the three untracked ledgers) and the `plan.md`/`review-A.md`/`review-B.md` rows (now local-only); add one line stating which records git tracks per the allowlist. The pack and closed-folder rows belong to close-drops-evidence, untouched.
- `docs/guide/02-set-up-a-repo.md` — the `.gitignore` bullet names the retired per-line list; rewrite to the allowlist block.
- `src/AREA.md` — the `src/init.ts` mention stays accurate (initialization); `src/record-allowlist.ts` added to key files.
- `tests/AREA.md` — the close-pack line says "init log ignores"; adjust to the allowlist wording. `tests/record-allowlist.test.ts` added to the key-files list.
- `docs/pictures/repo-setup-steps.svg` — checked: names only `issues/config.yaml` and `issues/open/`, no ignore lines; unchanged.
- No skill file (SKILL.md/assets) names the retired lines; only `standing-design.md`'s generic "gitignored .env" phrase appears, unaffected.
- README and other guide pages: no matches for the retired lines or gitignore contents.

## Implementation notes

(none yet)

## Test commit

Tests are committed on the leaf branch before any product code. New file `tests/record-allowlist.test.ts` needs no trailer; the modified cases in `tests/init.test.ts` and `tests/close-pack.test.ts` are behavior updates of existing tests, and the commit carries the `Test-Change` trailer for those paths.

## Implementation notes

- 2026-12-05: two wrong expectations in the planned tests were corrected during implement, each in its own commit with `Test-Change` trailers: the criterion-1 test's expected file list sorted `USAGE.md` case-insensitively while `git ls-files` sorts byte-wise (`U` before `direct`), cited from real `git ls-files` output; the init test's `not.toContain('trees')` wrongly refused the block's own `/issues/worktrees/` line, narrowed to the actual store path `work/trees` per brief criterion 2's user-line preservation. Neither weakens a criterion; both check the same outcomes.
- 2026-12-05: no deviation from D1-D6 otherwise; the exported module also exposes `allowlistBlock()` so the writer and tests share the exact block bytes.
- 2026-12-05 (check.fix, F2 redo of the proof-form choice with the missing-input harm named): the choice to prove criteria 1-4 in a new file `tests/record-allowlist.test.ts` is redone with the proof-order comparison the original choice lacked. Recorded run first: a recorded run is evidence of one execution, never a lasting check; the brief demands own tests. Kept end-to-end test second: the kept tests touching this leaf's surface are `tests/init.test.ts` (init's byte-exact `.gitignore` expectations, which derive their expectation from the module export and so cannot catch a wrong pattern set) and `tests/owner-completion.test.ts` (sync interplay for grp-shape leaf records only). Neither constructs a repo holding every allowlisted kind beside noise kinds, chart shapes, epic and direct-owner shapes, a nested repository and a worktrees folder, nor runs plain `git add` for exact-set equality: the criterion-1 and chain-shape proofs have no kept test that already catches their failures. Step added to a kept end-to-end test third: the five proofs share one fixture vocabulary (allowlisted-kind matrix, noise matrix, nested-repo builder, exact-set comparison) across four criteria; splitting that shared machinery across `init.test.ts` and `owner-completion.test.ts` would duplicate the builders in both files or interleave five unrelated scenarios into suites organized by init and owner-completion behavior. New test file last: chosen, because it is an objective check (exact staged-set equality at the real boundary, plain `git add` and `git check-ignore` as subprocesses) and the shared fixture machinery has exactly one cohesive home. The harm the redo weighs, named by review: an unjustified file addition bypasses the proof order and leaves the suite with unowned proof machinery. The break evidence required with this choice: `check allowlist-break-evidence` in `implementation/report.md`, one deliberate break of the exported pattern set run once with the new file and the relevant kept tests together, the new file red and the kept tests green.
- 2026-12-05 (check.fix round 2, F1 remaining instance): the `!/issues/**/implementation/` re-include of D1 is corrected to the three exact leaf implementation depths plus a trailing `/issues/**/implementation/implementation/` re-hide. The original line violated D1's own depth-limiting decision for directories named `implementation` nested inside implementation folders; the correction keeps every stated result (leaf `implementation/report.md` at grp, epic, direct, closed and parked shapes stays trackable, noise copies unreachable) and is not a locked-decision change since correction #3's protected scope is exactly what the chain now enforces. Proofs: reproduction red `check repro-red`, fix green `check fix-green`, both in `implementation/report.md`.
- 2026-12-05 (check.fix round 3, F3): the re-hide of the round-2 correction narrows to depth five alone. The blanket `**/implementation/implementation/` form hid real implementation folders of leafs named `implementation` in grp and direct shapes (depths four and six), which the depth-five-only form does not. This is not a locked-decision narrowing: correction #3's protected scope is kept except one position no gitignore pattern can keep, recorded in the report's operator-action stop.
- 2026-12-05 (check.fix round 4, correction #4): the implementation re-includes keep their depth scoping and the re-hide line is gone entirely. Correction #4 rules that tracking outranks hiding at the collision, so no ignore-line scoping of the collision position is sought; every legal slug's report tracks, and noise named implementation directly inside an implementation folder is staged with git's embedded warning rather than hidden. Proofs: reproduction red `check c4-repro-red`, fix green `check c4-fix-green`, both in `implementation/report.md`.
