# Plan: added-test-gate

Base: `origin/main` 080fa0ff. Worktree: `/home/ivan/.akrogon/worktrees/akrogon/added-test-gate`.

## Read first

- `brief.md`, `design.md` in this leaf folder.
- `src/phase.ts:594-728` — `trailerValues`, `trailerCitedPaths`, `citedPaths`, `changedPaths`, `requireTestChangeCitations`, `citationRefusal`, `requireFrozenCitations`.
- `src/test-files.ts` — the path rule; only caller is `src/phase.ts` (lines 655, 702). `skills/check-issue/SKILL.md:47` names it in prose.
- `tests/phase.test.ts:1834-2030` (trailer cases, `oldFileBranch`, `commitAll`) and `:2341` (`frozenBranch`).
- `tests/test-files.test.ts` — locks `testFile()` for every segment and basename.
- `docs/reference/checks.md:101-124` "Test-change refusals", `docs/reference/state-and-phases.md:35`, `docs/guide/09-lifecycle.md:112`, `src/AREA.md:36`.
- Grounding: `docs/reference-index.md` → `src/AREA.md`, `tests/AREA.md`. `learnings/LESSONS.md` holds no lesson on trailers, test files or ledgers (grep "trailer|Test-Change|frozen" empty). No gap.

## Decisions

- D1 — Added-file rule ("test files by name"). `src/test-files.ts` splits its segments into test segments (`test`, `tests`, `__tests__`, `e2e`, `spec`, `specs`) and fixture segments (`fixture`, `fixtures`, `__fixtures__`, `__snapshots__`, `testdata`, `golden`, `goldens`, plus a `.snap` name). New export `namedTestFile(path)` = (test segment or `*.test.*`/`*.spec.*`/`*.e2e.*`/`*_test.*` basename) and not a fixture path. `testFile(path)` keeps its exact current result (= named or fixture). Reading recorded: "name rule" is the current path rule minus fixture, golden and snapshot folders, so `tests/helper.ts` needs a trailer when added and `fixtures/case.test.ts` does not. Answers design "Open: every other caller": `testFile` has no other caller, and its behavior is unchanged, so frozen and change/delete protection is unchanged.
- D2 — Gate. `requireTestChangeCitations` refuses: `M`/`T` paths matching `testFile`, `D` paths matching `testFile` not excused by D4, and `A` paths matching `namedTestFile` that are not a rename target (D3), each unless an exact-path `Test-Change` value in `<from>..<to>` names it. Same refusal text (`Changed test files need a citation:` plus one ready line per path). `requireFrozenCitations` code is untouched.
- D3 — Rename accounting (design Open). `git diff --find-renames --diff-filter=R --name-status <from>...<to>` gives pairs. An added path whose rename source matches `testFile` is not counted: the source's deletion still needs its one trailer naming the old path, as today. A non-test file renamed into a test name counts as an added test file.
- D4 — Cut-ledger line (design Open: line format). Trailer form `Test-Change: <glob> ledger:<repo path of ledger> <reason>`; a value whose second token starts `ledger:` is a ledger line. The ledger file lists a path when that path is the first whitespace token of one of its lines (`#` headings and prose lines list nothing that matches a deleted path). A ledger line excuses a `D` test file that `Bun.Glob(<glob>)` matches and the ledger lists. The ledger is read with `git show <merge-base from to>:<ledger>`. If the ledger is absent there, or the range's `--no-renames` diff touches the ledger path in any status, the move is refused naming the ledger. Ledger lines never count as exact-path citations (`trailerCitedPaths` drops them), so they excuse no addition or edit anywhere, the frozen guard included.
- D5 — Existing kept tests that add a `*.test.ts` on a leaf branch without a trailer get a trailer on that fixture commit, not a weaker assertion: `frozenBranch` (`tests/phase.test.ts`, 6 frozen tests), `commitFile` and the `fail.test.ts` commit (`tests/batch-dispatch.test.ts`, 3 tests), three `pass.test.ts` commits (`tests/merge-attempts.test.ts`, 3 tests). Found by a full-suite run with D1-D4 applied: exactly these 13 failed (`check casualty-full: 1 .../implementation/check-casualty-full-1796483624101-992092.log`), all green once trailered (`check green-check: 0 .../implementation/check-green-check-1796483713754-1326770.log`, 118 pass).
- D6 — Proof form. Steps in the kept end-to-end trailer suite (`tests/phase.test.ts`, real git and real `akrogon phase` CLI), no new test file. One kept case flipped ("added-only test files ... move without a trailer" now asserts refusal), one case added for the ledger.
- D7 — Prose. Each trailer sentence states the D1-D4 rule once: an added test file (name rule, not fixture/golden/snapshot) needs a `Test-Change` line naming it, a moved test needs one line naming the old path, and `Test-Change: <glob> ledger:<path> <reason>` excuses only deletions listed in a ledger already on the base and untouched by the branch.

