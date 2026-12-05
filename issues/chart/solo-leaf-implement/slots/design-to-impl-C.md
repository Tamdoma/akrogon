# Fastest Path from Design to Implementation — Slot C

**Verdict on Q9 O1:** O1 is not the fastest quality-preserving path. Even terse `plan.md` keeps a separate `plan.synthesis` phase (`write_plan`: **119m/14.8% plan time, 1.57–2.80M/11% plan cost**, 30 Pi leaves), a 59s handoff gap (`speed-map-B.md:13`), and a `/new` reset forcing `fresh implement` to spend **29.5m (35.5% implement time, 106 turns, 0.87–1.58M)** re-reading code, tests, brief, design, and `plan.md`. Trial `design.md` files (med 27 lines vs `plan.md`'s 132) already lock interfaces and exclusions, leaving one local `Open for the plan:` question.

Three faster paths under quality → elegance/simplicity → cache-weighted cost → speed:

## 1. Parallel Independent Tests (B) + Implementation (A) *(no `plan.synthesis`/`plan.md`)*
- **Change:** Drop `plan.synthesis` and `plan.md`. A starts `implement` from `brief.md`+`design.md` while cross-model B simultaneously writes boundary criterion tests from `brief.md`+`design.md` alone (1 batched red run on base). When both finish, `akrogon` applies B's test commit onto A's branch, runs `verify`, and B (warm cache) reviews diff and failures.
- **Removes:** Entire `plan.synthesis` off the critical path (**med 25.1m/64% wall time** Pi; **6.1m vs 1.5m** Claude Run 1), `write_plan` (**11% plan cost**), A's `/new` re-read (**29.5m/0.87–1.58M**), and B's cold review start — 2 sessions instead of 3.
- **Quality guard:** Stronger than O1. Independent cross-model tests (`arXiv:2610.28667`, p=0.006) expose silent brief gaps (`warm/docs` cwd) and self-tailored tests (`fresh/docs` CRLF) as immediate failures instead of mutual agreement.
- **Could break later:** False-red mismatches when `design.md` leaves boundary details loose (extra repair rounds); A lacks local criterion tests while coding; adds parallel test-apply orchestration.
- **Proof:** 10-case Pi + Claude `tally` rerun vs Q9 O1: `<=` Fixes, 0/10 hidden fails, <20% false-red mismatch rate, lower wall time and combined A+B cache-weighted cost.

## 2. Single-Session Test-First `implement` *(skip `plan.synthesis`; move `/new` to `check.fix`)*
- **Change:** Open directly in `implement` (`chart-issues/SKILL.md:116` Direct route). A reads `brief.md`, `design.md`, and code once, commits criterion tests + 1 batched red run, implements in the same clean session, records a 5-line `## Gap decisions` block in `report.md`, and hands off to fresh B. `/new` fires only on `check.fix`.
- **Removes:** `write_plan` (~40m/0.5–0.9M per 10 leaves), `/new` re-reads (**29.5m/0.87–1.58M**; `warm` vs `fresh` implement was **4.0m vs 5.6m** Pi, **0.6m vs 1.5m** Claude), and 59s dead time.
- **Quality guard:** `akrogon phase check.review` checks git order (commit 1 test-only + red receipt; later test edits require `Test-Change:`) + fresh B + `## Gap decisions`.
- **Could break later:** Same-session anchoring/weaker tests (Run 3 `warm` had 10 vs 8 Fixes, though poisoned by 27m of Q7-deleted violation junk; `arXiv:2611.41417`) and context bloat on large leaves.
- **Proof:** 10-case Pi + Claude rerun checking whether cutting Q7 violation clutter closes the `warm`/`fresh` Fix gap (`<=8` Fixes, 0/10 hidden fails).

## 3. Tests-as-Plan *(drop `plan.md`, keep `/new` between tests and `implement`)*
- **Change:** Keep the `/new` boundary, delete `plan.md`; phase 1 commits only criterion tests + a short `gaps.md` and 1 batched red run.
- **Removes:** `write_plan` (**14.8% plan time/11% plan cost**), `plan.md` cold re-reads, and plan-vs-test contradictions (`fresh/docs` `plan.md:7,89-91`).
- **Quality guard:** Committed tests + `Test-Change:` lock + `design.md` + `gaps.md`.
- **Could break later:** Multi-file leaves (`migration`, `locking`) lose an upfront internal sketch; keeps the 35.5% `/new` codebase re-read.
- **Proof:** 10-case rerun confirming no rise in `implement` retries or Fixes.

## Recommendation
**Build #1 (Parallel B-tests + A-implement) first, gated on the rerun:** only #1 raises quality while removing `plan.synthesis` from the critical path and cutting `plan.md` plus A's double-read. If loose-design mismatch churn proves high, fall back to **#2** (simplest and cheapest) once proven against `fresh`'s Fix bar.
