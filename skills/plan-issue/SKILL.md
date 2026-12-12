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

A recorded run is a run the leaf itself makes of the real product for any done-criterion or fixed bug, red first and quoted, its output kept through `akrogon run-check`; standing-design's recorded-run line holds the red, fixture and quote details. The proof forms, in order: a recorded run; a kept small test that already catches the failure; a step added to one; a new small test file last. A case, step or assertion joins the suite, in a new or existing file, only with a keep reason — the later change that could pass green, the wrong result a caller or a person then gets, the nearest kept test that would still pass (or that no searched test reaches that boundary) — and only when no kept test already catches the failure, written in plan.md beside the criterion (review-B.md for B) and in the `Test-Change:` trailer of the commit adding it. A new kept case fully replacing an old one deletes the old case in the same commit under standing-design's deletion line. A fixed bug adds no new test, case or step by default: its red-before and green-after run is kept as the record.

plan.synthesis is a test step:

As A, read `brief.md` and `design.md` as the files in the `leaf=` folder, without searching for them, and the checked-out code they name. For each done-criterion, use the first proof form that holds in the compact line above as standing-design's proof-order line qualifies it: a criterion the recorded run proves gets no step or file and no kept test, and its red is the product command run inside the `criteria-red` run while the behavior is missing (an absent command or wrong output counts) or, for behavior already present on the base, one deliberate break of the real code at implement. A plan whose every criterion is a recorded run or an existing kept test commits no test at plan.synthesis, `Red run:` listing the recorded runs' red or `none` with the reason. Write `plan.md` under the `leaf=` folder holding only: under `## Gap decisions`, each choice that fills a gap the brief or design leaves open, every `Open for the plan:` answer included, with its reason and the alternative it rejected in one or two lines, or `none`; each criterion's proof form and why the earlier forms do not hold; each criterion whose evidence is not in the tests (a recorded run, a live observation, the reviewing seat's reading) with its observation (the real boundary, the state before and after, the product failure it catches and the command that observes it), its size (seconds, minutes, hours or unknown) and its rerun trigger, which for a model or outside stage names its model-facing inputs, its recording and the real consumers that replay it under standing-design's recorded-output rule, with fresh paid calls governed by the trigger in `## Grant reuse and paid sessions` in [lifecycle-rules.md](lifecycle-rules.md) (a command that only creates an artifact or exercises a helper is no evidence for a consumer result it does not observe; a slow-run leaf's plan names its restart boundaries); every affected agent and human doc one line each, or one line that no doc is affected; and the red command with its log path. It holds no implementation steps, no file checklist, no criterion-to-test table, no product code and no restated design: the implementing session decides the implementation once, in code.

A writes each planned step and new test file from the brief and design at the boundary the design fixes; one step or file may prove several criteria. A criterion the compact line's recorded run proves gets no step or file and no kept test; its red is the product command run inside the `criteria-red` run while the behavior is missing (an absent command or wrong output counts) or, for behavior already present on the base, one deliberate break of the real code at implement. A test expectation that would stop holding as calendar time advances injects the time or computes its expected value from the time observed in the same run. A runs every new step and file, plus the product command of each recorded run whose behaviour is missing, once together in one `akrogon run-check --name criteria-red -- <cmd>`, and records that command and its log path in `plan.md`. A recorded run for a bug keeps its real red-before as the record, and nothing synthetic is forced red. A step or file that passes there is listed in `plan.md` as never-red, and implement proves it with one deliberate break of the real code. With nothing new to run, `plan.md` says `Red run: none` with the reason. A commit adding a case to an existing test file carries the `Test-Change` trailer the implement-issue rule requires, the case's keep reason included, and a commit adding a test file carries a `Test-Change: <exact path> <reason>` line naming it and its keep reason, since the phase move refuses an added test file (`namedTestFile` in `src/test-files.ts`) no trailer names. At plan.synthesis a planned test's intended red is never compared; any other failing check takes the retry rule in [lifecycle-rules.md](lifecycle-rules.md).

Committing the planned steps and files, when there are any, and moving the phase is one shell command: `git add <test paths> && git commit -m "<message>" && akrogon phase <slug> implement --slot A`, or the phase command alone when nothing is committed. `plan.md` stays in the `leaf=` folder and is never committed on the leaf branch.

