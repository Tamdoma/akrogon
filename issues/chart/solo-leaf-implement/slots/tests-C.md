# Framework test weight — slot C

## 1. Where framework test time and reds go today

Leaf `cheap` (`framework:verify:cheap`, `framework/issues/config.yaml:11`) is fast: median 25 s pre-`lean-tests` (`n=1,149`, 10.0% red) and 38 s since 2026-12-04 (`n=41`, 7.3% red; `framework/issues/verify-runs.jsonl`). Almost all time and red noise sits in merge `verify` (`framework:verify`, `framework/issues/config.yaml:13`):

- **Pre-`lean-tests` baseline (2026-11-23..12-03, commit `7277b65be1`, older than all 10 `lean-tests` merges):** `framework/issues/chart/lean-scoreboard/baseline/fix-loop.md:9` (`n=235`): **48.5%** first-run red (114), **22.1%** rescued by rerun (52), **26.4%** final red (62); median 628 s (`verify-runs.jsonl`). `framework/issues/chart/lean-tests/slots/map-merged.md:104` shows **73/114 (64%)** first-run reds were flaky or non-leaf-caused; at most 13/235 led to a source fix. Top first-run reds/rescues were browser, local-server, and build tests (`verify-runs.jsonl` `rerun.failures`; `lean-tests/forks/flaky.md:17`).
- **After 10 `lean-tests` merges (2026-12-04..12-05, `n=18`, small sample; 12 leaves unmerged):** median merge verify is **still 652 s** (`verify-runs.jsonl`), first-run red 7/18 (38.9%, 6 rescued, 1 final red — still browser/server/emdash/spine cases). In the 2026-12-05 merge log (`framework/issues/open/lean-tests/test-cuts/satellite-render-test-audit/implementation/check-verify-1796454253573-3835749.log`), `cheap` took **35.3 s** while `core` took **611.0 s** — 100% bound by **`test:emdash-conversion` (611.0 s, 667 tests)**, followed by `framework:core-lane-b` (`test:satellite-network` etc., **383.4 s**), `test:meta-content-coverage` (247.5 s), `rest-a` (237.7 s), and `hooks:selftest` (217.1 s, 6,206 tests). Slowest single tests are static-build/browser/server cases (88–119 s).

## 2. Is "test the entire thing at merge" necessary? (Practitioners 2026-09..12)

Not as an unselective suite per leaf. Late-2026 consensus favors **two-tier verification** (affected/fast checks per leaf, lean or batched checks at merge, full suite fail-closed or scheduled):
- **Anthropic (Sachin Malhotra, 2026-09-14)** (`https://claude.com/resources/articles/agentic-coding-is-straining-ci-heres-how-we-scaled-test-impact-analysis-at-anthropic`): a 25× CI jump broke full-suite-per-change; uses deterministic Test Impact Analysis with fail-closed full-suite fallback and flaky quarantine, noting agents misdiagnose unrelated reds.
- **Spotify Engineering (2026-09)** (`https://engineering.atspotify.com/2026/9/ai-changed-how-spotify-builds-what-we-learned-and-fixed-about-quality-at-higher-velocity`): 2× merged volume made verification the constraint; pairs CI with rollout/rollback safeguards because green checks still missed a dependency break.
- **Mergify (2026-11-04)** (`https://mergify.com/guides/test-ai-generated-pull-requests`) & **InfoQ/CircleCI (2026-12-04)** (`https://www.infoq.com/news/2026/12/circleci-ai-testing/`): targeted tests during agent loops plus **batched merge queues** (bisecting on red).

## 3. What `lean-tests` covers vs what stays missing

- **Landed (10/22 leaves merged, `akrogon status`):** `verify-pin-unlock`, `renderer-sweep-trigger`, four spine trims (`seo-planning`, `client-voice`, `site-build`, `satellite`), `scripted-class-cut`, and four area audits (`emdash`, `satellite-chain`, `satellite-render`, `satellite-plan`).
- **Planned in `lean-tests` (paused 2026-12-05):** aggressive keep-reason-only cuts (`lean-tests/forks/cut-rule.md:46`), re-auditing the 4 merged areas plus emdash's 96 files (`cut-rule.md:48`), splitting `test:emdash-conversion` and `test:satellite-network` toward a 6 min merge (`cut-rule.md:49`), serializing surviving browser/server/build tests (`forks/flaky.md:25`), and `verify-root-collapse` (`forks/wiring.md:26`).
- **Still missing / off route:**
  - **Affected-test selection at merge:** locked out by `lean-tests/CHART.md:5` ("Full verify at merge stays"); only the renderer sweep is path-triggered (`flaky.md:30`).
  - **Browser reuse:** `.claude/skills/_shared/libraries/browser-owner/index.mjs:97-103` launches a fresh Chromium per caller; `lean-tests` serializes survivors rather than pooling browsers.
  - **Host-wide browser/heavy-run cap:** dropped in `akrogon/src/admission.ts:337-342` (serializes per-repo `full` and land runs only).
  - **Multi-leaf batch verify:** `akrogon/src/next.ts:1360-1456` (`mergeTurn`) stacks only one `holder` leaf; `framework/issues/merge-attempts.jsonl` shows 0/165 recent attempts batched multiple leaves.

## 4. Effect of `solo-leaf-implement` and conflict with `lean-tests`

- **Impact on test weight:** Dropping implement workers stops concurrent worker test bursts (`akrogon/issues/chart/host-test-load/INTAKE.md`), but **does not fix merge verify time or single-run flakes** (220/235 baseline merge verifies overlapped no other verify yet 28% still rescued, `lean-tests/slots/map-merged.md:106`).
- **Direct conflict with `lean-tests`'s pause condition:** `lean-tests/CHART.md:36` and `cut-rule.md:44,47` paused framework waiting for akrogon's *"subagents removed, leaves split smaller"* merge. Yet `solo-leaf-implement` (1) flips only `akrogon` and leaves `framework/issues/config.yaml:9` on `implement: subagents` (`solo-leaf-implement/CHART.md:28`), and (2) puts a charting leaf-size rule Off route (`solo-leaf-implement/CHART.md:29`). Unpausing `lean-tests` therefore requires explicitly flipping `framework/issues/config.yaml:9` to `implement: inline` (and relying on `cut-rule.md:49`'s own 60-min leaf cap for splitting).
