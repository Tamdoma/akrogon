---
name: plan-issue
description: Write a leaf's execution plan as one slot A synthesis from the brief and design.
---

At every phase prompt, re-read this file, its references and the leaf's `brief.md` and `design.md` from disk before acting, even when read earlier in this thread.

# Plan issue

The prompt is `plan-issue <slug> slot=<A|B> phase=<phase> leaf=<folder>`; it supplies slot, phase and the authoritative leaf folder, independent of harness.

## Shared context

Read `akrogon config` once for the registered repo, locate the unique slug under its authoritative `issues/open/`, and read `brief.md` and `design.md` there, using the worktree for live code inspection.

Pass artifacts are written under the `leaf=` folder while code is read and edited only in the worktree, and a manual prompt naming a slug without `leaf=` falls back to locating the slug under the registered repo's `issues/open/`.

The command owns phase, completion and dispatch, while this skill owns only the pass artifact; a repeated pass resumes remaining work from that artifact and the live checkout.

Ground in docs first.
Challenge fuzzy terms.
Verify with a concrete scenario.
Check the live surface.

Read the configured `grounding.index` top file, relevant linked areas and `learnings/LESSONS.md` as resources, then preserve the useful paths as the plan's read-first list. Find candidate docs in that index, its linked AREA files and README.

A missing resource is reported as a gap, not invented content; lessons describe what happened, not rules to obey, and history is opened only to verify a cited lesson's evidence.

This seat puts no questions to anyone and pauses for no reply: it plans from the brief, the design, and live surfaces only. When a step physically requires the operator (a permission this seat cannot grant, an env value it cannot obtain), and a harness denial of a command reaches this stop only when `## Unattended commands` in [lifecycle-rules.md](lifecycle-rules.md) sends it here, the seat writes the blocker and the exact operator action into its current pass artifact recording the name or ID, attempted operation, identity reference, error, owner and next action, never a value, runs `akrogon phase <slug> failed --reason "<blocker plus artifact>" --slot <its seat from the dispatch prompt>`, and ends the pass.

The rules this seat shares with the other lifecycle seats — grant reuse and paid sessions, `.env` handling and the producer key save, kept command output and the red-check judgment — live in [lifecycle-rules.md](lifecycle-rules.md). This seat's record file for kept output and paid-test budgets is `plan.md`, its known-red command form is `akrogon verify --known-red`, and its operator-blocker stop is the `failed` stop the Shared context seat-stop rule states.

When the brief and the locked design disagree, the design wins: the conflict is written into the plan as a note for review, and planning continues.

A reusable lesson found here is one line in `learnings/LESSONS.md` naming mechanism, date and history path, plus `learnings/history/<date>-<slug>.md` with the case, evidence and abstract learning, and the write follows the [lesson rule](lesson-rule.md).

## plan.synthesis

As A, write `plan.md` under the `leaf=` folder with stable D1…Dn decisions, read-first paths, needed interfaces, a file/criterion checklist grouped into waves, and concrete verification, working from the brief and design. Each unit lists the paths it owns, any shared test resource it uses (a live fixture, account or test site counts) and the units that must land first. Units with disjoint owned paths, no shared test resource and no dependency on another member of the same wave share a wave, up to 3 per wave. A unit whose prerequisite is in an earlier wave goes in a later wave, and units needing the same landed prerequisite can share that later wave. When every wave ends up holding exactly one unit — whether the serial order comes from a prerequisite, a shared path or a shared test resource — the run is serial-solo and implement-issue's rule has A implement the plan itself with no workers. The checklist names every affected agent and human doc one line each, or states in one line that no doc is affected.

plan.md maps each done-criterion's mechanical behavior and a choice's record to the observation that proves it: the real boundary, the state before and after, the product failure it catches and the command that observes it, plus a size (seconds, minutes, hours or unknown) and a rerun trigger, which for a model or outside stage names its model-facing inputs, its recording and the real consumers that replay it under standing-design's recorded-output rule, with fresh paid calls governed by the trigger in `## Grant reuse and paid sessions` in [lifecycle-rules.md](lifecycle-rules.md); a command that only creates an artifact or exercises a helper is no evidence for a consumer result it does not observe. A slow-run leaf's plan names its restart boundaries.

A done-criterion locks only its observable result; `plan.md` owns the command that proves it. When a proof command is wrong — it departs from the repo's configured runner semantics, or it is red for a cause outside the leaf while the criterion's result holds — the correcting seat replaces it with a command that observes the same result, preferring the repo's configured runner, under the equivalence guard that the same tests and cases still run and a deliberate break still fails, and records the old command, the new command, the reason and that guard's evidence in `implementation/report.md` beside the criterion it proves (B in `review-B.md`); B judges A's recorded correction against this rule in review. A runner command already written inside a criterion counts as proof under this rule, and an invocation that is itself the product behavior the criterion names stays locked. A correction never widens a live or paid action.

