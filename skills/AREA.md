# skills area

## Commands

- `bun src/akrogon.ts install`
- `bun test ./tests/install.test.ts`
- `bun test ./tests/phase.test.ts`

## Key files

- `skills/chart-issues/SKILL.md`, `skills/chart-issues/assets/questions.md`, `skills/chart-issues/scripts/exchange.ts`: chart door, consultant exchange
- `skills/draw-issues/SKILL.md`: dated plan picture pages
- `skills/revisit-issues/SKILL.md`: chart revisit reports
- `skills/init-akrogon/SKILL.md`: repository setup
- `skills/plan-issue/SKILL.md`: leaf plans
- `skills/implement-issue/SKILL.md`: implementation, repair passes
- `skills/check-issue/SKILL.md`, `skills/check-issue/repair.md`: review, repair rules
- `skills/attack-issue/SKILL.md`: first-review attacker (slot C)
- `skills/merge-issue/SKILL.md`: merge turn
- `skills/harden-issue/SKILL.md`: slot D whole-issue hardening visit (one per issue, `harden` phase)
- `skills/seed-issue/SKILL.md`: GitHub intake
- `skills/broadcast-issue/SKILL.md`, `skills/broadcast-issue/scripts/discord-send.ts`: completion broadcasts
- `skills/learn-issues/SKILL.md`: lesson triage
- `skills/mine-issues/SKILL.md`: post materials
- `skills/prune-issues/SKILL.md`: records cut
- `skills/watch-issues/SKILL.md`, `skills/watch-issues/scripts/observe.ts`, `skills/watch-issues/scripts/timer.ts`: timer watch
- `skills/lesson-rule.md`, `skills/lifecycle-rules.md`: shared lesson, lifecycle rules

## Non-obvious patterns

- Lesson and lifecycle rule texts live in `skills/lesson-rule.md` and `skills/lifecycle-rules.md`; the per-skill files are links to them.
- Consultant exchange lives in `skills/chart-issues/assets/questions.md` and `skills/chart-issues/scripts/exchange.ts`, not in `skills/check-issue/SKILL.md`.
- Phase moves live in the command (`src/phase.ts`, `src/routing.ts`), not in a `SKILL.md`.

## See also

- `src/routing.ts`: phases
- `docs/reference/skills.md`: skill summaries
- `docs/reference-index.md`