A done-criterion locks only its observable result; `plan.md` owns the command that proves it. When a proof command is wrong — it departs from the repo's configured runner semantics, or it is red for a cause outside the leaf while the criterion's result holds — the correcting seat replaces it with a command that observes the same result, preferring the repo's configured runner, under the equivalence guard that the same tests and cases still run and a deliberate break still fails, and records the old command, the new command, the reason and that guard's evidence in `implementation/report.md` beside the criterion it proves (B in `review-B.md`); B judges A's recorded correction against this rule in review. A runner command already written inside a criterion counts as proof under this rule, and an invocation that is itself the product behavior the criterion names stays locked. A correction never widens a live or paid action.

A plan proves the brief's done-criteria, for mechanical behavior and a choice's record, with the leaf's own tests and `checks` commands. It adds no `merge_checks` requirement at all and no whole-suite requirement the brief does not name. A whole-suite run the brief names runs only through `akrogon verify`, and the verify receipt the leaf's call returns (which may reuse a matching green receipt) is its proof; a criterion asking for repeated or concurrent whole runs cannot be met in the seat, since a repeat on an unchanged tree may return the same receipt. A `merge_checks` run, a merge-suite timing or a before/after full-suite pair is never run in the seat; a land-run reading (before: the last green land on a matching base; after: the leaf's own land) is read by the door after land, never by the seat. When a brief names a criterion that cannot be met this way, the planner stops the pass with `akrogon phase <slug> failed --reason "<criterion> cannot be met in the seat: <what the criterion requires>" --slot A` naming it, so the door rewrites it. The one exception is A's `check.fix` pass after a red merge ending, which reruns the reproducing command of the rejected run. Each criterion's proof command uses a runner or script that exists at `AKROGON_BASE` or is one direct invocation of the product, while the test files and inputs it runs may be new in the commit that adds them; a criterion whose proof needs new proof machinery ends the pass with `akrogon phase <slug> failed --reason "<criterion> requires new proof machinery: <missing machinery>" --slot A` instead of finishing with `implement`.

The synthesis answers every `Open for the plan:` question in the design as a plan decision and resolves the other implementation choices without reopening locked scope; it contains acceptance criteria before it derives their tests, preserves a real open limitation, and names a dependency only when execution actually requires ordering.

Every credential the design names by variable name is checked by name against the `Missing:` lines of `akrogon status <slug>`; each name in those `Missing:` lines and unobtainable by this seat is a human-only blocker recorded in `plan.md` with the `add <VAR>` action, what the value is, where the operator obtains it, the attempted operation, identity reference, error, owner and next action, never a value, then the seat runs `akrogon phase <slug> failed --reason "<missing <VAR> blocks <criterion>; see plan.md>" --slot A` and ends the pass instead of finishing with `implement`.

A model-choice criterion is proven in two parts under standing-design's model-choice line. Its record, when it is a product artifact, takes the cases and tests this section requires (a record in a seat's own lifecycle file is read by the reviewing seat): it exists, keys and states are valid, references resolve, the reason is not blank. The choice takes none: no test, case or deliberate break holds an expected value for what the model chose or wrote; plan.md names instead the run the leaf makes anyway or the recording it already has, the paths of the record and outputs the reviewing seat reads, and what stays unproven, and this is not new proof machinery. A criterion or design line that decides a model's choice by a count, share, similarity score or text match with no named source is read in this form, the model-choice reading: the planner records that reading beside it in plan.md, keeps its function checks (schema and valid keys, references, a blank required record, spend, security and process bounds, text that runs literally) and plans no case for the number; applying the standing-design line this way is not changing a locked decision. A value with a named one-right-answer source (the operator's words for this outcome, an outside standard or provider limit, a schema or literal contract) is never read as a choice.

Finish with `akrogon phase <slug> implement --slot A`, inside the one shell command above when tests are committed, then print the footer and stop.

## Printed footer

The final two lines describe the command's actual result:

```text
Last operation: <artifact written and observed phase result>
Next: <skill> <slug> slot=<A|B> phase=<phase> leaf=<folder>
```

`Next: none <reason>` covers waiting or terminal outcomes; neither line is saved or parsed, and the command's dispatched prompt is authoritative.
