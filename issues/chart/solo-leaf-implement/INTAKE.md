# Intake: solo-leaf-implement

## Scope

Test the hypothesis that slot A should implement a leaf itself instead of splitting it across implement subagents, and, if it holds, change the lifecycle so plan-issue writes a detailed plan, A clears its own context, and A implements the whole plan alone. Includes whether herdr-core (hc) can reset A's context between plan.synthesis and implement.

## Provenance

- Operator: door message 2026-12-05 (chart-issues invocation)
- Operator: door message 2026-12-05 (mode correction to semi-autopilot)

## Source: operator 2026-12-05 chart-issues invocation

/chart-issues Okay, so here is the thing. I don't think that during the lifetime dur during the lifecycle process, slot A maybe should not need to spawn sub agents to do the split work in a leaf itself. I think it should do it all itself because the compaction and everything that happened in the last two months doesn't warrant for splitting work into even smaller chunks inside of the leaf. But I need to prove this hypothesis. So you should spawn slot B consultant, which will be Claude Fable 5.2 high effort, slot C consultant, which will be AGY neon high effort, and slot D consultant, which will be Pi Harness with GPT Astra 6.2 on high effort. I need all of you to find me. Is it better not to use subagents to do split work inside of a leaf? But that also means improving the whole process. So when the plan issue skill starts, it builds a detailed plan and then the agent will clear itself completely from the context and do all of it itself instead of spawning sub-agents. See if this is doable in Herder Core.

## Source: operator 2026-12-05 mode correction

I forgot this will be full autopilot mode. I mean semi-autopilot mode. I want to do the signposts myself. Make sure the signposts cover everything, all of the directions.

## Agent findings

- `src/config.ts:81` already has `implement: z.enum(['subagents', 'inline']).default('subagents')`; `issues/config.yaml:5` sets `implement: subagents` for akrogon.
- `skills/implement-issue/SKILL.md` `## implement`: inline config or a plan whose every wave holds one unit (serial-solo) already makes A implement alone; repair passes keep delegating in serial-solo.
- `skills/chart-issues/scripts/door-reset.ts` already resets a claude/codex/pi/agy session through hc by typing `/clear` or `/new` and then sending a start prompt; it is the door's handover helper, not used by lifecycle dispatch.
- `learnings/LESSONS.md` 2026-11-27: parallel implement workers shared one scratchpad and overwrote each other's files.

## Source (2026-12-05): Tamdoma/akrogon#187

Imported verbatim from issues/seeds/187-lifecycle-rules-add-a-permanent-test-for.md:

# Lifecycle rules add a permanent test for each criterion, condition and fix, give deletion no cheap path, and rank end-to-end tests last (framework: 206 test files added, 11 deleted in 30 days)

Source: Tamdoma/akrogon#187
URL: https://github.com/Tamdoma/akrogon/issues/187

Origin repo: Tamdoma/tamdoma-framework

Unverified intake.

## Operator decision (Ivan Juras, 2026-12-04)

- akrogon must not build and stack test upon test, and stopping that is a core part of akrogon. Operator: "We need to do everything possible so that Akrogon does not build and stack test upon test upon test." "we need to make it the core part of Akrogon."
- The default proof is small focused end-to-end tests like the ones the framework is building in its lean-tests chart; unit tests only for objective checks. Operator: "we also need to seed into Acrobat [akrogon] the fact that we want to do E2E tests like we are implementing them here. Small focused E2E tests always beat unit tests, especially for non-deterministic stuff when doing agentic engineering." and, 2026-12-03: "I'd rather have fewer key e2e headless tests that are fast and cheap to prove something, than thousands of pointless tests."
- Proof order for a done-criterion: a recorded run first; a kept end-to-end test that already catches the failure second, adding nothing; a step added to a kept end-to-end test third; a new test file last, only for an objective check, with a run showing the kept tests stay green under the break it catches (operator reply "1a" to the framework regrowth fork, seed K1).
- Adding a test file needs a cited reason as changing or deleting one does; a deletion listed in an approved cut ledger needs no further source, and one `Test-Change` line may cite a ledger glob (reply "1a", seed K2).
- A fixed bug gets no new test file by default: the red-before, green-after run is kept as the record, a lasting check joins a kept end-to-end test as a step, and a new file only with a run showing the kept tests stay green under that bug (reply "1a" to the seed-shape fork).
- The planner keeps the decision whether a result gets a permanent test, under this order (reply "2b" to the seed-shape fork).
- Done when: the brake itself is tested end to end, small scale: one small end-to-end test runs a sample leaf through the lifecycle and shows the planner reusing an existing test (a record or a step in a kept end-to-end test) instead of adding a needless new test file, with its deterministic part checking that an added test file without a `Test-Change` reason is refused. Operator: "we need to make sure this is tested e2e small scale, so we stop the agents from creating tests uncontrollably" (with reply "2b"), read as "1a" (the brake itself gets the test).

## Observation

In Tamdoma/tamdoma-framework, from 2026-11-04 to 2026-12-04, 206 test files were added and 11 deleted. Test lines grew +145,689 and -20,655, against +80,879 and -24,740 for other `.ts` files (fixtures excluded), so most growth is cases added to existing test files. Earlier framework charts (verify-speed, test-cost, suite-reshape, verify-revisit, suite-regrowth) each kept every test.

## Location

