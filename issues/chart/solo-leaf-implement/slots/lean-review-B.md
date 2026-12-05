# Lean program review, slot B

Paths are in the framework repo unless they start with `akrogon/`. Read 2026-12-05.

## 1. Still runs, not needed, on no lean chart (by cost)

- F1. Per leaf: worker subagents. `issues/config.yaml:9` says `implement: subagents`. From 2026-10-13, delegated leaves used about 2x the tokens and 3-4x the requests of leaves A did alone at the same diff size, with no quality gain (`akrogon/issues/chart/solo-leaf-implement/slots/map-B.md`, tables R1-R3; the framework is 1,279 of 1,827 leaves). The lean-tests hold assumes this goes (`issues/chart/lean-tests/forks/cut-rule.md:47`). No chart holds the step.
- F2. Per merge: every heavy suite runs on every merge. `test:emdash-conversion` (606 s) sets the 11-minute run, and 6% of merged leaves since 2026-11-03 touch `dev-build-emdash` (31 of 521, `git diff built_on..tested_top` per merged attempt in `issues/merge-attempts.jsonl`). `dev-build-astro`: 22%. Satellite-network workspace: 15%. lean-tests plans only to split the two slowest scripts.
- F3. Per plan: every planner reads `learnings/LESSONS.md` (`akrogon/skills/plan-issue/SKILL.md:25`). It is 59 KB, 162 entries, 46 about tests. About 15k tokens a plan. Small.
- F4. Per tool call: 19 hook entries. Read and Bash each start two bun processes (`.claude/settings.json:94-242`). `posttool-read.ts` only refreshes a lease. No record holds hook run time (`issues/timings.jsonl` has no hook kind). A bare bun start takes 4 ms here. Low confidence: probably small.

## 2. Kept, I would cut

- K1. emdash tests "stay in verify" (`issues/chart/lean-tests/CHART.md:13`). Run them only when their import closure changes. The mechanism is already merged for the renderer sweep: `.claude/skills/dev-render-satellite/scripts/renderer-sweep-gate.ts` (commit 0b723d6b34, 2026-12-04) computes the closure itself, with no hand-kept map. The same gate fits `hooks:selftest` (221 s), `test:sb-hero-first-paint` (180 s) and `test:variant-parity` (188 s). This is not the selector the operator rejected (`issues/chart/verify-speed/CHART.md:16`, "a dependency map").
- K2. Trimming cases inside kept files (`cut-rule.md:46`, 1a). Per-case audits removed 292 of 3,294 cases in about 30 hours (`cut-rule.md:28`), and deleting cases barely moves run time (`issues/chart/lean-tests/slots/reopen-cut-merged.md:11`). Cut whole files by the keep rule and stop there.

## 3. Cut, I would keep

- C1. One concern. The keep reason "the exact case that caught a regression" reads failing titles from `issues/verify-runs.jsonl`. Its first row with `failures` is dated 2026-11-12, so the record covers 23 days. Final-red runs from 2026-11-23 to 12-03 alone name 329 different tests. A test with no catch in that record is not shown to be useless. Treat "no catch" as unknown before 2026-11-12.
- No record found against the other planned cuts (satellite Lighthouse run, fuzzy similarity metrics, warn-only checks).

## 4. Practitioners, 2026-09 to 2026-12

- Anthropic, Osmani, 2026-11-16: "If you have to focus on one test type, pick end-to-end." A flaky test with no root cause is deleted. Suites and .md files are tidied on a routine. "If a change can modify the check that judges it, the check is broken": this bears on leaves that delete tests and pass the verify they edited.
- Arize, Voss, 2026-09: on a new model, turn each harness part off one at a time, rerun evals, keep what still helps.
- Aliabadi, arXiv 2610.32578, 2026-10-23: on a newer model, 3 of 4 replayed failures did not recur with or without the rule.
- OpenAI skills post for GPT-6 Astra (date not shown): "overly specific guidance can now hinder results where it previously helped."
- Claude Code hooks guide (no date): use permissions, not a hook, for a hard allow or deny.
- Counter: Cherny via Willison, 2026-09-11, agent-written production code needs a higher bar. Li et al., arXiv 2609.03884, 2026-09-03, hook updates are an attack surface.
- Nothing found in the window on: hook token cost or false-block rates in real use, instruction length against task success, one test per criterion, required report sections or receipts.

## 5. Largest saving on no chart

F1: set the framework to `implement: inline`. It is one config line, no akrogon code reads the key, and it about halves implement tokens on every remaining lean leaf. It waits only on the operator (need N1 in this chart).

If that counts as charted, the largest change nobody has proposed is K1. It takes the run from about 11 minutes to about 6.5 on at least 47% of merges (those touching none of `dev-build-emdash`, `dev-build-astro`, `_shared` or `package.json`).
