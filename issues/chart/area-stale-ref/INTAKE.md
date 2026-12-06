# Intake: area-stale-ref

## Scope

tests/AREA.md stops naming the deleted tests/budget.test.ts (#169 stale line). The prose path scanner half is declined (consolidation P1). Held for handoff until land-leg-deadline lands. Consolidated in issues/chart/lean-proofs/forks/consolidation.md.

## Provenance

- GitHub: Tamdoma/akrogon#169
- Operator: 2026-12-06 door t57w switch-on, verbatim in issues/chart/lean-proofs/INTAKE.md

## Source: Tamdoma/akrogon#169

# tests/AREA.md still names deleted tests/budget.test.ts and no check reports non-link path mentions

Source: Tamdoma/akrogon#169
URL: https://github.com/Tamdoma/akrogon/issues/169

Origin repo: Tamdoma/akrogon
Lesson history: learnings/history/2026-09-10-core-skills.md

Unverified intake.

## Observation

Lesson L12 in `learnings/LESSONS.md` ("deleted skill left dangling references") is still reachable. A path deleted or renamed on a leaf branch can still be named by non-link text (backticked paths, code path lists) in other files, and no check reports it.

Current case: `tests/AREA.md:19` still says "`tests/budget.test.ts` proves the session-budget reservation — export and ledger row, window, fits-at and never-fits refusals, ...". `tests/budget.test.ts` does not exist on main. `git log --diff-filter=D -- tests/budget.test.ts` shows it was deleted in 387d6d6f ("feat: the seat sizes each paid test's budget in its command").

## Location

`tests/AREA.md:19`, `tests/docs-links.test.ts`, the repo's docs-reference checks in `bun test`.

## Reproduction

1. `ls tests/budget.test.ts` reports no such file.
2. `grep -n budget tests/AREA.md` prints line 19 naming `tests/budget.test.ts`.
3. `bun test` has no check that fails on this. Not run in this pass.

Frequency: any delete or rename whose old path is mentioned as backticked or plain text elsewhere.

## Expected behavior

Not provided.

## Urgency

Low per case. Agents and readers that follow `tests/AREA.md` look for a test file that no longer exists. Workaround: grep the repo for the old path when deleting or renaming, as the lesson asks.

## Suspected cause

Supported hypothesis. `tests/docs-links.test.ts` ("README, docs and skill links resolve to files and anchors") extracts only Markdown link targets `[...](...)` and `<img src>` from README, `docs/**` and tracked `skills/**` Markdown. Backticked or plain path mentions are not checked, and `tests/AREA.md` is not in its file set. So a deleted path left as non-link text passes every check. The lesson's original case (deleted `skills/consult-issue/` still named in `skills/init-issues/scripts/sync-payload.ts`) had the same shape: a reference outside any link check.

View: agent, from the lesson text and inspected files.

Files read: `tests/AREA.md`, `tests/docs-links.test.ts`, `learnings/history/2026-09-10-core-skills.md`, `learnings/LESSONS.md:12`.

Not inspected: other test files that read `tests/AREA.md` for specific wording (`tests/hold-retired.test.ts:159`, `tests/watch-timer.test.ts:1374`) were only located by grep, not read; they appear to check fixed wording rather than path existence. Would disprove: a check elsewhere that resolves backticked paths in AREA files.

Related reports: none found. Searched Tamdoma/akrogon, states all: `--author @me created:>=2026-11-29` (limit 50), and keywords "dangling path reference", "docs-links", "AREA.md deleted", "budget.test.ts", "stale path AREA" (limit 10 each).
