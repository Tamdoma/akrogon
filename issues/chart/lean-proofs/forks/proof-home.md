# Fork: proof-home

## Question

#194 rewrites the proof order: build, boot and browser runs become one-time run-check proofs with the log in the report, and kept proofs are small deterministic tests (signposts 4a). The order is written out in full in standing-design.md:9 and restated in plan-issue/SKILL.md:41, implement-issue/SKILL.md:58, brief-template.md:13, check-issue/SKILL.md:89, shapes.md:293, skills/AREA.md:31 and docs/guide/09-lifecycle.md:106 (each restates the four forms). Every leaf design carries the installed path of standing-design.md under `## Standing design` (shapes.md:304). Options:

- a. One home: standing-design.md holds the new order in full. Every other carrier names "standing-design's proof-order line" and keeps only what its own step needs, with no restated list.
- b. Restate everywhere: all 11 carriers get the new four-form wording (what #194 lists).
- c. Mixed: one home plus a short fixed phrase repeated in the seat skills.

What each could break or invite later, and the evidence, goes in the slot notes.

## Findings

Merged from slots/proof-home-A.md, -B.md, -C.md, -D.md. Tags name the slots that wrote the line.

- F1. One full home: standing-design.md:9-14 holds the whole order and every qualifier (L1 one-time run, rerun trigger, L2 naming rule, fixed-bug default, green-under-break run) (A,B,C,D).
- F2. Pure pointers fail: no seat skill links standing-design.md or tells a seat to open it (seat folders link only lifecycle-rules.md and lesson-rule.md; tests/docs-links.test.ts:59-60 bars cross-skill links). Live designs paste a Claude-only path (land-leg-deadline/design.md:41, suite-waits/design.md:29). Standalone implement has no design (implement-issue/SKILL.md:23,89-91) (B,C,D). A bare "see standing design" is insufficient (D). This corrects A's map, which assumed seats reach it through the design.
- F3. Each seat keeps its own action, not the ladder: planner picks and records the form, implementer runs it and adds no suite case for a one-time run, reviewer judges what the proof shows (D). B and C add one fixed L1 sentence in each seat skill so the rule survives a skipped read (B,C).
- F4. The planner needs the order itself, since it picks the form (plan-issue:41, :63) (B,C). B: plan-issue holds a second full copy. C: a compact one-line order in all three seat skills.
- F5. plan-issue:63 ("A writes a test for each done-criterion...") must be qualified too, or delegated planning contradicts :41 (D).
- F6. brief-template.md:13 keeps only the form names plan.md copies into a worker brief; workers write no tests. brief-template.md:53 duplicates standing-design.md:10 and goes (B,C). A browser proof in a delegated leaf is "A records the browser run; this unit adds no browser test" (D).
- F7. skills/AREA.md:31 and docs/guide/09-lifecycle.md:106 keep a one-sentence summary for readers. shapes.md:293 drops its four-form parenthetical and points to standing-design (as shapes.md:433 already does) (A,C).
- F8. Release lag: a merged change reaches seats only at the next release (src/self-update.ts:251-266,285). Carriers ship together. An approved plan or issued worker brief is not reinterpreted (D, B).
- F9. Check: no committed wording test (LESSONS.md:21) and no paid run (7a) (A,B,C,D). One recorded run-check of the retired phrases across skills/ docs/ tests/ kept in the report (A,B,C,D). B: three counts with one right answer (zero old-phrase files, the full qualifier in exactly two files, the fixed sentence in the three seat files). A, D: the hit list is an inventory with a disposition per hit, not pass/fail. The reviewer traces cases through what each actor receives: a first browser capability, the existing greet CLI regression, a bug fix, a past-regression browser test, the non-inline planner at :63 (C,D).
- F10. Later forks: each rule is written once at its standing-design line. Seat skills keep only their duty: plan records the trigger (plan-issue:49 already has a rerun trigger per proof), implement records the run, review checks both (B,C,D). playwright-line keeps :10 as the only home (B,C,D).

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

## Needs

none
