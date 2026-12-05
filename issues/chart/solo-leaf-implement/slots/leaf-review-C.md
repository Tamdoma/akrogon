# Leaf review — slot C

1. **`implement-seat-restart/brief.md` (`## Done-criteria` #6) misstates `tests/e2e/tier.ts` and underspecifies restart checks:**
   Criterion 6 says *"the sessions run side by side, each with its own working root and log, as the existing tier does."* In `tests/e2e/kinds.e2e.ts`, the four kinds run **serially** in one loop sharing `akr-e2e-engine` and overwriting one `tier.home/config.yaml`; `tests/e2e/tier.ts` (`startTier`) fails if `engine` exists (`absent(s)`). Fix: either name that shared resource for serial order (`shapes.md` `## Preflight and validation`), or run four leaves inside one `startTier(engine, ...)` with per-issue `ISSUE.md` `slots.a` overrides. Clarify in `design.md` how the restarted seat stops cleanly when `akrogon next` delivers the real `implement-issue` prompt (unlike `kinds.e2e.ts`'s `akrogon seat --task`), and note Criterion 6 checks `transcriptFor()` after Claude writes its session file rather than `timings.jsonl` `prompt.session`.

2. **`implement-seat-restart/readiness.yaml` (`grants`, `proofs`) has a `stop_line` trap and wrong `record`:**
   - `grants[0].stop_line` forbids outside writes, but `tests/e2e/kinds.e2e.ts` (`answerTrust`) writes folder-trust entries to `~/.claude.json`, `~/.codex/config.toml`, and `~/.gemini/antigravity-cli/settings.json` that `stopTier()` leaves behind. Allow those throwaway-path trust entries in `grants[0]` so implement does not hit a blocker.
   - `proofs[0].record` cites `issues/chart/solo-leaf-implement/forks/wipe.md`, which omits `charting-kinds-2` and the `agy` failure; cite `issues/chart/solo-leaf-implement/direct/check-charting-kinds-2-1796458231680-1127523.log` or record it in `forks/wipe.md`.

3. **`implement-seat-restart/design.md` (`## Leaf architecture`) breaks Criterion 1 in Criterion 5's crash window:**
   `design.md` puts the wipe check *"before the live-seat reuse branch"* and locks *"end, then save."* Stopping **after `end()` and before `saveState()`** (or A exiting right after moving to `implement`) sends the next pass into `dispatchSlot`'s missing/finished branch (`src/next.ts`) with `state.seat.A` and the wipe mark still set, logging `seat_lost` and incrementing `lost.A` (breaking Criterion 1). Specify that the missing/finished branch also checks the mark, skips `seat_lost`/`lost.A`, clears `seat.A` and the mark, and starts A. Drop dangling `(map-B X2)`/`(map-B X7)` refs.

4. **Test file paths named in done-criteria (`shapes.md` `## Preflight and validation`):**
   `inline-plan-steps/brief.md` (#4) names `(tests/docs-links.test.ts)` and `implement-seat-restart/brief.md` (#6) names `tests/e2e/tier.ts`. Remove both filenames from `brief.md` (`shapes.md` refuses criteria naming a test file) and keep them in `design.md`.

5. **`inline-plan-steps/design.md` (`## Leaf architecture`) omits `check.fix` for Signpost 3a's helper rule:**
   Signpost 3a covers both `implement` and `check.fix`, yet ownership limits `skills/implement-issue/SKILL.md` to `## implement`. Include `## check.fix` (or `## Shared context`) or state that inline `check.fix` inherits the read-only helper allowance.
