# Brief: framework test weight, side question

## Operator question (2026-12-05, verbatim)

"What about actually changing the way the tests are? Is it really necessary to test the entire thing? Does that take most of the time and failures? Look at the framework right now and the issues that we are charting. Look at the active charting agent there. Is there anything that can be done about these tests itself, or is it already in the process? Maybe you can also consult with the current active consultants about this one particular question and see whether it's already being addressed in the current charting process in the framework"

## Context A found (check it, do not trust it)

- Host overload history: /home/ivan/Work/infra/akrogon/issues/chart/host-test-load/INTAKE.md (2026-10-13: six framework leaves, each delegated worker running a full `bun run test:changed`, load 235 on 32 threads, about 1,886 Chrome processes), /home/ivan/Work/infra/akrogon/issues/chart/host-run-load/INTAKE.md, /home/ivan/Work/infra/tamdoma/framework/issues/chart/verify-speed/INTAKE.md (2026-10-08 full verify 2,178 s, ten items 86%).
- Framework browser tests already use Playwright (`.claude/skills/_shared/libraries/browser-owner/index.mjs:103`), headless Chrome over CDP (`page-measure.mjs:1240`) and Lighthouse; every instance is a real headless Chromium.
- The framework chart already charting this: /home/ivan/Work/infra/tamdoma/framework/issues/chart/lean-tests/ (CHART.md, forks/, slots/), with baselines in issues/chart/lean-scoreboard/baseline/. 22 leaves; 10 merged; 6 audits stopped 2026-12-05 waiting on this akrogon chart (forks/cut-rule.md Taken 2026-12-05). `akrogon status` in the framework repo shows leaf states.
- The framework checks: `issues/config.yaml` (checks, merge_checks, rerun) and package.json `framework:verify*` scripts.

## Your task

Read independently and answer, citing path:line or commit for every claim:

1. Where does framework test time and red go today: which suites or classes take most of the merge verify time, and which cause most first-run reds and reruns? Use measured records (verify-runs.jsonl, timings, lean-scoreboard baselines), not guesses. Say when a number is older than the lean-tests merges.
2. Is "test the entire thing at merge" necessary? What do practitioners from the last three months say about full-suite-at-merge versus a selected or affected set for agent-written code? Name sources with dates.
3. What does lean-tests already cover of this, what has landed, and what is still missing or off route there (for example: browser reuse instead of one Chrome per case, a host-wide browser or heavy-run limit, affected-test selection at merge, running the full suite once per batch instead of per leaf)?
4. Does this akrogon chart (solo-leaf-implement: slot A implements alone, no workers) change any of it, and does anything here conflict with lean-tests waiting for "subagents removed, leaves split smaller"?

Write your answer to /home/ivan/Work/infra/akrogon/issues/chart/solo-leaf-implement/slots/tests-<your letter>.md, under 600 words, and report back with its path. Do not message the framework door or its consultants, and change no file outside your answer file.
