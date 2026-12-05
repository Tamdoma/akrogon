# Test Step Fit (#187 vs Q7/Q11) — Slot C

## 1. Proof Order in the Test Step (Conflicts & Precedence)

Per criterion in `plan.synthesis`, the planner picks the first applicable tier (`forks/test-stacking.md:18,21`): (1) recorded direct product run (no test code); (2) existing kept E2E test catching the failure (add nothing); (3) step in a kept E2E test (`Test-Change`); (4) new test file last, only for an objective check with a run showing kept tests stay green under the break (`Test-Change`).

Conflicts with Q7/Q11 — **`#187` wins (taken seed lock)**:
- **Tiers 1–2 vs Q7 "red once in one command":** Q7's batched red run applies only to Tier 3–4 criteria. Tier 1 runs on built code at `implement` (`akrogon run-check`); Tier 2 adds nothing. A Tier 1–2-only leaf commits zero files in `plan.synthesis` (`src/phase.ts:511-512,563-568` already allows empty `frozen: {}`).
- **Tier 4 gap run vs Q7 "no planning violation edit":** For missing/greenfield behavior, kept E2E tests passing at base already prove the gap (no temp edit). For modified behavior, prefer Tier 3 or run the one-edit/revert gap check on real code at `implement` (Q7).
- **Q11 terse `plan.md`:** Must record each criterion's tier (1–4), any Tier 1 direct product command (so `implement`/`check.repair` can rerun it without a test file), and Tier 4 gap reasons beside Q8's gap decisions.

## 2. Contradicting Lines in Today's Code & Skills

- `src/phase.ts:653`: filters `M|D|T`, omitting `'A'` — adding a test file needs no `Test-Change`, making stacking cheaper than extending a kept E2E test.
- `src/phase.ts:601-603,658,722`: exact-path `cited.has(path)` only; lacks cut-ledger glob support (`forks/test-stacking.md:19`).
- `src/test-files.ts:5-8,12-14,24`: mixes fixtures/snapshots/goldens into `testFile()`; adding `'A'` naively would demand trailers for every recorded fixture.
- `~/.claude/skills/plan-issue/SKILL.md:53,55`: `:53` forces per-condition cases and temp-edit breaks; `:55` requires a test per unproven criterion at "smallest real boundary" and `Test-Change` only on existing-file edits.
- `~/.claude/skills/implement-issue/SKILL.md:56,63` & `brief-template.md:13`: `:56` requires a test per criterion/proven bug, ranks E2E last, keeps all regression tests, omits cut-ledger deletions; `:63` limits `Test-Change` to existing-file edits; `brief-template.md:13` assumes every planned proof is a test file.
- `~/.claude/skills/check-issue/SKILL.md:53,81,85`: `:53` blocks review if a criterion or mechanical Fix lacks a test, ranks E2E last, and says `"A new test needs no cited source"`; `:81,85` require a reproduction test per proven bug.
- `~/.claude/skills/chart-issues/assets/standing-design.md:8,9,12,13,15` & `shapes.md:289,427`: rank E2E last, mandate tests per criterion/bug, keep all past regression tests, omit cut-ledger exemptions.
- (`lifecycle-rules.md:1-44` has no contradiction; `:21` supports Tier 1 recorded runs.)

## 3. #187 `Done when:` Brake Test

Two parts (`forks/test-stacking.md:22`, `standing-design.md:11`):
1. **Deterministic gate:** step in `tests/phase.test.ts` (plus `tests/test-files.test.ts`) proving an uncited `'A'` test file is refused, added fixtures aren't, and a cut-ledger glob passes.
2. **Small-scale E2E run:** runs one sample leaf (repo with a kept E2E test) through `plan.synthesis` on a real seat, recording `plan.md` and diff for B to judge reuse as a model choice (no wording/count script assertion).

**Harness:** Do **not** use the `/tmp` trial harness (not at `AKROGON_BASE`; `standing-design.md:10` bans new machinery in product leaves). Reuse `tests/e2e/tier.ts` (`startTier`, `reservedSessions`, `akr-e2e-engine`, `lifecycle-rules.md:7`). Owned by the unified skill leaf.

## 4. Leaf Split

Ordered only by real dependencies (`chart-issues/SKILL.md:55`):
1. **`solo-lifecycle-code`** (parallel): seat restart, B-only review, prompt paths.
2. **`test-change-added-gate`** (parallel): `src/test-files.ts` test-vs-fixture split + `src/phase.ts` `'A'` gate & ledger-glob check + `tests/phase.test.ts` step.
3. **`plan-and-test-order-skills`** (blocked-by #1, #2): one unified rewrite of `plan-issue`, `implement-issue`, `check-issue`, `standing-design.md`, `shapes.md` (Q7/Q8/Q11 + #187) — avoids rewriting `plan-issue:53-55` and `check-issue:53` twice — and owns #187's E2E brake run (needs both #2's gate and the new planner skill).

## 5. Lifetime Pitfalls

- **Tier 1 silent regressions:** one-off logs don't re-run later; B must reject Tier 1 for lasting core invariants.
- **Mega-E2E cramming:** bolting unrelated flows into one kept E2E file; B must flag unrelated steps as a Fix.
- **Boilerplate `Test-Change` evasion:** gate checks presence only; B must audit cited reason/gap run (`check-issue:47`).
- **Cut-ledger bypass:** `src/phase.ts` must require the cited ledger file on disk; B audits auth/spend/data-loss cuts.
- **Fixture friction:** applying `'A'` to fixtures/goldens punishes E2E recording updates.
- **Zero-commit confusion:** `implement-issue` must explicitly permit empty `frozen: {}` for Tier 1–2 plans.