- `skills/chart-issues/assets/standing-design.md`, `### Standing design lines`
- `skills/chart-issues/assets/shapes.md`, done-criteria proof forms (aligned with the standing-design order; the planner keeps the decision)
- `skills/plan-issue/SKILL.md`, `## plan.synthesis`
- `skills/implement-issue/SKILL.md`, `## implement`, and `skills/implement-issue/brief-template.md`
- `skills/check-issue/SKILL.md`, `## check.review` and `## check.repair`
- `src/phase.ts` (`requireTestChangeCitations` with its status filter at line 653, and `requireFrozenCitations`), `src/test-files.ts`

## Reproduction

In Tamdoma/tamdoma-framework: `git log --since=2026-11-04T00:00 --until=2026-12-04T00:00 --diff-filter=A --name-only --format= -- '*.test.ts' | sort -u | wc -l` (206), the same with `--diff-filter=D` (11), and with `--numstat` for lines. Any leaf: `plan.synthesis` commits a test per criterion before product code; `check.repair` commits a reproduction test per proven bug.

## Expected behavior

As the operator decision states.

## Urgency

High. The framework's lean-tests chart cuts the test estate now, and ten more charts follow under the current rules, so the cut regrows. No workaround inside a consumer repo: the lifecycle skills and `src/phase.ts` set the rules.

## Suspected cause

Supported hypothesis: the lifecycle rules form a one-way ratchet.
- plan-issue: "A writes a test for each done-criterion no existing test or `checks` command already proves", and "Each condition a decision can reachably break gets a case that fails on that violation".
- check-issue: "A new test needs no cited source, and a change or deletion without a real cited source is a defect." "For a proven bug the fixing seat commits one reproduction test".
- standing-design: "end to end only where smaller tests miss browser, runtime or wiring bugs"; "keep every test that guards a real past regression".
- `src/phase.ts:653` asks a `Test-Change` trailer only for status M, D and T, so a new test file is the only test move with no paperwork and extending an existing file costs more than adding one.
- No seat, phase or command owns removing a test.
Whose view: both.
Files read: the Location files in the akrogon source checkout at `dbd2bc02` (matches the installed release); framework git history for the pinned window.
Not inspected or would disprove: akrogon's own `tests/`; other consumer repos. A repo on the same rules with a flat test count would disprove it.
Related reports: Tamdoma/akrogon#79 closed (source of the rule that a leaf builds no proof machinery, kept here); Tamdoma/akrogon#140 closed (same family: scripts standing in for judgment); Tamdoma/akrogon#86 closed (the `Test-Change` citation gate on a changed test); none covers test stacking. searched Tamdoma/akrogon, all states: own reports since 2026-12-02 (limit 30), and "test stacking", "Test-Change added", "flaky since", "verify rows count" (limit 8 each).

## Background: proposed, not decided (A with consultants B and C, 2026-12-04)

- What "small focused end-to-end test" means in the framework: headless, recorded model answers, fake outside services, seconds to run, no live model call.
- How the Done when test can be built: the gate case is a step added to `tests/phase.test.ts`; the planner's choice is shown by a recorded acceptance run on a fixture leaf, read by the reviewing seat, since a model's choice holds no expected value in a deterministic test. The gate alone shows only that a reason is demanded (10db's tool now writes its own exemption line). The counts from the counts report show whether later leaves stop stacking.
- Hard caps failed: OpenClaw added a total test-line cap (PR #182230, 2026-10-24) and removed it (PR #210294, 2026-12-03: "Those counts did not establish correctness or test value"); DorkOS reversed a ratio gate after 8 days (`ci/ledger/261201-034525-test-ratio-report-only.md`); cdowin/agentic-sdlc reversed its blocking rule text (#342, 2026-10-28: "A line count never stops work"; workers "cut real asserts to fit"). So counts stay data.
- Words alone regrew: T3 Code wrote "Extend before you add" and grew 41% in three weeks (PR #34559).
- Audited cuts over-cut: 22 (T3 Code), 39 (alphaXiv), 57 (Margins) tests restored, guarding auth, spend, data loss, races and outside contracts. A ledger deletion in those areas gets a second reader.
- Write-time questions that worked (OpenClaw `test-audit` skill): protected behavior; credible regression; "Can the existing suite catch this defect?"; "Extend rather than duplicate"; test through the caller.
- End-to-end first: Mastra moved a 102-case unit file to 10 scenarios plus 4 focused tests against a scripted fake model server (PR #27574); its engine run fell from ~14 min to ~90 s (PR #27386). Replay limit: a test that stops sending a recorded request still passes (Pydantic AI cassetter #139).
- A leaf extends a kept end-to-end test and never builds proof machinery (#79). A repo with no kept end-to-end set falls back to "a new file needs its gap shown by a run".
- Points the change must handle: `src/test-files.ts` also matches fixture, golden, testdata and snapshot folders, so the added-file trailer covers test-named files only, or one re-record needs many lines; repair passes rerun "each done-criterion proof", so a record-form proof is a direct product command, never a test path that may be deleted (cdowin #232); workers "write and edit no test", so a plan whose proof is a record names what the worker runs to check its build; a `Test-Change` glob counts only when it cites a cut-ledger file on disk; unrelated steps crammed into one kept end-to-end test are a review Fix.
- Sources: framework repo `issues/chart/lean-tests/slots/research-regrowth.md`, `seed-B.md`, `seed-C.md`.