## Brief/design note for review

None. Brief and design agree.

## Risks

- R1 — Leaves already past planning whose planning commits added test files without trailers will be refused at their next move once this lands. The refusal lists the ready `Test-Change` lines and an empty commit repairs it. No fallback added. Active akrogon leaves today: implement-seat-restart, test-step, b-only-review, test-brake-e2e and the issues-retention and bun-test-paths leaves.
- R2 — test-step (L2) also rewrites `skills/plan-issue/SKILL.md:53-55` and `skills/check-issue/SKILL.md:53`. This leaf changes only the trailer sentence in each; the later lander rebases.

## Units and waves

Serial-solo: one unit, A implements it with no workers.

Wave 1
- U1 — gate, prose, docs. Owns `src/test-files.ts`, `src/phase.ts`, `tests/phase.test.ts`, `tests/batch-dispatch.test.ts`, `tests/merge-attempts.test.ts` (tests already committed at planning), `skills/plan-issue/SKILL.md`, `skills/check-issue/SKILL.md`, `skills/implement-issue/SKILL.md`, `skills/implement-issue/brief-template.md`, `docs/reference/checks.md`, `docs/reference/state-and-phases.md`, `docs/guide/09-lifecycle.md`, `src/AREA.md`. Shared test resource: none (temp git fixtures). Needs: nothing.

The draft implementation used at planning is kept at `implementation/draft-product.patch` (src only), checked green against the planned tests.

## Checklist

- [ ] `src/test-files.ts` — D1 (`namedTestFile`, `testFile` unchanged in result).
- [ ] `src/phase.ts` — D2, D3, D4 in `requireTestChangeCitations`; `trailerCitedPaths` drops ledger lines.
- [x] `tests/phase.test.ts`, `tests/batch-dispatch.test.ts`, `tests/merge-attempts.test.ts` — committed at planning.
- [ ] `skills/plan-issue/SKILL.md` `## plan.synthesis` — the sentence "a commit adding a case to an existing test file carries the `Test-Change` trailer the trailer rule requires" also states that an added test file needs a `Test-Change` line naming it.
- [ ] `skills/check-issue/SKILL.md:47` — "the changed-file path rule" becomes the path rule for changed, deleted and added files plus the ledger form; `:53` "A new test needs no cited source" becomes: a new test file needs a `Test-Change` reason B audits, a case added to an existing file cites no source.
- [ ] `skills/implement-issue/SKILL.md:63` — trailer rule covers added test files by the name rule, the rename count, and the ledger line.
- [ ] `skills/implement-issue/brief-template.md:49` — same rule in the worker trailer line.
- [ ] `docs/reference/checks.md` "Test-change refusals" — check 1 covers added files by the name rule, fixtures excluded; rename needs the old path; ledger form and its refusal.
- [ ] `docs/reference/state-and-phases.md:35` — "a changed test file" → changed, deleted or added test file.
- [ ] `docs/guide/09-lifecycle.md:112` — one clause: adding a test file needs a trailer at every move, not only after planning.
- [ ] `src/AREA.md` — one line for the `requireTestChangeCitations` rule (D2-D4).
- `tests/AREA.md`, `docs/guide/10-merging.md:55`, `docs/guide/12-when-work-stops.md:172` — no change; they already say "changed or added test file".

## Criteria, observations and proof

All proof commands run the repo's configured runner (`bun test`) at `AKROGON_BASE` on real temp git repos through the real `akrogon phase` CLI. Size: seconds. Rerun trigger: any change to `src/phase.ts`, `src/test-files.ts` or the named test files. No model or paid stage. Paid launches: none. Grants: none needed (`grants: []`). `akrogon status added-test-gate` shows no `Missing:` lines and the design names no credential.

