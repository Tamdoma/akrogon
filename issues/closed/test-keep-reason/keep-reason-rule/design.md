# Design: keep-reason-rule

## Binding decisions, verbatim

### Signposts (forks/signposts.md `## Taken`, A's picks under full autopilot, 2026-12-07)

A's picks under full autopilot, 2026-12-07: 1a 2a 3a 4a 5a 6a. Not operator words.

Traps each taken route was shown to avoid:
- 1a: the suite growing with every change. Recorded run by default for goals and fixed bugs; a kept case needs a reason and no existing catcher; a full replacement deletes the old case. Accepted cost: an old goal with no kept test can break later without going red.
- 2a: a counter that cannot judge worth. Planner decides and records the reason; reviewer reads it; a reasonless case is a Fix. No new code.
- 3a: a label anyone can attach. Shared rule in every repo; the reason answers "what later change could pass green while a user gets a wrong result, and which kept test would miss it"; kinds are examples; repo docs may add kinds.
- 4a: losing the only check of seat delivery. Existing tests untouched ("o1" holds); slow cases and timeout recorded only.
- 5a: the false-green fix waiting on a rule change. run-check-truth first, then test-keep-reason, `akrogon next` after each; no two open leaves edit one file.
- 6a: paying to prove text a reviewer can read. $0; #197 closes on merge; a dated git count after the next 10 leaves.

What the session prioritizes and gives up: it fixes run-check's false results first, then stops new tests piling up in every repo with a reviewer-judged reason and no counter, for $0. It gives up cutting akrogon's existing tests and a paid proof that seats follow the new text.

### Carriers: where the keep rule is written (forks/carriers.md `## Taken`)

A's pick under full autopilot, 2026-12-07: 1a. Not operator words.

Decided by: signposts 1a and 3a, and the plan evidence (map-merged Shared facts).

Binding shape (version 2, after the final-shape check): slots/final-shape.md items 1 to 4 verbatim.

Rejected: 1b (seats follow their own copy), 1c (third rule beside two read past), policy text in docs/reference/checks.md (forces a wait on the run-check leaf for no need).

Standing dissent: none.

### Recorded run: what it is for any goal (forks/recorded-run.md `## Taken`)

A's pick under full autopilot, 2026-12-07: 1a. Not operator words.

Decided by: signpost 1a. 1b would bring back the trap 1a was shown to avoid (the suite growing with every change).

Binding shape (version 2, after the final-shape check): slots/final-shape.md items 5 and 6 verbatim.

