# Review A: added-test-gate

Base `080fa0ff` (origin/main). Reviewed head `df46a54c`. Verdict: **fix**.

## Evidence read

- `plan.md` D1-D7, criteria 1-4, checklist; `implementation/report.md`.
- Diff `080fa0ff..df46a54c`: 13 files (`src/phase.ts`, `src/test-files.ts`, three test files, four skill files, three docs, `src/AREA.md`).
- Report proofs: `c1c2-proof`, `c3-proof`, `c2-kept` green on `df46a54c`; `akrogon verify` leaf green on `df46a54c` (format, typecheck, test). Planned commands match `plan.md`. No test skipped or filtered since planning.
- `src/AREA.md` path listing (one command over backticked paths): 39 exist; the 7 "missing" entries are commands, placeholders (`<app home>/...`) or runtime ledgers (`issues/timings.jsonl`) on unchanged lines. No dead pointer from this diff. File is 40 lines.
- Docs read for the changed behavior: `docs/reference/checks.md` "Test-change refusals" and its refusal table, `docs/reference/state-and-phases.md:35`, `docs/guide/09-lifecycle.md:112`, `docs/guide/10-merging.md:55`, `docs/guide/12-when-work-stops.md:172`.

## Fixes

### F1 — A ledger line plus a rename lets an added test file in with no trailer naming it

- Defect: `requireTestChangeCitations` (`src/phase.ts`, the `status === 'A'` branch) excuses an added path whenever it is a rename target of a test file (`renameTargets`). The excuse assumes the source's deletion needs its own exact trailer. When a ledger line cuts the source (`ledgerCuts`), no trailer names either path, so the ledger has excused an addition.
- Trace (real `requireTestChangeCitations`, real git): base holds `tests/a.test.ts` and `cuts/l.md` listing it. Leaf runs `git mv tests/a.test.ts tests/e2e/a.test.ts` with only `Test-Change: tests/*.test.ts ledger:cuts/l.md approved cut`. Result: `ACCEPTED: no trailer names tests/e2e/a.test.ts`.
- Source and criterion: criterion 3 names this outcome ("it excuses no addition or edit"), so it blocks by citing the criterion. The realistic path is a cut leaf working from an approved ledger that moves a listed file instead of deleting it, which is the reorganization the lean-tests cuts do.
- Consequence today: a test file enters under a ledger approved only for deletions, with no reason recorded, which is the #187 stacking the gate exists to stop.
- Repair direction: excuse a rename target only when its source is not in the ledger cut set, so the source needs its exact trailer. The criterion 3 test needs a case (a listed file moved, not deleted, refused until a trailer names it). That is a code change plus its proof, so it goes to A unless an unchanged proof accepts it.

### F2 — `ledger:` with an empty path (or a directory) is read as a ledger

- Defect: `ledgerCuts` reads the ledger with `git show <base>:<path>`. For `ledger:` (empty path) that prints the root tree listing with exit 0, and the listing's entry names are root-level paths. For a directory it prints that tree's entries.
- Trace (real `requireTestChangeCitations`, real git): base holds `a.test.ts` and `b.test.ts` at the root and no ledger file. Leaf deletes both with only `Test-Change: *.test.ts ledger: no ledger at all`. Result: `ACCEPTED`.
- Source and criterion: criterion 3 names the outcome ("only when the ledger file exists at the cited path"; "a missing ... ledger refuses the move"). With no ledger file at all, the move passes.
- Consequence today: any root-level test deletion (a repo with root test files, as the fixture repos in `tests/phase.test.ts` have) is waved through by one trailer with no approved ledger.
- Repair direction: read with `git cat-file blob <base>:<path>`, which refuses trees and empty paths, and add the empty-path case to the criterion 3 test's missing-ledger loop.

## Nits

- N1 — `docs/reference/checks.md` refusal table still describes `Changed test files need a citation:` as "A test file changed with no `Test-Change` trailer" and has no row for `Cut ledger <path> ...`. The prose above the table states both correctly, so an operator reading the section is not misled. Deferred because the table is a summary. Promote if a seat or operator misreads an added-file refusal from the table.
- N2 — `skills/plan-issue/SKILL.md` asks the planning commit itself to carry the added-file trailer, while the gate accepts it on any commit in the range. That is stricter than the checker but never contradicts it. Promote only if a seat is refused for following it.

## Criterion 4 (own reading)

`skills/implement-issue/SKILL.md:63`, `skills/implement-issue/brief-template.md:49`, `skills/check-issue/SKILL.md:47,53` and `skills/plan-issue/SKILL.md` `## plan.synthesis` state the added-file rule (`namedTestFile`, fixtures excluded), the one-trailer rename and the ledger form as `src/phase.ts` enforces them, apart from F1 and F2, where the code is looser than the stated rule. After F1 and F2 are repaired, the sentences match.

## Trailers

The trailer audit is B's job. A notes that `ff87e09b` carries one `Test-Change` per modified test file, citing brief criteria 1-3.
