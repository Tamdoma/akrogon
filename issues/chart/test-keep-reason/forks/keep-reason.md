# Keep reason: form, bar, removal, replacement

## Question

### 1 · What must a kept test's reason say?

Research: practitioner · Steinberger's test-audit ("Can the existing suite catch this defect?"), framework issues/chart/lean-tests/forks/cut-rule.md Taken (2026-12-05) · a reason names a concrete failure and the gap in kept tests.

- **1a (recommended)** Three things in plain words: the later change that could pass green, the wrong result a caller or person then gets, the nearest kept test that would still pass. In plan.md and the `Test-Change:` line, same for a new file or an added case. Free text, no format check.
- **1b** a kind label from a list. Cost: a label anyone can attach.

### 2 · When is a weak reason a required fix?

- **2a (recommended)** Fix when blank, generic ("regression guard", "covers criterion 3"), or the reviewer names a kept test that already catches it. A concrete reason read differently is a Nit.
- **2b** any reason the reviewer finds weak is a Fix. Cost: reviewer taste overrides the planner; repair loops.

### 3 · Who removes a rejected addition?

- **3a (recommended)** Reviewer B in repair: only what this leaf added (an assertion inside an old case: the assertion, not the case), only while the goal stays proven. B never writes a reason for the planner.
- **3b** hand to A. Cost: a full fix and re-review round per removal.

### 4 · What happens when a new test fully replaces an old one?

- **4a (recommended)** Delete the old one in the same commit; the trailer names old and survivor; the survivor shown red under the old case's bug; partial overlap keeps both. A missed full duplicate is a Fix.
- **4b** leave duplicates. Cost: growth.

Pitfalls avoided: boilerplate reasons (2a's Fix); a lost catcher (removal only while the goal stays proven; survivor shown red).

Reply `1a 2a 3a 4a`.

Challenge check
D first routed removal to A; D's rebuttal moved to B with the addition-not-the-case limit, now in 3a. C: 4a's missed duplicate needs B to delete a base test; allowed only with the survivor's red evidence.

### Carries

- Locks: forks/signposts.md `## Taken` 1a to 6a (A's picks, full autopilot, 2026-12-07); operator "o1" (2026-12-06, no cut of the existing suite).
- Related: slots/map-merged.md, slots/final-shape.md.

## Findings

- Blind maps (as fork notes): slots/map-A.md, map-B.md, map-C.md, map-D.md; merged: slots/map-merged.md; rebuttals: map-rebuttal-B.md, -C.md, -D.md; final-shape check: final-check-B.md, -C.md, -D.md.

## Taken

A's pick under full autopilot, 2026-12-07: 1a 2a 3a 4a. Not operator words.

Decided by: signposts 2a (planner decides, reviewer reads, weak is a Fix) and 3a (reason as a question, kinds as examples).

Binding shape (version 2, after the final-shape check): slots/final-shape.md items 7 to 10 verbatim.

Rejected: 1b (label), 2b (reviewer taste), 3b (extra round per removal; C: pressures B to downgrade the Fix), 4b (growth).

Standing dissent: none (D's removal dissent withdrawn in map-rebuttal-D.md).

## Charting proofs

- Trailer gate, free, door A (t57w, claude tool shell), 2026-12-07: `git log --format='%h%x09%(trailers:key=Test-Change,valueonly,unfold)' ac961963..63576bc9` on akrogon main dab61187, with src/phase.ts `trailerValues` (keeps any value matching `^\S+\s+\S`) and `trailerCitedPaths` (first token is the path) read. Result: landed suite-guard commit 63576bc9 carries free-text trailers ("tests/isolation.ts design suite-guard.md pick 1: ... no test body or expectation changed") accepted by the land gate. Cleanup: none (read-only). Limits: a reason whose second token starts `ledger:` reads as a cut-ledger line; the frozen guard (`requireFrozenCitations`) is a separate path check not observed here.
- Positive controls and archived plans, free, door A, 2026-12-07: `git -C /home/ivan/Work/infra/tamdoma/framework show -s --format=%B 931e540f4e 8a5f5899f8`; read /home/ivan/Work/infra/akrogon/issues/closed/seat-run-fence/run-fence/plan.md and /home/ivan/Work/infra/akrogon/issues/closed/land-check-deadline/land-leg-deadline/plan.md (both present in the registered checkout). Result: 931e540f4e restored operator-approval refusing/allowing checkpoint cases, a charge-snapshot regression catcher (real regression c75678987b / fix 4b7add61ab) and spend cases (shipped caps, no-manifest zeros) that had no surviving catcher, while a redundant MISSING_ENV case stayed deleted; 8a5f5899f8 replaced a deleted 31-probe replan matrix, the sole catcher of the documented interrupted-replan recovery contract, with one kill arm per commit mechanism at 2.89 s. Cleanup: none. Limits: reads commit messages and plans, not the tests' current behavior.
