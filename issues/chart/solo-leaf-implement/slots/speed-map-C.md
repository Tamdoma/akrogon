# Lifecycle Speed & Cost Map — Slot C

Order: quality → elegance/simplicity → cache-weighted cost (`cache_read 0.1–0.25×`, `cache_write 1.0–1.25×`, `output 4–8×` input) → speed. Builds on locked solo-A + `/new` reset.

## 1. Where Time and Cache-Weighted Cost Go

**Phase-by-phase (`cases/score.json`, 30 scored Pi leaves through first review; `~/.pi/agent/sessions/--home-ivan-.akrogon-worktrees-tally-*--/`):**
- **`fresh` (10 leaves, 407.1m wall, 9.08–17.03M cost):**
  - `plan.synthesis`: 261.2m (**64.2%**), 409 turns, 1.46M in/14.39M cr/485k out → **4.84–8.94M (52.5–53.2% cost)**.
  - `implement` (post-`/new`): 82.8m (**20.3%**), 320 turns, 0.74M in/11.25M cr/176k out → **2.57–4.96M (28.3–29.1%)**.
  - `check.review` (A): 63.2m (**15.5%**), 121 turns, 0.55M in/6.51M cr/120k out → **1.67–3.13M (18.4%)**. Codex B (`~/.codex/sessions/2026/12/05/`, 38 sessions: 2.83M in/27.75M cr/223k out) averaged **0.17–0.30M/leaf**, med **2.7m**; A trailed B on **10/10 `fresh` leaves** (med 6.7m vs 2.7m).
- **`warm`:** `plan.synthesis` 276.1m (73.5% wall, 53.5–56.3% cost), `implement` 39.1m (10.4%, 22.0–26.5%), `check.review` A 60.2m (16.0%, 20.1–21.7%).
- **Model-neutral check:** Claude Opus 5.5 Run 1 (`scratchpad/claude-run/timings-*.jsonl`, `~/.claude/projects/-home-ivan--akrogon-worktrees-tally-*-tally-leaf/*.jsonl`) matches: `fresh` `plan.synthesis` 6.1m (29 turns, 48.1k out/130k cw/2.33M cr → 0.59–1.13M) vs `implement` 1.5m (22 turns, 15.1k out → 0.40–0.69M); `warm` 6.0m (0.48–0.89M) vs 0.6m (0.20–0.43M). Across 12 repos (`>= 2026-10-05`), planning is med 61% of plan+impl on Pi (`n=966`) and 50% on Claude (`n=144`, mostly delegated).

**Inside `plan.synthesis` (30 scored Pi leaves: 1,154 turns, 805.1m wall, 14.33–25.63M cost):**
- **99.4% of wall time is model wait/generation; tool runtime is 4.7m (0.58%).**
- **Tests + deliberate-break loop:** `write_tests` 149.9m (18.6%, 3.25–5.39M) + `run_checks_tests` 170.9m (21.2%, 2.19–4.18M) + temp-edit violation loop (`temp_src_edit`+`temp_break_check`+`git_revert_temp`, 21/30 leaves, 201 turns) 49.1m (6.1%, **1.62–3.42M = 11.3–13.3% plan cost**; 83/322 plan `run-check` runs; 6–8 of 7–11 checks/arm in Claude Run 1). Total: **45.9% plan time, 49–51% plan cost**.
- **Reads (skills/brief/design, code, `akrogon config/status`):** 191.8m (23.8%, 440 turns, 3.84–6.41M = 25–27%).
- **Writing `plan.md` (med 124 lines/2,373 words, `n=31`):** 119.0m (14.8%, 57 turns, 224k out, 1.57–2.80M = 11%).
- **Git + `akrogon phase`:** 117.3m (14.6%, 143 turns, 1.79–3.31M = 12–13%).

Trace (`~/.pi/agent/sessions/--home-ivan-.akrogon-worktrees-tally-fresh-tally-import-report-convert--/2026-12-05T10-12-11-479Z_66cbf0a6-7403-4f9b-839b-f442b7f6786c.jsonl`, 46 turns): read/plan `10:12:18Z–10:26:23Z`, tests `10:26–10:31Z`, temp broken `csv.ts`/`import.ts`/`convert.ts` + revert (`git checkout`/`git stash`) `10:31:19Z–10:32:56Z`, commit/move `10:33:11Z–10:34:30Z`.

## 2. Quality Work vs Ceremony

**Keep:** terse `plan.md` decisions + read-first (`plan-issue/SKILL.md:39,47`, needed across `/new`); pre-committed criterion tests + `Test-Change:` lock (`plan-issue/SKILL.md:55`, `implement-issue/SKILL.md:63`); cross-model B review (`check-issue/SKILL.md:39-55`, flagged `fix` on 19/30 leaves).

