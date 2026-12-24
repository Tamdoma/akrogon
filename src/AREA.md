# src area

## Commands

- `bun src/akrogon.ts run-check -- <argv>...`
- `bun src/akrogon.ts verify [--sha <rev>] [--known-red]`
- `bun src/akrogon.ts status [<slug>]`
- `bun src/akrogon.ts phase <slug> <phase> --slot <A|B|C|D>`
- `bun src/akrogon.ts land <slug> --attempt <id>`
- `bun src/akrogon.ts stop-run [<run-id>]`
- `bun src/akrogon.ts guard own-modules`
- `bun src/akrogon.ts config`
- `bun src/akrogon.ts log <path>`

## Key files

- `src/akrogon.ts`: CLI dispatch
- `src/config.ts`, `src/state.ts`, `src/routing.ts`: config, state, phases
- `src/status.ts`: status output
- `src/waiting.ts`: chart-record readers
- `src/run-check.ts`, `src/admission.ts`: check runs, waiting runs
- `src/verify.ts`, `src/verify-pass.ts`: verify passes, receipts
- `src/deadline.ts`, `src/land.ts`: land deadlines, land run
- `src/phase.ts`, `src/batch.ts`: phase moves, merge batches
- `src/next.ts`, `src/listen.ts`, `src/seat.ts`: dispatch, listener, seats
- `src/hc.ts`, `src/transcript.ts`: hc terminals, transcripts
- `src/direct.ts`: direct leaves
- `src/timing.ts`, `src/timing-report.ts`, `src/scoreboard.ts`: timing reports
- `src/install.ts`, `src/release.ts`, `src/self-update.ts`, `src/rollback.ts`: install, releases
- `src/prune.ts`, `src/sync.ts`, `src/reconcile.ts`: records upkeep
- `src/evidence.ts`, `src/log.ts`, `src/flaky.ts`: logs, flaky report
- `src/guard.ts`, `src/preflight.ts`: checkout guards
- `src/shell.ts`, `src/flock.ts`, `src/scope.ts`, `src/tool-cgroup.ts`, `src/run-folder.ts`, `src/stop-run.ts`, `src/stop.ts`: process, run helpers

## Non-obvious patterns

- Status output lives in `src/status.ts`, not in the command table in `docs/reference/commands.md`.
- Waiting check runs live in `src/admission.ts`, not only in `src/run-check.ts`.
- Land time limits live in `src/deadline.ts`, not in `src/land.ts`.
- Phase options live in `src/routing.ts` and `docs/reference/state-and-phases.md`, not in `src/phase.ts` alone.
- Chart-record readers live in `src/waiting.ts`, not in `src/status.ts`, `src/prune.ts` or `skills/chart-issues/scripts/door-open.ts`.

## See also

- [Reference index](../docs/reference-index.md)
- `docs/reference/commands.md`, `docs/reference/checks.md`, `docs/reference/files.md`
