# Intake: test-keep-reason

## Scope

A leaf's tests stop growing akrogon's suite by default: a criterion or fixed bug is proven by a run the leaf makes and quotes, and a case stays in the suite only with a stated reason it must keep running (Tamdoma/akrogon#197).

## Provenance

- GitHub: Tamdoma/akrogon#197
- Operator: 2026-12-07 door t57w, full-autopilot switch-on, verbatim below

## Source: operator 2026-12-07 (door t57w, switch-on, verbatim)

OK, chart it all with consultants on full autopilot (active consultants in this tab), and close everything that needs to be closed

## Source: operator 2026-12-07 (door t57w, mid-pass instruction, verbatim)

when you're done with each chart, run akrogon next

## Source: Tamdoma/akrogon#197

# Tests keep growing after #187 and #194: a case or step added to an existing test file needs no keep reason, so akrogon added about 106 test cases and deleted 4 outside one retirement since 2026-12-05

Source: Tamdoma/akrogon#197
URL: https://github.com/Tamdoma/akrogon/issues/197

Origin repo: Tamdoma/akrogon

Unverified intake.

## Observation

While the framework cut its suite under its lean-tests chart, akrogon's own suite kept growing under the rules #187 and #194 landed.

Akrogon main, 2026-12-05 00:00Z to 2026-12-07 morning (`7b8e06f5..496da8fe`):
- Test files 108 to 114, test cases about 1,430 to 1,514, test lines about 60,271 to 65,034, roughly 6% in under three days. Additions: about 106 cases and 5,792 lines. Deletions: 22 cases and 1,029 lines, 18 of those cases in one retirement (`1b37c700`, the pack command). Outside that retirement, 4 cases were deleted and about 106 added. (Consultant B's count. Consultants C and D counted with other path filters and got net +79 cases and +4,578 lines, and +84 cases and +4,640 lines.)
- After #194 alone (`f4738910..496da8fe`): 0 new files, 19 new cases, +1,002/-52 lines. The growth moved inside existing files.

By source (commits matched to the phase exit that first carried them, low confidence for 17 unmatched commits read by subject):
- plan.synthesis criterion tests: about 92% of added cases (B) or 83% of net lines (C), and 10 of 11 new files. Examples: `tests/verify.test.ts` +952 lines, `tests/seat-reset.test.ts` +581, `tests/prune.test.ts` +451, `tests/run-units.test.ts` +418, `tests/scoreboard.test.ts` +307.
- check.fix and check.repair reproductions: about 8% of cases, 0 new files, +355 net lines over 17 commits.
- A replay run on 2026-12-07 (chart pair-repair, 15 past code-plus-proof Fixes repaired by slot B alone) matched this: B added 0 new test files and 1 to 43 permanent test lines per fix, as a case or step in an existing file. A's real repairs did the same.

The proof order's first form is rarely used for new behavior. Across 10 leaves planned after #187 landed (58 criteria): recorded run 6, kept test that already catches it 0, step or case in an existing file 29, new file 12, reviewer's reading 9, unclear 2 (a Haiku tally of each plan.md, three quotes checked). Plans read "a recorded run" as a run that already exists, for example "Form 1 has no recorded run (the filer does not exist yet)" (`issues/closed/rescued-test-seeds/rescue-seeds/plan.md:16`) and "No existing test covers any deadline behavior (the feature does not exist), so the first two forms never hold below" (`issues/closed/land-check-deadline/land-leg-deadline/plan.md:14`). That leaf then added 18 cases and 847 lines to 9 existing files (`0936189c`).

Over the same window the framework went the other way: test files 960 to about 785, test lines about 395,600 to 323,000, verify test leg 835 s to 235 s (`akrogon timing --suite --since 2026-12-05` in the framework).

Akrogon's own suite also keeps slow cases with no limit. The newest merge verify row (`issues/verify-runs.jsonl`, leaf suite-waits, 2026-12-06 21:05Z) shows all 20 recorded slowest cases at 9.3 s or more, 13 over 10 s, the slowest 23.4 s, and a 392 s test leg. `issues/config.yaml:10` runs `bun test --timeout=120000` and reruns every changed test file five more times.

## Location

- `skills/chart-issues/assets/standing-design.md` lines 8 and 10: "A test exists only as the proof of a done-criterion or as the reproduction of a proven bug", the proof order ("The planner decides, under this order, whether a result gets a permanent test"), and "A fixed bug gets no new test file by default: its red-before and green-after run is kept as the record, a lasting check joins a kept small test as a step".
- `skills/plan-issue/SKILL.md` (proof choice at plan.synthesis, line 45: "A criterion the compact line's recorded run proves gets no step or file").
- `skills/implement-issue/SKILL.md` (the tests-locked paragraph: an added case in an existing file "citing no source"; A's one reproduction "when it changes a test file, committed first").
- `skills/check-issue/SKILL.md` (check.review: "a case added to an existing file cites no source", extra cases are Nits; check.repair line 91: "a committed reproduction carrying its `Test-Change` trailer").
- `issues/config.yaml:10` (akrogon's own `test` check).

## Reproduction

Count test files, cases and lines on akrogon main between `7b8e06f5` and `496da8fe`, as above. Consultant scripts and notes: `issues/chart/pair-repair/slots/test-creep-B.md`, `-C.md`, `-D.md` (local, untracked).

## Expected behavior

Not provided as a decision. The operator's direction on 2026-12-07, in their words: "We're removing all the test bloat, and keeping them at minimum to keep the quality as high as possible, while also making sure we don't create e2e tests especially with browsers etc that are run every time. We're cutting and trimming the fat." Under that direction a leaf's tests would not grow the suite by default. A criterion or a fixed bug would be proven by a run the leaf makes and quotes, and a case would stay in the suite only with a stated reason it must keep running.

## Urgency

Medium. Each leaf adds permanent cases, and each runs on every later verify. Nothing removes them, so the suite and verify time grow with every leaf. The framework needed a multi-day epic to cut a backlog that had built up the same way. No workaround beyond manual trims.

## Suspected cause

Supported hypothesis, agent's view (door A t126 with consultants B, C, D, 2026-12-07):
- Main condition: #187 put its brake on the new test file only. A case, step or assertion added to an existing file needs no source and no keep reason (implement-issue, check-issue "cites no source"), so the growth moved into existing files.
- Contributing: every done-criterion and every fixed bug counts as a reason to keep a test ("A test exists only as the proof of a done-criterion or as the reproduction of a proven bug"). Nothing asks why a case must keep running after the leaf, and nothing names what the suite protects. Framework's taken rule keeps a test only for a named keep reason ("a test stays only with a named keep reason ... A small detail ... is not a keep reason even when silent", framework `issues/chart/lean-tests/forks/cut-rule.md` Taken 2026-12-05; "the suite keeps small deterministic tests of the crucial parts", `forks/scoped-verify.md` Taken Q4).
- Contributing: plans read the proof order's "recorded run" as one that already exists, so new behavior skips form 1 and lands as a permanent step (the plan.md quotes above). plan-issue says when a recorded run holds only for build, boot and browser capabilities.
- Contributing: "Each new case ... names the wrong outcome it catches and the smallest input that shows it" is in standing-design but not carried into the seat skills or the `Test-Change` trailer for an added case.
- Not the cause: fix-time tests by A and B. They are about 8% of the growth and add no files.

Files read: the four skill files and `issues/config.yaml` above at akrogon main; framework `issues/chart/lean-tests/CHART.md` and forks `regrowth.md`, `cut-rule.md`, `slow-tests.md`, `scoped-verify.md` (read by the consultants, quoted lines checked by A). Installed skills link to this repo's release, `~/.akrogon/current`.

Not inspected or would disprove: the skill release each plan ran under was not checked, so "after #187" is by commit time. Case counts match `test(` and `it(` at line start and miss `test.each` rows. #194's text has 4 test commits of data, so its effect is unmeasured.

Related reports: Tamdoma/akrogon#187 (closed, delivered: proof order and the new-file brake, which this growth goes around), Tamdoma/akrogon#194 (closed, delivered: build, boot and browser runs as one-time recorded proofs), Tamdoma/akrogon#188 (closed: suite counts recorded on verify rows, no case count). Searched Tamdoma/akrogon, all states, own reports since 2026-12-05 and "test growth proof order", limit 40 and 10.

## Background: proposed, not decided (Ivan Juras via the akrogon door t126 with consultants B, C, D, 2026-12-07)

These options lock nothing.

- P1, record by default, keep by reason (B's pick; C's option 1; D's O1 in a narrower form). Every done-criterion and every fixed bug is proven by a run the leaf itself makes through `akrogon run-check`, red before and green after, quoted in the report. A case, step or assertion is added to the suite, in a new or an existing file, only when the leaf names why it must keep running: a keep class the repo names (framework's are login and access, money and spend, data loss, outside service contract, crash and recovery, races, migrations) or a silent wrong result that reaches a deliverable or an outside system, and only when no kept test already catches it (D). The `Test-Change` trailer for an added case names the class, the wrong outcome and the smallest input, replacing "cites no source". The reviewer judges the reason, as a model's reading. This covers planning (92%) and fixes (8%) with the gate that already exists. Risks: an old criterion outside the keep classes can break later without going red, which the framework accepts for details; seats may stretch "silent" or "crucial"; in akrogon most code is gates and ledgers, so the classes may cover most cases unless the repo's list is tight; logs are deleted at owner close, so only the quoted lines survive.
- P2, fix-time only. A fixed bug's red/green run is the record and no case or step is added unless the finding shows a criterion with no proof. It is P1 applied to fixes and stops only about 8% of the growth.
- P3, supersede in the same diff. A new case that fully replaces an older one deletes it, using the existing standing-design rule ("delete a duplicate only after naming the test that still catches the same bug") rather than a quota. Low yield for new behavior.
- Not proposed: a per-leaf net count gate or line budget (B, D; C offered it as optional). The framework's own `regrowth.md` records projects that removed hard caps within weeks. Counts cannot judge whether a 52-line race check is worth keeping. The framework's K3 count check is repo-owned, and the reason file tends to become routine.
- Separate, possibly its own report: akrogon's own slow cases and timeout. The framework cut cases and runners of 5 s or more and set a 10 s per-case timeout (`slow-tests.md` Q1, `scoped-verify.md` K2). Akrogon runs `--timeout=120000` with at least 20 cases over 9 s. Some slow cases are akrogon's only catchers of seat delivery (23 s, 17 s, 15 s), so a cut needs replacements or recorded runs.
- Positive controls any rule must keep (D): framework `931e540f4e` restored protected checkpoint and spend checks after a trim, and `8a5f5899f8` added a fast crash-recovery case for a deleted replan matrix. A rule that forbids every added case would have rejected both.

## Agent findings

- No open chart or leaf owns Tamdoma/akrogon#197 (`akrogon status --reports`, 2026-12-07T16:51Z). The seed holds no `## Operator decision` heading. Its "Background: proposed, not decided" section is plain intake.
- The operator's 2026-12-06 "o1" (no akrogon-suite-trim chart, issues/chart/lean-proofs/CHART.md Off route) declined cutting akrogon's existing suite. #197 is about the rule that adds new cases, so it is in scope here. Cutting existing cases stays declined.