**Ceremony to cut (risks & guards):**
1. **Temp-edit deliberate-break loops (`plan-issue/SKILL.md:53`):** Writing/reverting broken source per condition burns 11–13% plan cost plus prose/turns, and even provoked forbidden `git stash` (`fresh/tally` `10:32:56Z`; `implement-issue/SKILL.md:42`). *Risk:* vacuous assertions on existing paths. *Guard:* keep one missing-behavior red run; require deliberate breaks only when adding cases to working behavior.
2. **Slot A blind `check.review` on solo leaves (`check-issue/SKILL.md:10,37`):** Self-review found **0 Fixes in 10/10 `fresh` leaves** (1 A-only Fix in 30: `tally-warm/issues/open/refactor/notes-storage-backends-export/review-A.md:15`). *Risk:* rare same-model catch (~1/30) or single-provider block (`forks/trial.md:76`). *Guard:* B-only initial review; fallback reviewer only on B error.
3. **Unbatched per-criterion `run-check` turns + verbose `plan.md` (`plan-issue/SKILL.md:6,39,55`):** 322 plan checks (10.7/leaf) and 2,373-word plans multiply turns/output and re-bill cold after `/new` and in B. *Risk:* vague edge contracts. *Guard:* crisp 1-line contracts on open questions, no rejected-alternative essays or pasted logs.

## 3. `kv-del-rename-docs` Miss Forensics

Correcting the brief's lead (`forks/trial.md:93`), `warm` and `fresh` had **different** failures, neither from solo/reset skill text:
- **`warm` failed default README without `KV_README`** (`cases/docs/hidden/hidden.test.ts:132-142`, `cwd: tmpdir()`): `tally-warm/issues/open/docs/kv-del-rename-docs/plan.md:36` (D7) locked cwd-relative `'cases/docs/README.md'` over `import.meta.dir` (`docs.ts:12`). Because `brief.md:17` omits a base, `design.md` `D-tests` sets `KV_README`, and `warm/plan.md:37` (D8) runs criterion 7 from repo root, `warm/review-B.md:7,15,26` passed `ready`. (`sub/plan.md:23` D4 picked `import.meta.dir`.)
- **`fresh` passed default README** (`tally-fresh/issues/open/docs/kv-del-rename-docs/plan.md:10` D6 & `docs.ts:6` used `import.meta.dir`), but **failed `hidden.test.ts:91-100`** (`STALE` `:38` mixes `# title\r\n` prefix with `\n` markers): `fresh/docs.ts:25-27` emits `\r\n` rows whenever `text.includes('\r\n')`. Planning wrote pure-`\n` D3 (`plan.md:7`) plus a conflicting CRLF test (and two typos fixed at `plan.md:90-91`); `implement` bent `docs.ts` via `plan.md:89` to pass that locked test, and `fresh/review-B.md:59` accepted the means change while flagging F1–F3 (`:31-37`).

## 4. Sources (2026-09 to 2026-12)

- **Patel et al. (Oct 2026), *PAUSE* (`arXiv:2610.29870`):** Agents spend med ~60% exploring pre-edit; one lightweight pre-edit plan beats heavy search loops.
- **Cim et al. (Nov 2026), *Termination Lag* (`arXiv:2611.14960`):** 38–82% of solved runs succeed on edit 1, then spend med 35–60% over-verifying (breaking patches 1–8%).
- **Froger et al. (Nov/Dec 2026), *No Reset* (`arXiv:2611.41417`):** Persistent context cuts output ≤60% but propagates unchecked assumptions (`warm` vs `fresh` tradeoff).
- **Wang & Zhang (Nov 2026), *SatisFix* (`arXiv:2611.16289`):** Agents rationalize dropped specs in self-correction loops, supporting B review over A self-review.
- **Gap:** Found no controlled 2026-09–2026-12 benchmark on optimal `plan.md` length or cache-weighted `/clear` cost (Plan Mode/TTL posts are anecdotal).

## 5. Ranked Top 3 Changes

1. **Drop slot A blind `check.review` on solo leaves; B-only initial review** (`check-issue/SKILL.md:10,37`): **−18% cost**, **−15.5% wall time** (−4m med review), simpler flow, **0 quality loss in `fresh`** (A: 0/10 vs B: 6/10 Fixes; 1/30 A-only; `arXiv:2611.16289`).
2. **Cut `plan.synthesis` temp-edit deliberate-break loops; batch red runs into one command** (`plan-issue/SKILL.md:53,55`): keeps test lock while cutting **~20–30% plan cost and ~30–40% plan turns/time**, model-neutral (201 temp-break turns/11–13% plan cost on Pi; 6–8/11 checks on Claude Run 1; ~9 single-check turns/leaf; `arXiv:2610.29870`, `arXiv:2611.14960`).
3. **Cap `plan.md` to a terse contract (decisions, read-first, checklist, criterion→test map; no rejected-alternatives essays/pasted logs) and batch initial reads** (`plan-issue/SKILL.md:6,39-41`): trims `write_plan` (11% cost/15% time), shrinks cold `/new`+B re-reads, reduces contradictory prose (`fresh/docs` `plan.md:89-91`).
