# Design: codex-lock-transcript

## Binding decisions, verbatim

From `issues/chart/codex-transcript/forks/codex-route.md` `## Taken` (A's pick under Full autopilot, 2026-12-12), with its correction:

- Q1. `proc` is split so cmdline, environ and fd are each read on their own. A seat pid whose environ or fd read is refused answers `{ path: null }` unless a route names a path, so no `akrogon.transcript` label answers for any hardened harness. Routes in order: claude record; readable fd rollouts; held thread-writer lock; agy; pi. Lock route: the `/proc/locks` FLOCK WRITE lines whose pid is the seat pid, matched by inode against the files listed in `<codex home>/thread-writer-locks/`; the file name is the thread id; the rollout is the one file `<codex home>/sessions/**/rollout-*-<thread-id>.jsonl` whose first record's id equals the thread id, else `{ path: null }` (not yet written, or drift). Codex home: akrogon's own `CODEX_HOME`, else `$HOME/.codex`. A `/proc/locks` line that does not parse is ignored.
- Q2. More than one candidate (held thread locks, or readable rollouts) gives `{ path: null }`; newest mtime is not used. Rejected: newest mtime (a child thread can write last; 3a).
- Q3. Inode within the lock folder listing plus the seat pid on the holder line. Rejected: exact device through fdinfo and mountinfo (extra moving part).
- Not changed: `door-reset.ts` (sends `/new` and the start prompt without waiting for a new path), watch scripts, chart-usage, `logMove` (all take null as unknown).
- Different mechanism filed: the worktree removal guard in `src/reconcile.ts` `procTargets`, Tamdoma/akrogon#207.

Correction 2026-12-12, A's, after final-shape check 1:

- Across seat pids (`seatPids`: terminal pid, then foreground pid): a pid that names a path wins; else a pid that names its thread with no rollout yet, or a live pid whose environ or fd read was refused, gives `{ path: null }`; only when no pid answers does the `akrogon.transcript` label answer.
- Refused means EACCES or EPERM on a live pid. ENOENT or ESRCH means the process or one descriptor is gone: a gone process answers nothing, so the label rule for vanished processes stays as today, and a vanished single descriptor is skipped.
- Routes are tried in the fixed order; the first route that yields any candidate decides, and Q2 applies within that route only. Candidates are distinct target paths, so two descriptors on one file are one rollout.
- Only `/proc/locks` lines without `->` (holders, never blocked waiters) count.
- The rollout check compares the `session_meta` record's `payload.id` with the thread id.

Signposts (`issues/chart/codex-transcript/forks/signposts.md` `## Taken`, A's picks): 3a, undocumented codex internals allowed only behind a test that fails loudly when they change, null and never a wrong file; 5a, free proofs at charting, and this leaf owes one paid kinds and seat-reset run with a real codex seat; 6a, no writes outside akrogon. Excluded here: 1a, 2a and 4a (other charts' scope).

Standing design: `/home/ivan/.claude/skills/chart-issues/assets/standing-design.md`. In this leaf:

- Criteria 1 to 4 are new behaviour, proven by small tests at the `transcriptFor` boundary. A real non-dumpable process holds real FLOCKs under a temp codex home. There is no mocked `/proc`, and no faked `/proc/locks` text where a real lock can be taken. The transcript lookup tests live in `tests/door-reset.test.ts`; there is no separate transcript test file.
- Criterion 5 is the outside-contract proof the paid tiers give. Signpost 3a's loud test is read as this attended tier, run by name (`tests/e2e/tier.ts` header: not part of the `test` check), plus the free tests that pin the lock and rollout format. A later codex update that moves these internals shows as null codex rows, which usage tables print as unmeasured, until the tier runs again. That limit is accepted.
- No new machinery. The stand-in is an hc terminal running a short script with the repo's existing test helpers.

## Held disagreements

- Not a decision, the decision stands. Against Q3 (match the lock by inode within the lock folder listing plus the holder pid). The fact: on this btrfs home the `/proc/locks` device field (00:40) does not equal `stat` dev (0x42), and an exact device match is possible by opening each lock file and joining `/proc/self/fdinfo` mnt_id to `/proc/self/mountinfo`. The consequence argued: if the seat's real lock lies outside the searched codex home, an unrelated FLOCK the same pid holds on another filesystem could share an inode number with an unheld lock file in the searched folder and name a wrong thread. Raised by chart codex-transcript, rebuttal batch map-rebuttal, label j6. State: dropped by A under autopilot on 2026-12-12. A's ground: the scenario needs a seat whose codex home is outside the searched one, which no host has today, plus an inode collision on the same pid. The added part (open, fdinfo, mountinfo join) is set against the standing value simplicity.

## Leaf architecture

Owned surfaces:

- `src/transcript.ts`: `proc`, `fromProcess`, `rollouts`, the combination of `seatPids` answers in `transcriptFor`, and a new lock route beside `agyConversation`.
- `src/scope.ts` `readProc`, only if the refused/gone split needs it there. Its other caller, `src/reconcile.ts` `procTargets`, keeps its current behaviour (the #207 mechanism is excluded).
- `tests/door-reset.test.ts`, for criteria 1 to 4 and for its existing codex `/new` case.
- `tests/door-agent.ts`, codex mode only. Today it keeps the first rollout open after `/new` and opens a second at the next prompt, so under Q2 its two open rollouts would read null. It changes to release the previous rollout at `/new`, as real codex releases the previous thread's lock there (proof P2). The existing `['codex', '/new']` reset case then still names the fresh file.
- `tests/e2e/kinds.e2e.ts` and `tests/e2e/seat-reset.e2e.ts`, for the codex records criterion 5 asks for. Each sets `process.env.CODEX_HOME` to the real codex home (`realHome/.codex`) for its in-process lookups, as it already sets `XDG_RUNTIME_DIR`. `tests/e2e/tier.ts` is not changed.
- In `tests/e2e/kinds.e2e.ts`, the agy transcript expectation changes from `conversation_summaries.db` to `conversations/<id>.db`. That is the path `agyConversation` returns since 2026-11-08 (953d6054) and the one `seat-reset.e2e.ts` already expects. The stale line would turn this leaf's own proof red.

The pi exception stays as today. In `transcriptFor`, a pi `akrogon.transcript` label that is not older than the file pi's argv names still wins over that argv file. Combining pids changes only which pid answers first: a readable pid that names a path wins over a refused pid. When the winning pid is pi, the pi exception then applies to it unchanged.

Literal interfaces:

- `/proc/locks` line `<n>: FLOCK  ADVISORY  WRITE <pid> <maj>:<min>:<inode> <start> <end>`, where a blocked waiter carries `->` after `<n>:`. The waiter form comes from proc(5), and the chart did not observe it, so criterion 3(c) observes it.
- Lock files are `<codex home>/thread-writer-locks/<thread-id>.lock`.
- Rollouts are `<codex home>/sessions/<yyyy>/<mm>/<dd>/rollout-<ts>-<thread-id>.jsonl`, first line `{"type":"session_meta","payload":{"id":"<thread-id>",...}}`.

These are codex internals, observed on codex-cli 0.177.1 (proofs P1, P2 in the fork).

Consumers of the changed result. Each takes a path or null and needs no change:

- `src/log.ts` `logMove` (row `session`).
- `src/next.ts`: prompt timing rows, and the retired-session compare in seat reset and retire. For codex the same-pane start runs `resetSession`, which already polls `transcriptFor` for a new path for up to `AKROGON_RESET_CONFIRM_MS` (30 s). `seatCommand` samples at start.
- `skills/chart-issues/scripts/transcript.ts` (door seats.yaml; its pi self-publish branch is unchanged).
- `skills/chart-issues/scripts/door-reset.ts`.
- `skills/watch-issues/scripts/observe.ts`, `start.ts`, `timer.ts`.
- `skills/chart-issues/scripts/chart-usage.ts` `codexSession`.

A codex seat now changes path after `/new` (probe P2). Watch `timer.ts` counts changed paths, as it already does for other harnesses. `src/next.ts` is not owned. If the paid run shows the existing 30 s reset wait expiring for codex, the leaf stops `failed` with that evidence rather than adding a wait.

Exclusions:

- The worktree removal guard (`src/reconcile.ts` `procTargets`), owner Tamdoma/akrogon#207.
- Account-selected codex homes set by `omarchy-agent-account-exec`: a seat under a home other than akrogon's `CODEX_HOME` or `$HOME/.codex` reads null (chart Off route).
- No history repair of past null rows.
- No other kind's behaviour, except the agy test expectation above.

Open for the plan:

- Whether the lock route lives in `fromProcess` as a route or after `proc` reports a refusal. The decided order, the per-route Q2 rule and "only the lock route for a refused pid" bind either way.
