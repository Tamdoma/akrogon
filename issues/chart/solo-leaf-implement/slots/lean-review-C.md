# Fresh-eyes review of the framework lean program — slot C

## 1. Still running today that 2026-09..12 agents no longer need, with no `lean-*` chart cutting it (ranked by cost)

1. **Per leaf — delegated worker subagents (`framework/issues/config.yaml:9` `implement: subagents`):** Across 460+ Pi leaves (`2026-10-05..12-05`, `framework/issues/timings.jsonl` + `~/.pi/agent/sessions/`), delegated large leaves (`>500` LOC) burn **34.5M vs 21.2M median tokens** (+63%), **375 vs 192 API calls**, and **3.3 worker sessions (max 14)** while compacting main A *more* often (87.7% vs 63.6%). Neither any `lean-*` chart nor `solo-leaf-implement` (`akrogon/issues/chart/solo-leaf-implement/CHART.md:28`) flips `framework/issues/config.yaml:9`.
2. **Per merge — full unselective suite per leaf (`framework/issues/config.yaml:13`, locked by `lean-tests/CHART.md:5`):** Median **652 s** post-12-04 (`framework/issues/verify-runs.jsonl`), **48.5%** baseline / **38.9%** post-12-04 first-run red (`fix-loop.md:9`; `verify-runs.jsonl`), **0/165** recent attempts batched (`framework/issues/merge-attempts.jsonl`; `akrogon/src/next.ts:1360-1456`).
3. **Per tool call — 17 Bun hook spawns across 7 events (`framework/.claude/settings.json:71-277`):** Measured 17–27 ms/spawn (`pretool-read.ts` 20 ms, `pretool-bash-lease.ts` 17 ms, `index.ts` 27 ms). Every `Read` spawns **two** hooks (`settings.json:133,197`), where `posttool-read.ts:1-24` only refreshes a session lease found **5/5 sampled wrong** (`lean-check-classes/slots/map-merged.md:70`); every `Bash` spawns two (`settings.json:143,227`). No chart collapses these spawns or drops `posttool-read.ts`.
4. **Per browser test — fresh Chromium per caller (`.claude/skills/_shared/libraries/browser-owner/index.mjs:97-103`):** Drives 88–119 s cases and most of the 22.1–38.9% rerun-rescued flakes (`fix-loop.md:9`; `lean-tests/forks/flaky.md:17`). `lean-tests` serializes survivors (`flaky.md:25`) instead of pooling browsers.

*(Per-dispatch `inject-context` — 781 lines, 226 KB in `dev-build-astro`, `framework-lean/slots/map-merged.md:15` — and 133k lines of skill text are on Charts 9–10, both still `pending map`.)*

## 2. Kept by lean charts that I would cut

- **96 emdash tests in default merge verify (`lean-tests/forks/flaky.md:26`):** `test:emdash-conversion` took **611.0 s** — 100% of `framework:verify:core` on 2026-12-05 (`satellite-render-test-audit/implementation/check-verify-1796454253573-3835749.log`), yet serves only two optional extensions (`framework-lean/slots/map-merged.md:66`). Path-gate it fail-closed like `renderer-sweep-trigger` (`flaky.md:30`).
- **Full verify at merge (`lean-tests/CHART.md:5`):** Replace with fail-closed affected-lane selection plus kept spines; run full suite on shared/config diffs or schedule.
- **`validate-fork-scratch.ts` (`lean-check-classes/forks/wrong-stops.md:28`) and command-text `selection-writer` (`wrong-stops.md:29`):** Together caused **103+ false fleet stops** (`lean-check-classes/slots/map-merged.md:9`). `fork-scratch` vanishes once writers isolate paths or run solo; `selection-writer`'s fixed-verb Bash list keeps brittle command-string parsing where file-write/effect checks win (`arXiv:2610.40753`).
- **Full `lean-walk-control` hook state-machine rebuild (`framework-lean/forks/split.md:35`; 10.5k–20k lines today, `framework-lean/slots/map-merged.md:11`):** Keep only hard security/destructive/approval gates plus a thin phase-advance CLI instead of rebuilding multi-phase hook enforcement.

## 3. Cut by lean charts that I would keep

- **Pre-Nov-12 regression reproductions under `lean-tests/forks/cut-rule.md:46`:** Whole-file deletion without a second agent or planted defect, matching catchers only in `verify-runs.jsonl` (titles exist only since `2026-11-12`, `fix-loop.md:15`), drops real bug regressions. Proof: `satellite-render-test-audit/review-B.md:11-65,223-224` (`3b481fb0de`) had to restore **six** deleted cases, including five real regression reproductions (`3d3ab14624`, `ce0e1b6550`, `4a4f459f88`, `2d22abedff`, `ca640f7cae`) missed by fixture spines. Require a `git log` / `Test-Change` regression scan before deleting files.
- **Objective `handoff-schema` checks (`lean-check-classes/forks/admission.md:19`):** Replay the 21 right-labelled stops in `.claude/scoreboard/mixed-read.md:107-198` (placeholder paths, wrong skill for phase, repo-root write windows) before `classes.md:27` bulk-cuts "form" branches in `validate-handoff-schema.ts`.

## 4. Practitioner evidence (2026-09 to 2026-12)

- **Anthropic Applied AI — Diane Sarkis (2026-10-22)** (`https://claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop`): fold domain/router/planner subagents into one loop with on-demand skills unless evals prove context-bloat loss.
- **Anthropic — Sachin Malhotra (2026-09-14)** (`https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic`): full-suite CI fails at 25× agent volume; deterministic Test Impact Analysis (fail-closed) + flaky quarantine replaces it.
- **Aliabadi (`arXiv:2610.32578`, 2026-10-23):** replay rules/hooks without them and prune regex/form guards that false-block; keep deterministic checks only for code-expressible invariants.
- **Wu et al. (`arXiv:2610.40753`, 2026-10-29)** & **Zhu et al. (`arXiv:2610.07639`, 2026-10-06):** effect/path-boundary guards beat command-text matchers (1.0% vs 61.8% false blocks).
- **Wang & Zhang (`arXiv:2611.16289`, 2026-11-12):** agents still quietly drop explicit requirements, so objective end-to-end outcome tests stay needed.
- *Gap:* empirical `AGENTS.md`/`CLAUDE.md` bloat studies (`arXiv:2602.11988` Feb 2026; `arXiv:2606.15828` Jun 2026; `arXiv:2611.18582` Jul 2026) predate Sep 2026; no controlled Sep–Dec 2026 study on pruning runtime hooks surfaced.

## 5. Single change with the largest saving not yet on any chart

**Fail-closed affected-test selection at merge** (path-gating `test:emdash-conversion` [611 s] and area lanes by diff/import closure, keeping `cheap` [35 s] + kept e2e spines always on, falling back to full verify on shared/config diffs). Locked out by `lean-tests/CHART.md:5`, it immediately cuts scoped merge runs from **~10.9 min** to **~1–2 min** and avoids most of the **32.2% red/ejected merge attempts** (`fix-loop.md:11`) before 12 more audit leaves land. *(Pair with the one-line flip of `framework/issues/config.yaml:9` to `implement: inline` once `implement-seat-restart` merges.)*
