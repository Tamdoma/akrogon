# tests area

## Commands

- `bun test ./tests/phase.test.ts`
- `bun test ./tests/docs-links.test.ts`
- `bun test ./tests/run-check.test.ts`
- `bun run test`

## Key files

- `tests/helpers.ts`: CLI fixtures, temp repos
- `tests/isolation.ts`: test preload, scratch HOME
- `tests/hc-fixture.ts`, `tests/hc-*.test.ts`: hc core fixtures, hc tests
- `tests/door-agent.ts`, `tests/door-exchange.test.ts`, `tests/door-reset.test.ts`: door stand-in, door tests
- `tests/phase.test.ts`: phase transitions
- `tests/docs-links.test.ts`, `tests/docs-pictures.test.ts`, `tests/docs-em-dash.test.ts`: docs tests
- `tests/direct-*.test.ts`: direct leaf tests
- `tests/verify.test.ts`, `tests/receipt-gates.test.ts`: verify tests
- `tests/run-check.test.ts`, `tests/run-permit.test.ts`, `tests/run-units.test.ts`: run-check tests
- `tests/watch-timer.test.ts`, `tests/watch-issues-scripts.test.ts`: watch tests
- `tests/hold-retired.test.ts`: retired surface tests
- `tests/e2e/`: attended, paid tier tests
- `tests/fixtures/`: fixture inputs

## Non-obvious patterns

- Writing tests lives in `docs/reference/checks.md`, not in this map.
- Plain CLI fixtures live in `tests/helpers.ts`; real-core fixtures live in `tests/hc-fixture.ts`.
- Paid tier tests live in `tests/e2e/`, not in the unit test files beside them.

## See also

- `docs/reference/checks.md`: writing tests, checks
- `docs/reference-index.md`, `src/AREA.md`