### Criterion 1 — added test file without a naming trailer is refused; with it, the move passes

- Boundary: `akrogon phase <slug> check.review --slot A` on a leaf worktree.
- Before: a branch adding `new.test.ts` moves with no trailer. After: refused, stderr lists `Test-Change: new.test.ts <source and reason>`, state bytes unchanged; after an empty commit citing it, `moved check.review`.
- Product failure caught: an added test file with no reason passes the gate (#187 test stacking).
- Test: `tests/phase.test.ts` "an added test file needs a trailer naming it, fixture, golden and snapshot additions and non-test diffs do not, and recovery runs the guard only into review or merge" (flipped kept case).
- Command: `bun test --timeout=120000 tests/phase.test.ts -t "an added test file needs a trailer"`.
- Red at planning (no product code): `check c1c2-red-final: 1 .../implementation/check-c1c2-red-final-1796483772372-1388255.log`, `Expected to contain: "Test-Change: new.test.ts <source and reason>"` at `tests/phase.test.ts:2006`.
- Conditions checked:
  - A trailer naming another path does not cite. Decision D2 (exact first-token match, unchanged). Case: kept test "a trailer naming a different path does not cite..." still green with D2 applied (`green-check` log above).
  - A moved test file needs one trailer naming the old path, not a second for the new one. Decision D3. Case: rename step `x.test.ts` → `moved.test.ts` in the same test; refusal names `x.test.ts` and not `moved.test.ts`; citing only `x.test.ts` passes. The kept rename test did not catch this (it cites the new path on the same commit; violation run `check v1a-rename: 0 .../check-v1a-rename-1796483731616-1379523.log`), hence the added step. Red by removing the rename excuse: `check v1a-rename: 1 .../implementation/check-v1a-rename-1796483749283-1383130.log`, `Expected to not contain: "Test-Change: moved.test.ts"` at `:2009`.
  - Citations count over every commit in `<from>..<to>`, empty commits included. Traced reason no new case: D2 reuses the same `git log <from>..<to>` trailer read as today; the flipped case's passing move relies on an empty commit, so that path runs.

### Criterion 2 — rule covers named test files only; existing gates unchanged

- Boundary and test: same flipped case. It adds `tests/fixtures/data.json`, `fixtures/case.test.ts`, `golden/out.txt`, `__snapshots__/view.ts.snap`, `src/view.snap`, `testdata/input.txt`, plus `tests/helper.ts` (D1 reading: refused) and a non-test `file` edit.
- After: refusal names `new.test.ts`, `tests/helper.ts`, `x.test.ts` only; no fixture path and not `file`.
- Product failure caught: fixture and snapshot additions blocked by the new rule, or changed/deleted fixture protection lost.
- Command: as criterion 1, plus `bun test --timeout=120000 tests/test-files.test.ts` and the kept trailer and frozen cases: `bun test --timeout=120000 tests/phase.test.ts tests/test-files.test.ts tests/batch-dispatch.test.ts tests/merge-attempts.test.ts`.
- Conditions checked:
  - Fixture, golden and snapshot additions need no trailer. Decision D1/D2 (`namedTestFile` for `A`). Red by using `testFile` for additions: `check v2a-fixture-add: 1 .../implementation/check-v2a-fixture-add-1796483731888-1379814.log`, `Expected to not contain: "Test-Change: tests/fixtures/data.json "` at `:2007`.
  - Changed or deleted fixture, golden and snapshot files still need a trailer. Decision D1 (`testFile` result unchanged). Case: kept `tests/test-files.test.ts`. Red by narrowing `testFile` to the name rule: `check v2b-testfile-narrowed: 1 .../implementation/check-v2b-testfile-narrowed-1796483732074-1380008.log`, `Expected: true` at `tests/test-files.test.ts:21`.
  - Frozen guard unchanged. Decision D2 leaves `requireFrozenCitations` untouched; the only shared change is D4's ledger-line drop. Cases: the 6 kept frozen tests, green with D1-D4 applied (`green-check` log).

### Criterion 3 — cut-ledger glob excuses listed deletions only, under a valid base ledger

- Boundary: `akrogon phase <slug> check.review --slot A`.
- Test: `tests/phase.test.ts` "a cut-ledger glob excuses only listed deletions under a base ledger the branch leaves alone" (new case in the kept file). Base holds `cuts/ledger.md` listing `tests/a.test.ts`, `tests/b.test.ts`, `other/d.test.ts`, `tests/e.test.ts`, `tests/new.test.ts`. Branch deletes a, b, c, d, edits e, adds new, with `Test-Change: tests/*.test.ts ledger:cuts/ledger.md ...` and `Test-Change: tests/e.test.ts ledger:cuts/ledger.md ...`.
- After: refusal names c (unlisted), d (outside glob), e (edit), new (addition); not a or b; exact citations for those four then move. Missing (`cuts/none.md`), added (`cuts/new.md`) and changed (`cuts/ledger.md`) ledgers each refuse naming the ledger even with an exact citation for the deletion; state bytes unchanged.
- Product failure caught: approved cuts needing one trailer per file, or a ledger used to wave through additions, edits or unapproved deletions.
- Command: `bun test --timeout=120000 tests/phase.test.ts -t "a cut-ledger glob excuses"`.
- Red at planning (no product code): `check c3-red: 1 .../implementation/check-c3-red-1796483699550-1326422.log`, refusal names `tests/a.test.ts` and `tests/b.test.ts`.
- Conditions checked (each red by a temporary edit on the draft, discarded):
  - Ledger excuses no addition or edit. D4. Red: `check v3a-ledger-excuses-edit: 1 .../implementation/check-v3a-ledger-excuses-edit-1796483758122-1385543.log`, missing `tests/e.test.ts` line at `:2091`.
  - A ledger line whose glob is an exact path does not cite that path. D4. Red: `check v3b-ledger-line-exact: 1 .../implementation/check-v3b-ledger-line-exact-1796483758391-1385747.log`.
  - Ledger must exist at the merge base. D4. Red: `check v3c-missing-ledger: 1 .../implementation/check-v3c-missing-ledger-1796483758837-1385946.log`, `Expected: not 0` at `:2134`.
  - Ledger must not be added or changed by the range. D4. Red: `check v3d-changed-ledger: 1 .../implementation/check-v3d-changed-ledger-1796483759406-1386271.log`. An added ledger is also absent at the base, so the missing check refuses it too.
  - Deletion must match the glob. D4. Red: `check v3e-glob-ignored: 1 .../implementation/check-v3e-glob-ignored-1796483759693-1386670.log`, missing `other/d.test.ts` line.
  - Deletion must be listed. D4. Red: `check v3f-ledger-list-ignored: 1 .../implementation/check-v3f-ledger-list-ignored-1796483759961-1386873.log`, missing `tests/c.test.ts` line.
  - Ledger read at base, not head. Traced reason no case: any ledger the range touches is refused first, so an accepted ledger's base and head contents are identical.

### Criterion 4 — skill trailer sentences match `src/phase.ts`

- Proof: B reads `skills/plan-issue/SKILL.md` `## plan.synthesis`, `skills/check-issue/SKILL.md:47,53`, `skills/implement-issue/SKILL.md:63`, `skills/implement-issue/brief-template.md:49` against `requireTestChangeCitations` and `src/test-files.ts`, and records the reading in `review-B.md`. No test (prose).

### Whole-leaf checks

`checks`: `format`, `typecheck`, `test` through `akrogon verify` at implement end. Implement also reruns the full suite once with the product to confirm D5 left no other casualty (the planning full run with the draft showed exactly the 13 now trailered).

## Test commit

Committed at planning before product code, with one `Test-Change` trailer per modified test file (each adds or flips cases for brief criteria 1-3, and D5 trailers fixture commits; no other expectation changes).

## Implementation notes

2026-12-05 (implement): the draft patch was applied, then `requireTestChangeCitations` folded into one status filter and `ledgerCuts` takes the status list instead of a deleted list; behavior unchanged (same proofs green, one deliberate break per behavior red on the final code). `implementation/draft-product.patch` removed. `src/AREA.md` is at 40 lines, so the gate rule joined the existing frozen-guard bullet instead of adding a line.
