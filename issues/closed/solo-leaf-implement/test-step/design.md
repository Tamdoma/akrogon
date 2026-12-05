# Design: test-step

## Binding decisions, verbatim

### Lifecycle speed, round 1 (chart solo-leaf-implement, forks/lifecycle-speed.md)

## Round 1 (2026-12-05): Q7–Q10 on slots/speed-map-merged.md

Operator, verbatim: "7 o1 | 8 o1 | 9 o1 - For question 9, you found that it is repeating the design. What is the fastest way to get from that particular design to implementation? Is O1 the recommended answer, or is there something even faster or better? Try being creative and ask the consultants. Is there a way to speed it up even more without sacrificing any quality?"

- Q7 Taken O1: planning runs the criterion tests red once, in one command; a deliberate break only for a test that never went red, at implement on the real code, one edit and one revert. The planning violation proof goes.
- Q8 Taken O1: A's own review is dropped on solo leaves; B reviews alone; plan.md lists every decision that fills a gap in the brief, judged by B against the brief; a blocked B is restarted.
- Q9 Taken O1 (terse plan.md, known paths in A's prompt), with a follow-up: find the fastest design-to-implementation path without quality loss; consultants asked (slots/design-to-impl-brief.md).
- Q10 not answered yet.
- Q10 Taken O1 (operator, 2026-12-05, verbatim: "10 o1"). The parallel-tests arm (W2) is not in the rerun: akrogon cannot start B during implement, so a faithful arm needs code first. The lower-effort arm runs A at medium in every phase (akrogon sets effort per repo, not per phase).
- Q11 O1, Q12 O1, Q13 O1: A's picks under semi-autopilot (the operator answered Q10 only), on slots/design-to-impl-merged.md and its rebuttals; the operator may correct them.
- Q14 (which chart next) Taken O1, operator verbatim: "o1, yes, semi-autopilot mode (especially today's issue about signposts), and I want to do signposts myself. Current consultants roster stays." #187 is folded in as forks/test-stacking.md and forks/test-step-fit.md.

Q11–Q13 picks as asked in the round (slots/design-to-impl-merged.md), recorded in full so a design can carry them (A, 2026-12-05, after handoff review B V2):
- Q11 O1: planning becomes a test step under the existing phase name and plan.md: session 1 writes the criterion tests, shows them red once, and keeps plan.md short, holding only gap-filling choices with their reasons and anything the tests cannot check (live checks, reviewer judgment); no implementation steps, no criterion-to-test table, no restated design; session 2 decides the implementation once, in code.
- Q12 O1: A commits and moves the phase in one shell command instead of several turns; no new akrogon code; the commit still carries the `Test-Change` trailers.
- Q13 O1: the prompt names the leaf folder and A reads brief, design and plan there without searching; akrogon does not paste their bodies into the prompt.

### Test stacking (seed decision Tamdoma/akrogon#187, forks/test-stacking.md, Taken)

## Operator decision (Ivan Juras, 2026-12-04)

- akrogon must not build and stack test upon test, and stopping that is a core part of akrogon. Operator: "We need to do everything possible so that Akrogon does not build and stack test upon test upon test." "we need to make it the core part of Akrogon."
- The default proof is small focused end-to-end tests like the ones the framework is building in its lean-tests chart; unit tests only for objective checks. Operator: "we also need to seed into Acrobat [akrogon] the fact that we want to do E2E tests like we are implementing them here. Small focused E2E tests always beat unit tests, especially for non-deterministic stuff when doing agentic engineering." and, 2026-12-03: "I'd rather have fewer key e2e headless tests that are fast and cheap to prove something, than thousands of pointless tests."
- Proof order for a done-criterion: a recorded run first; a kept end-to-end test that already catches the failure second, adding nothing; a step added to a kept end-to-end test third; a new test file last, only for an objective check, with a run showing the kept tests stay green under the break it catches (operator reply "1a" to the framework regrowth fork, seed K1).
- Adding a test file needs a cited reason as changing or deleting one does; a deletion listed in an approved cut ledger needs no further source, and one `Test-Change` line may cite a ledger glob (reply "1a", seed K2).
- A fixed bug gets no new test file by default: the red-before, green-after run is kept as the record, a lasting check joins a kept end-to-end test as a step, and a new file only with a run showing the kept tests stay green under that bug (reply "1a" to the seed-shape fork).
- The planner keeps the decision whether a result gets a permanent test, under this order (reply "2b" to the seed-shape fork).
- Done when: the brake itself is tested end to end, small scale: one small end-to-end test runs a sample leaf through the lifecycle and shows the planner reusing an existing test (a record or a step in a kept end-to-end test) instead of adding a needless new test file, with its deterministic part checking that an added test file without a `Test-Change` reason is refused. Operator: "we need to make sure this is tested e2e small scale, so we stop the agents from creating tests uncontrollably" (with reply "2b"), read as "1a" (the brake itself gets the test).
seed decision from Tamdoma/akrogon#187, taken at import on 2026-12-05, not asked, decided by ivanjuras

### Test step fit (chart solo-leaf-implement, forks/test-step-fit.md, Taken)

A's pick under semi-autopilot (operator 2026-12-05: "semi-autopilot mode ... I want to do signposts myself"), the operator may correct:

- Proof form per criterion as F1, recorded in plan.md per F6. The one red command (Q7) holds steps, new files and the product command of any recorded run whose behaviour is missing; a recorded run for a bug keeps its real red-before and green-after; nothing synthetic is forced red (A,B,D over C: one command keeps Q7's single run and the recorded run's red-before costs nothing extra).
- At implement, one deliberate break per never-red kept test and per new file, which also shows the kept tests stay green under it; a kept test that goes red there drops the new file (F3).
- B treats a recorded run as proof, rejects one for a lasting invariant (that becomes a step), flags unrelated steps in one end-to-end test, and audits every added-file reason (F8).
- The added-file gate covers test files by name, not fixtures, goldens or snapshots; a ledger glob excuses only approved deletions with a resolvable ledger (D over a wider glob: the lock names deletions).
- Leaves: (1) the added-file gate in akrogon code with its refusal step, parallel to everything; (2) #187's prose in the same leaf as the Q7/Q11 test-step text, since both rewrite plan-issue:53–55 and check-issue:53; (3) the sample-leaf brake run in akrogon's e2e tier, blocked by (1) and (2) (B,D; C would put it inside (2): kept separate because it is a paid run proving both).

Correction (2026-12-05, after D's focused check, which cites the lock test-stacking.md:18–21): B rejects a recorded run only when it does not prove the criterion, never because the invariant is lasting; the planner keeps the permanence decision. A new file needs no extra deliberate break when the real missing or buggy behaviour already made it red while the kept tests stayed green; the break at implement applies only when that was not shown.

Correction (2026-12-05, after B's focused check): leaf (1) carries the trailer sentences with the gate (check-issue/SKILL.md:53 "A new test needs no cited source", implement-issue/SKILL.md:63, brief-template.md:49), so the text and the checker change together and no leaf meets a refusal its instructions do not explain; (1) stays parallel.

### Plan (chart solo-leaf-implement, forks/plan.md, Taken)

A's pick (semi-autopilot), 2026-12-05: one small skill-text leaf. plan-issue `## plan.synthesis`: under `implement: inline` the checklist is one ordered list of steps (no wave grouping), each step naming its files, the criterion it serves and its targeted command; every D-decision states its reason and the alternatives it rejected, so a session without the planning memory can follow it; no product code in plan.md. implement-issue `## implement`: inline A may use read-only helper agents (search, reading logs) and never delegates edits. The subagents text stays for the other repos. Rejected: no change (arm F shows today's plan can suffice, but waves under inline are wasted planning work and the reason lines are what a fresh A cannot recover); a separate plan template (more text).

Correction (A, 2026-12-05, after leaf review B V7, V8, V10, C 5): reason lines in every mode; implement-issue tells an inline A to follow the plan's steps and still accept a wave plan; the read-only helper rule covers check.fix; no ban on helper test runs (no source).

### Signposts (chart solo-leaf-implement, forks/signposts.md)

## Taken

Operator reply, 2026-12-05, verbatim:

1a | 2 - We need to taste it on a fake case that you can come up with. | 3a | 4a | 5a - Make sure to cut even Akrogon to max four leaves at the same time. There's an option for that. We did it in the framework repo, but we need to do it here as well. | 6a | 7a | There are two reasons for changing this. First of all, I think splitting into smaller sub agents is more expensive. And the second thing is, I'm hitting my limits with Devon subscription when I'm using it in Pi, when I have multiple, multiple, multiple sub agents working at the same time. But also, base all of your analysis not just on testing it out here, but also look at what the experts are saying in the last two or three months. They're moving away from so many sub agents, and we're already having leaves instead.

Account (A): the session puts fewer review Fixes first, with ties going to A alone. The proof is a trial on a synthetic leaf the door designs, run both ways, plus the past records and practitioner sources from roughly 2026-09 to 2026-12. The operator's reasons are cost, and hitting subscription usage limits when pi runs many subagents in parallel. A positive result changes leaf implement and check.fix only, on akrogon first, with workers kept as an opt-in until a later chart deletes them. Wide work is split at charting into leaves, and akrogon now runs at most 4 leaves at once. A's memory is wiped only between plan.synthesis and implement, proven separately, built in akrogon only on existing hc commands, and working on all four harnesses. Given up: speed on wide leaves, and client-repo rollout in this session.

Step on main done 2026-12-05: `max_active: 4` added to issues/config.yaml; `akrogon config` at the registered root prints `repo_max_active: 4`.

### Handoff split and seats (forks/lifecycle-speed.md)

## Handoff split (2026-12-05)

Operator, verbatim: "Yes, just use Opus 5.5 high for slot A for the implementation lifecycle for this epic, ok?" (reply to Q17: O1, five leaves L1 implement-seat-restart, L2 test-step, L3 b-only-review, L4 added-test-gate, L5 test-brake-e2e blocked by L2 and L4). Slot A for this issue's leaves: harness claude, model claude-opus-5-5, effort high, set in the issue's ISSUE.md front matter (`slots: a:`, read by src/config.ts indexSlots/seats); slot B and other repos keep their configured seats.

Operator, 2026-12-05, verbatim: "Tell the watcher to pause everything inside of Akrogon until we merge this. We are changing the infrastructure here with the lifecycle, and this is the most important change. So let's do it. In fact, if you want to, you can do it here with the manual route yourself and then use GPT 6.1 Soul as the sub agent to check your work. If you think the implementation is going to be faster."

- Sent to the akrogon watcher's session (t346, ak-watch t5bq): stop every other akrogon leaf and start none outside issues/open/solo-leaf-implement until its leaves merge; repo stays unpaused.
- Route: lifecycle (A's call, offered by the operator). Direct is refused by chart-issues `## Direct route` on four counts: five outcomes, live-run criteria (L1, L5), grants in readiness.yaml, and this door runs semi-autopilot. It would also run the five leaves one after another in this door's long session, while the lifecycle runs four at once on fresh Opus 5.5 seats.

Exclusions: the trailer sentences (plan-issue's trailer rule in `## plan.synthesis`, check-issue's "A new test needs no cited source", implement-issue's trailer rule, brief-template's trailer line) go with the gate in leaf added-test-gate; the B-only dispatch is leaf b-only-review's code; the brake test is leaf test-brake-e2e's. #187's `Done when:` is owned by test-brake-e2e (the end-to-end run) and added-test-gate (the refusal). The plan fork's "ordered list of steps" for inline plans is superseded by Q11 (no implementation steps); its reasons-with-decisions rule survives as the gap decisions with reasons, and its read-only-helpers rule stands.

### Standing design

/home/ivan/.akrogon/releases/080fa0ff7e2979015a8e9c8fc05d33c120f0a839/skills/chart-issues/assets/standing-design.md. This leaf changes text only; its own rule change (the proof order) is the standing-design text it edits. Criteria 1 to 5 are model-facing instructions, so the proof is the reviewing seat's reading, recorded in review-B.md; no test asserts wording. Criterion 6 is the existing link check in the `test` check.

## Leaf architecture

Owned: the six skill files named in the brief, edited from `skills/` at `AKROGON_BASE`. The decisions above are the contract; the trial text the rerun used is evidence of one wording that worked (forks/lifecycle-speed.md, proof rerun), not a file to copy.

Consumers that rely on the changed text:
- `src/phase.ts` frozen-test check at `implement`: reads the tests committed at plan.synthesis. A plan whose criteria are all recorded runs or kept tests commits no test file; Open for the plan: confirm the phase move accepts an empty frozen set.
- `akrogon run-check` naming: the one red command needs one `--name`; existing logs naming is unchanged.
- check-issue `check.repair` and re-check text that refers to `review-A.md` or A's verdict: Open for the plan: list each and keep it correct when A has no initial review on inline leaves.
- The phase prompt built by `promptFor` in `src/next.ts` names `leaf=`; no code change is needed for read-without-searching.

Exclusions: no code change. No change to `subagents` behaviour.
