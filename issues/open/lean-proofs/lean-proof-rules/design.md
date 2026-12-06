# Design: lean-proof-rules

## Binding decisions, verbatim

### issues/chart/lean-proofs/forks/signposts.md

## Taken

Operator 2026-12-06 (door t57w, verbatim): "1a | 2a | 3a | 4a | 5a | 6a | 7a"

Traps each taken route was shown to avoid:
- 1a: a list full of issues nobody will fix. Every close carries a reason other than age (decided earlier, owned by another tool, or no harm for 30+ days with a check-only fix). Accepted cost: a closed issue's lesson line stays and /learn-issues may file it again.
- 2a: keeping a fix whose doc text was deleted (#174 reopens); operator decisions hold (#180, #184 close as decided); A's earlier picks (#173, #181) stay unless evidence is newer.
- 3a: guards nothing calls, and a repeat of the load-157 incident. Code only with real harm, an existing or unreachable text rule, and an existing code point, preferring a removal.
- 4a: losing cheap CLI tests that catch real bugs. Build, boot and browser runs become one-time run-check proofs with the log in the report; small CLI and HTTP tests stay; all 11 carriers reworded; the 2026-12-04 test-stacking decision gets a dated correction line.
- 5a: charts stuck waiting on another door or on the operator. No leaf outside akrogon; another repo's part is filed as a seed to it; machine changes are recorded for the operator.
- 6a: two leaves clashing in one file, and t126's land-light-runs staying blocked. About 7 charts by area, no two open leaves editing one file; order #194, seat full-suite fence (#191, #193, #192), #166, run-check false results (#176, #174, #173, #171), the rest; #191 and #193 charted here with one message to t126.
- 7a: paying to prove text a reviewer can read. No paid model sessions unless a done-criterion cannot be shown otherwise, then the standing 2026-11-23 grant with the reason.

What the session prioritizes and gives up: it closes quiet, check-only and already-decided issues and fixes real harm first, in akrogon only, with no paid proofs. It gives up permanent guards for rare same-user shell mistakes and any fix inside hc, herdr-app or framework.

### issues/chart/lean-proofs/forks/proof-home.md

## Taken (A's pick, semi-autopilot, 2026-12-06)

c, with these terms:

1. One full home: standing-design.md:9-14 holds the whole order and every qualifier: the L1 one-time run and its rerun trigger, the L2 naming rule, the fixed-bug default and the green-under-break run (A,B,C,D; green-under-break detail A,B,C).
2. One compact line, the same string in plan-issue, implement-issue and check-issue. It holds the L1 rule (build, boot and browser runs are one-time `akrogon run-check` proofs with the log in the report, never a test file), the four form names in order, and the fixed-bug default. Qualifiers stay at the home only, so the line cannot grow into option b (B condition, C).
   - Why the implement and check seats get it too: they pick or audit a form with no plan entry. A bug proven at review takes the fixed-bug form (check-issue:89, implement-issue:58). B audits a new file against the earlier forms (check-issue:39). Standalone implement has no plan or design (implement-issue:23,89-91) (B,C rebuttals).
   - In plan-issue the line sits in a paragraph both modes read, and :41 (inline) and :63 (subagents) both refer to it. :63's "A writes a test for each done-criterion" is qualified for a criterion whose proof is a one-time run (D F5, B).
3. Each seat keeps its own action: the planner picks and records the form and its rerun trigger, the implementer runs it and adds no suite case for a one-time run, and the reviewer judges what the proof shows (D, B). The trigger duty goes in the shared plan paragraph, because plan-issue:49 is subagents-only by :39 (D).
4. The delegated brief (brief-template.md:13) carries the concrete choice: which proof, who runs it and what the unit returns, e.g. "A records the browser run; this unit adds no browser test". "Workers write no tests" is scoped to delegated leaf work (D). brief-template.md:47 is reworded to the one-time run-check log (C). brief-template.md:53 goes, since standing-design.md:10 holds it (B,C).
5. shapes.md:293,431 drop the four-form parenthetical and point to standing-design (B,C). skills/AREA.md:31 and docs/guide/09-lifecycle.md:106 keep one reader sentence (A,C).
6. Proof: no committed wording test (LESSONS.md:21) and no paid run (7a). One recorded run-check listing every hit of the retired phrases under skills/, docs/ and tests/ goes in the report as an inventory, with a disposition per hit (A,C,D). The reviewer traces what each actor receives in four cases: a first browser capability through both planner modes and a delegated brief, the existing greet CLI regression, a bug fixed at review, and a past-regression browser test (C,D). Repo checks (docs-links) stay green.
7. Release lag: the carriers ship together. An approved plan or issued worker brief is not reinterpreted (D, B).

Corrections to Findings: F2, the design's installed path is readable from every harness (land-leg-deadline/design.md:41 resolves into the release). The gap is that no instruction makes the planner use it when choosing a form (D). F3 now reads "its own action plus the compact line" (B).

Rejected:
- a (A's view): seats are not sent to the home when they pick a form.
- B's second full copy in plan-issue only: withdrawn by B, since it misses check and standalone.
- D's planner-only read instruction: implement and check also pick forms (point 2).
- B's pass/fail zero count on "kept end-to-end test": a correct rewording elsewhere is fine, but a quoted old phrase in a reworded carrier would be judged by the reviewer, not a count (C,D).

Corrections 2026-12-06 after the focused check (slots/regression-clause-B/C/D.md Part 1):
- Point 3: the trigger duty stays at plan-issue:49. Inline reaches it through :41 already, so no shared paragraph is added (B, D).
- Point 2: standalone is implement-issue:89-91 and has its own implementation/brief.md (B). plan-issue:43 (inline criteria-red) and :61 (planning-time failing case and deliberate break) are qualified with :63, so a first build, boot or browser capability is not run red at planning and gets no recurring test (C, D).
- The compact line says "not kept in the suite" rather than relying on "one-time" alone. In-leaf reruns after a repair (check-issue:97, implement-issue:64) still apply. Naming the two kinds of rerun apart goes to rerun-record (B).
- implement-issue:58 and check-issue:55 drop their restated boundary clause "(CLI, HTTP, browser, DB) ... E2E only where" and keep the action. The boundary list lives at standing-design.md:13 only (C).

Standing dissent: B, one pass/fail count on the exact old phrase. D, no compact line in the implement and check seats.

Carried to regression-clause: implement-issue:58 and check-issue:55 restate "tests guarding real past regressions stay". That fork rewrites them with standing-design.md:14 (C).

### issues/chart/lean-proofs/forks/regression-clause.md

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

### issues/chart/lean-proofs/forks/rerun-record.md

## Taken (A's pick, semi-autopilot, 2026-12-06)

A's proposed shape, accepted by B, C and D in rebuttal, with their fixes (marked):

standing-design.md:9 run clause: "a run that builds, boots or drives a browser is a recorded run through `akrogon run-check`, made when a capability is first built, kept out of the suite and adding no new test file; the leaf report quotes its command, the revision, the `check` line and the output lines that show the criterion, cites an artifact only when the criterion needs one, and names a tool version only when the revision cannot recover it or the version change is what is proven; inside the leaf it follows the plan's rerun trigger; a later leaf repeats the run for an already-proven capability only when it changes the tool that builds, boots or drives a browser, that tool's config in a way that changes how it does so, or its toolchain version."

- First-build case explicit, and "repeats ... for an already-proven capability" (B, C, D). The `check` line and the artifact when needed are kept (D). "Kept out of the suite, adding no new test file" means an existing opt-in driver script may make the run (D).
- The compact seat line (proof-home point 2) carries the trigger in a few words, "on first build, or when a later leaf changes that tool, its config or toolchain", so a planner who skips the home still sees when a run is owed (C). This is the one qualifier the line holds.
- "Rerun trigger" keeps its in-leaf meaning. The later case is "a run the leaf owes", with no new term (B, RR5).
- plan-issue:49: no new rule. brief-template.md:47 replaces "a path to any required end-to-end artifact" with the quoted command, `check` line and result lines (B,C,D). check-issue:55 gains the net: a final diff that changes such a tool, its config or toolchain, or first builds such a capability, with no run quoted in the report is a Fix. B asks for no run when the diff touches none (B,C,D). :97 stays.
- Versions per D, which B adopted.

Rejected: b (index) and c alone (review as the only owner).

Standing dissent: none.

### issues/chart/lean-proofs/forks/playwright-line.md

## Taken (A's pick, semi-autopilot, 2026-12-06)

b. standing-design.md:10 becomes: "A build, boot or browser run is made only when a smaller deterministic check cannot show the behavior or wiring, or when a criterion asks for it, and follows the run clause above. A browser run uses the driver the repo names as its own, else one the repo or machine already has, headless, with no video, through `akrogon run-check`, committing no spec or test file; a non-browser run uses a real request or invocation. The run-check exit and the quoted result lines that show the behavior judge it, never a zero exit, screenshot or trace alone. A dependency is added only when no existing driver can run the proof and the leaf contract names it, pinned in the repo's lockfile and kept for later runs; never a global install, and never a suite case kept to keep a tool runnable." The "blocking `checks` commands judge the exit code" sentence goes (A,B,C,D).

- Driver order: B's "the repo names as its own" first, which settles framework (blepsis), then an existing one (A,B,C,D).
- Dependency per C and D (PL5). B's "never add" is rejected because a repo with no driver would have no way to make a run its criterion needs. The contract-names-it gate stops drive-by installs.
- PL4 (D) is held by the run clause and the compact line. No extra words.

Rejected: a (Playwright only) and c (drop :10).

Standing dissent: B, no dependency is ever added for a one-time run.

### Exclusions

- forks/consolidation.md `## Taken`: the 11 closes and the other five charts are not this leaf's. plan-issue/SKILL.md's "a whole run the brief names stays" sentence (#192) belongs to the seat-suite-fence chart and is not edited here. Because 6a is per file, the seat-suite-fence leaf that edits plan-issue/SKILL.md is not handed off until this leaf lands (recorded in issues/chart/seat-suite-fence/CHART.md) (B).
- The dated correction lines on issues/chart/solo-leaf-implement/forks/test-stacking.md and issues/chart/agent-test-rules/forks/test-worth.md are door steps on main (paths under issues/ are never a leaf's).
- No test is deleted and no suite membership changes, in akrogon or any client repo (regression-clause Taken, Scope).

/home/ivan/.akrogon/releases/96d7175c3100ff248cac2b3894751f22250f081e/skills/chart-issues/assets/standing-design.md, read in the repo as `skills/chart-issues/assets/standing-design.md`. This leaf rewrites that file's proof lines, so its current interpretation is the one the decisions above set, not the text at the base. The proof of this leaf is text a reviewer reads: no committed wording test (learnings/LESSONS.md:21), no paid run (7a). The repo's existing `checks` (docs-links among them) stay green.

## Leaf architecture

Owned surfaces:
- `skills/chart-issues/assets/standing-design.md`: the proof-order line, the end-to-end evidence line, the boundary line and the deletion line. The model-choice, machinery, script and recorded-output lines are unchanged.
- `skills/plan-issue/SKILL.md`: one new paragraph holding the compact line, placed directly before the paragraph that splits the inline and subagents paths, so both modes read it (B,C,D). Plus the inline proof paragraph, the criteria-red step, the planning-time failing-case step and the subagents test-writing step, which refer to it. The rerun-trigger paragraph keeps its in-leaf meaning and gets no new rule (rerun-record Taken).
- `skills/implement-issue/SKILL.md`: the test-existence paragraph (proof order, regression and boundary restatements).
- `skills/implement-issue/brief-template.md`: the done-criteria paragraph, the report paragraph and the end-to-end evidence paragraph.
- `skills/check-issue/SKILL.md`: the gap-decision audit (including "crammed into one end-to-end test"), the test-comparison paragraph and the fixed-bug commit paragraph (C). The in-leaf rerun paragraph is unchanged.
- `skills/chart-issues/assets/shapes.md`: the done-criterion template and the handoff audit. Both drop the four-form parenthetical and the "end-to-end" form label and point to standing-design.md (C,D).
- `skills/AREA.md`, `docs/guide/09-lifecycle.md`: one line each.
- `tests/e2e/brake.e2e.ts`, `tests/e2e/fixtures/brake/leaf/design.md`, `tests/e2e/fixtures/brake/repo/tests/e2e/greet.e2e.sh`: wording only. They name the existing small CLI check and do not restate the proof order to the fixture planner (D). All three are test paths (src/test-files.ts), and tests lock after planning (implement-issue), so these edits are committed at plan.synthesis or carry `Test-Change` trailers (B).

The compact line is one string, written once in each of the three seat skills. Everything it leaves out lives at the home only.

Consumers of the changed text: every plan, implement and check seat in every registered repo, and the door's own handoff audit (shapes.md) and leaf designs (standing-design.md). They read the installed release, so the change reaches seats and doors only at the next release link (src/self-update.ts). Plans approved and worker briefs issued under the old text are not reinterpreted.

Open for the plan: the exact compact-line wording, within proof-home Taken point 2 and the rerun-record Taken trigger words.