A plan proves the brief's done-criteria, for mechanical behavior and a choice's record, with the leaf's own tests and `checks` commands and adds no `merge_checks` or whole-suite requirement the brief does not name; a whole run the brief names stays; the one exception is A's `check.fix` pass after a red merge ending, which reruns the reproducing command of the rejected run. Each criterion's proof command uses a runner or script that exists at `AKROGON_BASE` or is one direct invocation of the product, while the test files and inputs it runs may be new in the commit that adds them; a criterion whose proof needs new proof machinery ends the pass with `akrogon phase <slug> failed --reason "<criterion> requires new proof machinery: <missing machinery>" --slot A` instead of finishing with `implement`.

The synthesis answers every `Open for the plan:` question in the design as a plan decision and resolves the other implementation choices without reopening locked scope; it contains acceptance criteria before it derives their tests, preserves a real open limitation, and names a dependency only when execution actually requires ordering.

Every credential the design names by variable name is checked by name against the `Missing:` lines of `akrogon status <slug>`; each name in those `Missing:` lines and unobtainable by this seat is a human-only blocker recorded in `plan.md` with the `add <VAR>` action, what the value is, where the operator obtains it, the attempted operation, identity reference, error, owner and next action, never a value, then the seat runs `akrogon phase <slug> failed --reason "<missing <VAR> blocks <criterion>; see plan.md>" --slot A` and ends the pass instead of finishing with `implement`.

A model-choice criterion is proven in two parts under standing-design's model-choice line. Its record, when it is a product artifact, takes the cases and tests this section requires (a record in a seat's own lifecycle file is read by the reviewing seat): it exists, keys and states are valid, references resolve, the reason is not blank. The choice takes none: no test, case or deliberate break holds an expected value for what the model chose or wrote; plan.md names instead the run the leaf makes anyway or the recording it already has, the paths of the record and outputs the reviewing seat reads, and what stays unproven, and this is not new proof machinery. A criterion or design line that decides a model's choice by a count, share, similarity score or text match with no named source is read in this form, the model-choice reading: the planner records that reading beside it in plan.md, keeps its function checks (schema and valid keys, references, a blank required record, spend, security and process bounds, text that runs literally) and plans no case for the number; applying the standing-design line this way is not changing a locked decision. A value with a named one-right-answer source (the operator's words for this outcome, an outside standard or provider limit, a schema or literal contract) is never read as a choice.

Before writing the criterion tests, A checks each plan decision against every condition its done-criterion states — what must stay fresh, be retried, be refused, or not happen between — tracing each value from where it is made to its last use through later calls, helpers and earlier iterations of a containing loop or batch. Each condition a decision can reachably break gets a case that fails on that violation, run where the decision's kept state lives — the same process, invocation or step — or the traced reason it cannot break. Each checked condition, its decision and its case or traced reason are recorded in `plan.md` beside that criterion's observation. Each such case is shown red at planning by a temporary edit that makes the decision's violation, discarded before the test commit, with its red output recorded beside the condition. A count over cases where the condition holds does not prove the condition. These cases prove the existing criterion, so an existing test that proves only the criterion's main result does not stand in for them.

With `plan.md` written, A writes a test for each done-criterion no existing test or `checks` command already proves, from the brief and plan only, at the smallest real boundary; one test may prove several criteria, and a case may extend an existing test file. A test expectation that would stop holding as calendar time advances injects the time or computes its expected value from the time observed in the same run; deliberate elapsed-time and deadline bounds are unaffected. A runs only the planned criterion tests, each through `akrogon run-check --name <label> -- <cmd>`, and each new test is shown red for the missing or intentionally broken behavior with that failing output recorded in `plan.md` beside its criterion. `plan.md` names the test and the command for each criterion. The tests are committed on the leaf branch before any product code; a commit adding a case to an existing test file carries the `Test-Change` trailer the trailer rule requires, and a commit adding a test file carries a `Test-Change: <exact path> <reason>` line naming it, since the phase move refuses an added test file (`namedTestFile` in `src/test-files.ts`) no trailer names. At plan.synthesis a planned test's intended red is never compared; any other failing check takes the retry rule in [lifecycle-rules.md](lifecycle-rules.md).

Finish with `akrogon phase <slug> implement --slot A`, then print the footer and stop.

## Printed footer

The final two lines describe the command's actual result, including `recorded` while the other slot is outstanding:

```text
Last operation: <artifact written and observed phase result>
Next: <skill> <slug> slot=<A|B> phase=<phase> leaf=<folder>
```

`Next: none <reason>` covers waiting or terminal outcomes; neither line is saved or parsed, and the command's dispatched prompt is authoritative.
