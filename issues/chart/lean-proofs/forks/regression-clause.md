# Fork: regression-clause

## Question

standing-design.md:14 says "keep every test that guards a real past regression". implement-issue/SKILL.md:58 and check-issue/SKILL.md:55 restate it. Under 4a, build, boot and browser runs are one-time proofs. The framework correction (scoped-verify.md `## Taken`, the note after C's) asks for this wording to be replaced. What happens to a kept test that guards a real past regression and builds, boots or drives a browser? Options:

- a. It stays. Past regressions keep their kept test, heavy or not.
- b. It is replaced: by a small deterministic test that catches the same bug when one exists, else by its recorded run, with the heavy test deleted with its reason.
- c. No change to existing tests. Only new regression proofs follow L1. Existing heavy tests are cut only by an operator-approved cut ledger (standing-design.md:14).

Constraint from proof-home Taken: the rule is written once at standing-design.md:14, and the seat skills keep only their action.

## Findings

Merged from slots/regression-clause-A/B/C/D.md (Part 2).

- R1. All four pick b: a build, boot or browser test is not kept because it guards a past regression. It is replaced by a small deterministic test shown red under the same bug in the same diff, else the bug's recorded run is kept as the record (A,B,C,D). Evidence: operator 2026-12-06 (framework scoped-verify.md:9) "The e2e tests happen only when we're doing something for the first time, and then the smaller tests keep the most crucial deterministic components safe"; framework Q1 only-catchers get a fast replacement red under a plant (B,C,D).
- R2. When only a recorded run remains, the record states which recurrence is no longer caught automatically. If the owning contract requires ongoing detection, that gap is resolved before deleting (D).
- R3. Who deletes and when differs:
  - A, C: a leaf that touches the heavy test within its ownership replaces it. Untouched heavy suites change only under a cut ledger. C cites operator 2026-10-03 agent-test-rules/forks/test-worth.md:22 (Q6 6a): "Applies whenever a seat touches tests. Foreclosed: 6b one-time prune leaf per repo".
  - B, D: only a leaf whose contract or an approved cut ledger names the test. No opportunistic cleanup by an unrelated leaf or a delegated worker (D, implement-issue:58).
- R4. A ledger waives the per-file deletion source. It is not the only route, and it does not cover editing a mixed test file (D, docs/reference/checks.md:124-130,165-166). Individual deletions carry their own `Test-Change` (C, src/phase.ts:662-672,715-735).
- R5. Seat actions: implement-issue:58 drops "keeping tests guarding real past regressions" and keeps delete-with-reason plus the replacement record. check-issue:55 drops "tests guarding real past regressions stay". It raises a Fix for a deletion only when there is no replacement red under the bug, no stated loss and no source. It raises no Fix asking to keep or add a heavy test (A,B,C,D).
- R6. akrogon itself has no heavy test to cut: 0 of 312 test files use playwright, chromium, astro build or wrangler (B). This leaf deletes nothing in client repos (5a).
- R7. The 10-03 operator words "Keep every test guarding a real past regression" (test-worth.md:22) are narrowed by the newer 12-06 words and 4a. They need a dated correction line beside the test-stacking.md one (A).

## A's proposed shape

standing-design.md:14 replaces "keep every test that guards a real past regression" with: "keep every small deterministic test that guards a real past regression; a test that builds, boots or drives a browser is not kept for that reason: a leaf that already changes that test within its ownership, or whose contract or an approved cut ledger names it, replaces it in the same diff with a small deterministic test shown red under the same bug, or, when no small test can show the bug, keeps the bug's recorded run and states which recurrence is no longer caught automatically; a leaf whose contract requires ongoing detection resolves that before deleting." The proxy clause stays.

- Reason for the gate: test-worth 6a scope ("whenever a seat touches tests") still holds and its keep-every-test part is narrowed by 12-06 (2a: the newer operator words win). "Touches" means the leaf already changes that test file for its own criterion, inside its ownership, so no unrelated cleanup happens (D's concern).
- Seat lines as R5. Door step: dated correction on test-worth.md:22 with the test-stacking.md one.

## Taken (A's pick, semi-autopilot, 2026-12-06)

b, with the gate in A's proposed shape, which B, C and D accepted in rebuttal, plus their corrections (marked).

standing-design.md:14 replaces "keep every test that guards a real past regression" with one clause carrying these terms:
1. A small deterministic check that catches a real past regression is kept. One surviving check per bug is enough, so the duplicate rule still applies (D).
2. A kept test that builds, boots or drives a browser is not kept for being a regression test. This applies to any such kept test, labelled or not, so the label cannot decide the work (B).
3. Gate: a leaf whose plan already changes that test for its own criterion, inside its ownership, or whose contract or an approved cut ledger names it (A; "plan" B). The planner plans the replacement at plan.synthesis, and B handles it in check.repair under its correction rule. No new implement-phase exception, and never a worker (C, implement-issue:58,65). In a mixed file only the heavy stage goes, not unrelated cases (D).
4. Replacement in the same diff: an existing or new small deterministic check shown red under the same bug, or under one deliberate break for a test with no named bug (B, test-worth.md:23). When no small check can show it, an existing recorded run is kept where one exists, and the record states which recurrence is no longer caught automatically. No fresh build, boot or browser run is made only to delete a test (B, C, D).
5. A leaf whose contract requires ongoing detection resolves that before deleting (D).
6. The proxy-for-a-model's-choice clause stays.

Seat lines:
- implement-issue:58 drops "keeping tests guarding real past regressions" and keeps its action: change or delete a test only under its existing exceptions, with the replacement or the stated loss recorded.
- check-issue:55 drops "tests guarding real past regressions stay". B raises a Fix for a heavy-test deletion when any obligation is missing: a valid source or `Test-Change`, the gate, a feasible small replacement red under the bug (or the existing run with a stated loss when none is feasible), or contract-required detection. B raises no Fix asking to keep or add a build, boot or browser test (C, D: the rule is OR, which corrects R5's AND).

Door step: one dated correction on agent-test-rules/forks/test-worth.md covering :21 (Q5 boundary list with browser) and :22 (Q6 keep-every-regression-test), beside the test-stacking.md line (A, B).

Scope: #194 changes policy and fixture wording, not suite membership. It deletes no test in akrogon or client repos (D; R6's keyword count is not proof of zero heavy tests, D).

Rejected: a (heavy regression tests stay) and c (ledger-only cuts), on 12-06 operator words and test-worth 6a's touch scope. Also B's and D's first gate (contract names it), withdrawn by both.

Corrections 2026-12-06 after the focused check (slots/rerun-record-B/C/D.md Part 1):
- Point 4: an existing run lives only while its log does. Logs are deleted at owner close (docs/reference/checks.md:155) and prune removes closed owner folders (docs/reference/commands.md:66). So the deleting leaf's report quotes the old run's command and result lines, not a path. When no run survives, the report states that plainly with the loss, and B checks the stated absence and loss rather than asking for a log that no longer exists (B, D).
- Correction to the line above (D, slots/playwright-D.md Part 1): a surviving report that already quotes the observation is enough. Absence is stated only when no surviving source shows it.
- Point 3: under inline, implement makes the one deliberate break (implement-issue:54). The plan names the bug to plant, so that break is the old bug (B).

Standing dissent: none.

## Needs

none