Rejected: 1b (keeping stays akrogon's default), 1c (vacuous greens), commit-then-delete within the leaf (B: two trailers and churn for a file that ends unchanged).

Standing dissent: none.

### Keep reason: form, bar, removal, replacement (forks/keep-reason.md `## Taken`)

A's pick under full autopilot, 2026-12-07: 1a 2a 3a 4a. Not operator words.

Decided by: signposts 2a (planner decides, reviewer reads, weak is a Fix) and 3a (reason as a question, kinds as examples).

Binding shape (version 2, after the final-shape check): slots/final-shape.md items 7 to 10 verbatim.

Rejected: 1b (label), 2b (reviewer taste), 3b (extra round per removal; C: pressures B to downgrade the Fix), 4b (growth).

Standing dissent: none (D's removal dissent withdrawn in map-rebuttal-D.md).

### Fix-time: does a fixed bug add a test (forks/fix-time.md `## Taken`)

A's pick under full autopilot, 2026-12-07: 1a. Not operator words.

Decided by: signpost 1a.

Binding shape (version 2, after the final-shape check): slots/final-shape.md item 11 verbatim.

Rejected: 1b.

Standing dissent: none.

### Binding shape (slots/final-shape.md, version 3), items 1 to 13 verbatim

#### K1 carriers

1. Standing-design holds the full rule, including its line beginning "A slow or live-run leaf fixes another leaf's bug in-branch", whose "each such fix gets a fail-first test in the owning code's own tests" becomes a fail-first recorded run, with a test only under item 7 [lr: B V2]. Every sentence that contradicts it is rewritten in place in the same leaf: the compact proof line in plan-issue `## plan.synthesis`, implement-issue `## implement` and check-issue `## check.review`; plan-issue's inline paragraphs and its subagents paragraphs; implement-issue's "A test exists only" and "Tests are locked after planning" paragraphs and its check.fix test lines; skills/implement-issue/brief-template.md `## 2. Numbered acceptance criteria` and `## 8. Done-when, evidence and report` [corr: B R2, C K1]; check-issue `## check.review` and `## check.repair`; skills/AREA.md proof-order line; docs/guide/09-lifecycle.md `### Planning (plan.synthesis)` proof-order and `Test-Change:` paragraphs and `### Repair (check.repair) and exceptions (check.fix)` fixed-bug line [fc: C 4]. No third paragraph beside the old ones.
2. Subagents mode ("Before writing the criterion tests"): the condition tracing (or the traced reason a condition cannot break) stays at planning. A reachable violation is recorded beside it in plan.md when a temporary edit can show it at planning; otherwise item 5's deliberate break at implement shows it [fc: D F5]. A case is kept only under item 7's keep rule.
3. A Direct leaf writes plan.md too (chart-issues `## Direct route` step 3), so the keep reason goes in plan.md and the trailer as on any leaf; no Direct-only keep-reason location text [fc: D F1; lr: C 2].
4. Untouched: docs/reference/checks.md (it already delegates "whether a test may change" to check-issue), docs/reference/state-and-phases.md, docs/guide/10-merging.md, docs/guide/07-build-route.md, docs/pictures/*.svg, src/, tests/, merge-issue. No blocked-by on run-check-stdin-and-leftovers (no shared file).

#### K2 recorded run

5. A recorded run is a run the leaf itself makes of the real product for any done-criterion or fixed bug, its output kept through `akrogon run-check` under lifecycle-rules `## Kept command output` (its exemptions stand: a proof of run-check's own input handling uses the leaf's entry directly, as the run-check leaf's design says) [corr: D K2]. Build, boot and browser runs are one case of it and keep their extra rules.
   - Red: a fixed bug shows red before (base or pre-fix head) and green after; new behavior shows red before in plan-issue's `criteria-red` run (an absent command or wrong output on the base counts) or one deliberate break of the real code at implement. Both are quoted.
   - Fixture: when the behavior needs setup the product command alone cannot make (a temporary repo, a strict fake binary, two concurrent processes), the recorded run is a throwaway script or test file using the repo's existing test helpers, kept outside the worktree (the leaf folder or a temp directory), run through `akrogon run-check`, never committed [corr: B R1]. It imports the product and the helpers by the leaf worktree's absolute path, takes packages only through those repo files, and runs with the worktree as working directory, so it tests the leaf's code and never the registered checkout's [fc: B P1]. The report quotes its command and decisive lines with the worktree head as the revision; it is not rerunnable after the owner closes (signpost 1a's accepted cost).
   - Quote: the command, revision, the `check` line when run-check ran (otherwise the exempt command's own result or receipt) [fc: D F4] and the decisive result lines, in report.md (red-before in plan.md, B's in review-B.md); never a path alone, since owner close deletes logs.
6. A plan whose every criterion is a recorded run or an existing kept test commits no test at plan.synthesis (`Red run:` lists the recorded runs' red, or `none` with the reason).

#### K3 keep reason

7. A test case, step or assertion joins the suite, in a new or existing file, only with a keep reason and only when no kept test already catches the failure. The reason, in plain words: the later change that could pass green, the wrong result a caller or a person then gets, and the nearest kept test that would still pass (or that no searched test reaches that boundary). Kinds (login and access, money, data loss, outside contracts, crash and recovery, races, migrations) are examples; a repo's own docs may add kinds. Written in plan.md beside the criterion (review-B.md for B) [lr: B V1, C 2, D F1] and in the `Test-Change:` line of the commit adding it, replacing "naming the gap it fills" and "citing no source". One reason may cover related steps catching the same failure, not an unrelated case. Free text, no format check.
8. Review bar: an added case, step or assertion is a Fix when its reason is blank, lacks any of item 7's three parts (the later change, the wrong result, the nearest kept test or the searched boundary) [fc: D F3], is generic ("regression guard", "covers criterion 3", "a future refactor might break this"), or B names a kept test that already catches it. A complete reason B reads differently is a Nit. A coverage gap on a criterion already proven stays a Nit, never a Fix asking for a test over the planner's recorded run [fc: C 2]. "Extra cases and coverage gaps are Nits" is replaced by this.
9. Removal: B repairs that Fix in check.repair by removing only what this leaf added (a new case, or an assertion added inside an old case: the addition, not the case) [corr: D K3], only while the criterion stays proven by a quoted recorded run or a kept test; when the addition was the criterion's only proof, B first runs and quotes the criterion's recorded run in review-B.md, handing the Fix to A only when B cannot run it [fc: C 3]. B never writes a reason for the planner [corr: B K3]. "B never deletes a case" stays for base tests with this exception and item 10's named.
10. Replacement: a new kept case that catches every failure an old case caught deletes the old case in the same commit; the trailer names the old case and its survivor; the survivor is shown red under the old case's bug or one deliberate break (standing-design's deletion line); when planning cannot show the survivor red under the old case's bug (always under inline, where planning makes no product edit, and whenever the replacement tests new behavior), that red is shown at implement by the deliberate-break run [lr: C 5], and the old case is restored when the survivor stays green [fc: B P4]; a partial overlap keeps both. implement-issue ("Tests are locked") and check-issue ("a change or deletion without a real cited source is a defect") both name this deletion as an exception [fc: B P4]. A missed full duplicate is a Fix; B deletes the old case only with that same survivor evidence in review-B.md [corr: C K3]. On a Direct leaf B does not repair: A makes the item 9 removal and the item 10 deletion in check.fix and B re-checks [fc: D F2; lr: D F1]. Item 8 decides Fix or Nit only; the deletion exceptions are items 9 and 10 alone [lr: D F5].

#### K4 fix-time

11. A fixed bug's red-before and green-after run is its record; a step joins a kept test only under item 7 (a bug that escaped can be the reason, not automatically). "A fixed bug gets no new test file by default" becomes "no new test, case or step by default". Applies to implement, check.fix and check.repair. check.repair's "a criterion proof missing only a case" becomes a missing proof, given a recorded run first and a case only under item 7. A recorded red/green run accepting B's code repair already counts as the proof half of a pair in `--pairs` (check-issue `## check.repair`), so no new pair rule [fc: B checked]; Direct leaves have no `--pairs` [fc: D F2].

#### K5 count step

12. A door step on main, recorded in this chart's CHART.md `## Pending steps` and its `## Autopilot` `pending step:` line, and named in the pass-end line. After the leaf lands: count the first ten akrogon leaves whose plan.synthesis (or `akrogon direct` start) began after the release carrying the rule, the start read from issues/timings.jsonl `visit_start` rows [corr: B, C K5; fc: B P2]; leaves landed meanwhile that planned under the old text are listed separately and labelled [corr: D K5]. Per leaf, from issues/merge-attempts.jsonl `built_on..tested_top` over files whose name matches the `basenames` patterns in src/test-files.ts (`*.test.*`, `*.spec.*`, `*.e2e.*`, `*_test.*`), anywhere in the repo, the selector the baseline uses [fc: B P2, C 1; lr: B V5, D F4]: cases (a line starting with `test` or `it`, `.serial` and `.each` included) and lines added and deleted, zeros included; an attempt row covering several members is read once and labelled; spot-read the trailers. Baseline taken at charting: the ten leaves merged before (keyring-launch-rule to suite-guard): cases +39/-3, test lines +1,784/-66. Evidence for the operator, never a gate. B's dated report is not filed: autopilot has no filing step for a reminder and the chart shape names the `pending step:` line.

#### Done-criteria (door's, for the leaf)

13. The reviewing seat reads the diff and finds: (a) no carrier in item 1 still limits a recorded run to build, boot or browser, says an added case "cites no source", calls extra cases Nits, or limits the fixed-bug default to new test files ("no new test file by default") [fc: C 4]; (b) items 5 to 11 are stated where each seat acts (planner both modes, implement, worker brief, review, repair, Direct); (c) walking the two archived plans (/home/ivan/Work/infra/akrogon/issues/closed/seat-run-fence/run-fence/plan.md, /home/ivan/Work/infra/akrogon/issues/closed/land-check-deadline/land-leg-deadline/plan.md, absolute paths in the registered checkout) through the new plan-issue text gives recorded runs, not kept cases, for criteria with no keep reason, and two positive controls stated in the design in one line each (a restored spend and checkpoint check; a fast crash-recovery case for a deleted replan matrix) still pass item 7; B records the result per plan and per control in review-B.md [fc: B P3]. The leaf's own `akrogon verify` runs the existing `checks` (links, em dash, run-check words) as the lifecycle gate. No new test, no paid run.

### Exclusions

- Count step (forks/count-step.md, final-shape item 12): a door step on main after land, not this leaf's work.
- Signpost 4a: no existing test is cut or edited; slow cases and the 120 s timeout are out.
- Signpost 2a: src/phase.ts and every code gate stay as they are.
- Signpost 5a: run-check-stdin-and-leftovers owns docs/reference/checks.md, src/AREA.md and learnings/LESSONS.md; this leaf edits none of them.

/home/ivan/.claude/skills/chart-issues/assets/standing-design.md (release dab61187 at handoff). Interpretation for this leaf: the leaf changes text only, so every done-criterion is a model-choice reading: the reviewing seat (B) decides, on the diff and each named carrier read whole, and records the result per criterion in review-B.md; no test, case or recorded run is added for it, since no product command changes and a test of prose wording is refused (check-issue `## check.review`). The leaf's own `akrogon verify` runs the destination's `checks` (links, em dashes in docs, the run-check words other skills keep) as the lifecycle gate, not as a done-criterion. No paid session (signpost 6a). The seats implementing this leaf run under the installed skills; the new text governs leaves planned after the release carrying it. This file edits skills/chart-issues/assets/standing-design.md, the door's own skill: the change reaches chart doors at the next release link.

## Leaf architecture

Owned surfaces: skills/chart-issues/assets/standing-design.md, skills/plan-issue/SKILL.md, skills/implement-issue/SKILL.md, skills/implement-issue/brief-template.md, skills/check-issue/SKILL.md, skills/AREA.md, docs/guide/09-lifecycle.md.

Exclusions with their owners: src/ and tests/ (no change, signposts 2a and 4a); docs/reference/checks.md, src/AREA.md, learnings/LESSONS.md (run-check-stdin-and-leftovers, signpost 5a; checks.md `## Test-change refusals` already delegates whether a test may change to check-issue); docs/reference/state-and-phases.md, docs/guide/10-merging.md (they describe the path gate, which does not change); docs/guide/07-build-route.md and docs/pictures/*.svg (they state no keep rule); skills/merge-issue/SKILL.md (land gates unchanged); skills/lifecycle-rules.md (its `## Kept command output` is cited, not changed); skills/chart-issues/SKILL.md (the Direct route already writes plan.md, step 3).

Consumers that rely on the changed text, each checked:
- `requireTestChangeCitations` and `trailerCitedPaths` in src/phase.ts read only the path token of a `Test-Change:` value (`trailerValues` keeps any `<path> <non-empty text>`; a second token starting `ledger:` is read as a cut-ledger line). The keep reason is free text after the path, so the gate needs no change; a reason never starts with `ledger:`. Proof: readiness.yaml `proofs`.
- The frozen guard (`requireFrozenCitations`) is a separate path check: after the plan.synthesis to implement move, a later edit to a recorded test path (B's removal under item 9, A restoring a base case under item 10) needs a `Test-Change:` trailer on the last commit touching that path or a later one; a planning-era trailer for the same path does not count. The land gate reruns both guards. No code change (lr: D).
- Kept tests that read these files: tests/run-units.test.ts reads `akrogon run-check`, `akrogon log`, `akrogon stop-run` and `pkill -f` and the standalone exception in implement-issue, check-issue and brief-template, and the kept-output exemptions (`akrogon verify`, `merged`, `fetch`, `push`) in brief-template `## 8.` (lr: C); tests/lessons.test.ts runs check-issue's line starting `bun -e `; tests/docs-links.test.ts checks links and the `lesson-rule.md` link in each seat skill; tests/docs-em-dash.test.ts refuses em dashes in docs/ (skills allow them) and the retired phrases "manual mode", "manual route", "quick fix" and "autopilot signposts" (case ignored) in README, docs and tracked skills markdown, all seven owned files included (lr: B); tests/run-check.test.ts reads `bun test ./tests/` in skills/AREA.md. The rewrite keeps each of those strings.
- check-issue `## check.repair` already counts "a reproduction, a recorded run, an added case or a corrected test" as the proof half of a pair, so `--pairs` needs no new rule.
- On a Direct leaf B reviews and A repairs in check.fix (chart-issues `## Direct route` step 4); binding item 9's Direct variant follows that.

Positive controls for criterion 4, one line each (framework commits, read 2026-12-07, readiness `proofs`) (lr: D): framework 931e540f4e restored operator-approval refusing and allowing checkpoint cases, a charge-snapshot regression catcher and spend-cap and accounting cases that had no surviving catcher, while a redundant missing-credential case stayed deleted (keep reason: a later change could let an unapproved run proceed or overspend with every other kept test green); framework 8a5f5899f8 replaced a deleted 31-probe replan matrix, the sole catcher of the documented interrupted-replan recovery, with one kill arm per commit mechanism at 2.89 s (keep reason: a later change could lose data on resume after a crash with every other kept test green).

Open for the plan: the exact wording in each carrier, and whether a seat skill states the rule whole or in a compact line that cites standing-design's line by name, provided each carrier satisfies criterion 2 and the compact line reads the same in plan-issue, implement-issue and check-issue.
