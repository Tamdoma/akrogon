# Brief: unreadable-seat-keeps-rows

## What

Make a seat process whose `/proc/<pid>/environ` and `/proc/<pid>/fd` cannot be read (a non-dumpable process, such as codex-cli 0.177.1) name no transcript instead of throwing, in one place: `proc()` in `src/transcript.ts`, using the existing `/proc` read helper `readProc`, moved out of `src/reconcile.ts` next to `procRoot()` in `src/scope.ts` and shared by both files. Also make `logMove` in `src/log.ts` record `session: null` with its existing structured warning for any error from the transcript lookup, not only `HcError`. Outcome: committed phase moves and dispatch passes by such a seat write their rows with `session: null`.

## Why

Tamdoma/akrogon#203. codex-cli 0.177.1 makes itself non-dumpable, so its `/proc` environ and fd are owned by root and unreadable to the same user. `proc()` treats only ENOENT and ESRCH as "nothing here" and rethrows EACCES. The throw reaches `logMove`, which catches only `HcError`, so `akrogon phase` exits 1 after the move is committed, and the log row and the `visit_start` timing row are lost. The same throw reaches every `transcriptFor` caller in `src/next.ts`. On 2026-12-12, 13 merged leaves in framework and patientnow-automation have no `-> merge` row, and patientnow-automation has no slot-B prompt rows that day.

## Done-criteria

Criteria 1 and 2 use an unreadable seat: the process hc reports as the seat terminal's pid or foreground pid refuses `/proc` `environ` and `fd` reads, no other process of that terminal names a transcript, and the terminal holds no `akrogon.transcript` label. The leaf already holds a `visit_start` row for its current phase before the move or pass under test (an earlier `akrogon next` pass writes one), so the dispatch that `akrogon phase` runs after a move cannot add the first one.

1. A committed `akrogon phase <slug> <to> --slot <X>` whose seat X is unreadable exits 0. `issues/log.jsonl` gains that move's row with `session: null`, and `issues/timings.jsonl` gains the move's `visit_start` row (that row has no session field). On the unchanged tree the same move exits 1 with `log append failed: EACCES` and writes neither row.
2. `akrogon next <slug>` delivering a prompt to an unreadable seat, with no seat reset pending for that slot, exits 0 and writes that delivery's `prompt` timing row with `session: null`. On the unchanged tree the same command exits 1, prints the slug's EACCES error, and writes no `prompt` row for that delivery.
3. When the moving seat's transcript lookup throws an error that is not an `HcError` after the move is committed, the row is still written with `session: null`, and the `transcript lookup failed` warning (slug and error message) is printed. The trigger is a claude-kind seat whose `<CLAUDE_CONFIG_DIR>/sessions/<pid>.json` is unreadable (EACCES, which `claudeTranscript` rethrows because `gone()` covers only ENOENT and ESRCH). On the unchanged tree that move exits 1 with `log append failed` and writes no row. A failure of the git reads or of the append itself still ends in `log append failed`, as today.
