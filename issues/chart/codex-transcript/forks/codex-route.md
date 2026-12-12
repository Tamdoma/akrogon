# Codex route

## Question

Q1. How does akrogon name a hardened codex seat's transcript, and what does a seat whose `/proc` reads are refused answer when no route names a path?
Q2. When more than one candidate is held (thread locks, or readable rollouts), which one?
Q3. How is a held lock matched to its file?

### Carries

- Signposts `## Taken` (forks/signposts.md): 3a undocumented codex internals allowed behind a loud test, null and never a wrong file; 5a free proofs at charting, paid kinds and seat-reset run in the leaf; 6a no writes outside akrogon.
- Standing: fix the shared cause on the same code path; a different mechanism is filed.

## Findings

Merged map with the rebuttal section: slots/merged/map.md (batch `map`, labels j1, q2, z9; rebuttal labels j6, q2). Every position and dissent is there.

## Charting proofs

- P1 · lock to thread to rollout, live, free. 2026-12-12, codex-cli 0.177.1, identity: user ivan (uid 1000), read-only. Commands: `grep " <pid> " /proc/locks`; `stat -c %i ~/.codex/thread-writer-locks/*.lock`; `ls ~/.codex/sessions/2026/12/*/ | grep <thread-id>`. Inputs: pids 2853866, 4049486. Result: each pid holds one FLOCK WRITE whose inode equals one `<thread-id>.lock`; a rollout `rollout-<ts>-<thread-id>.jsonl` exists for it; the `/proc/locks` device field (00:40) does not equal `stat` dev (0x42) on this btrfs home. Cleanup: none (read-only). Limits: two steady processes; says nothing about sub-threads or other homes.
- P2 · lock at start and after `/new`, paid. 2026-12-12, codex-cli 0.177.1 started in hc terminal t64v (`codex --no-daemon -m gpt-6.3-astra -c model_reasoning_effort=low -a never -s read-only`, cwd `direct/new-probe/`), probe `direct/new-probe.sh --turns 2` through `akrogon run-check --name new-probe --holder <chart>/direct` (run 017c9e2c-a91b-43a5-8e93-6f5ce3af7fc1; budget 2 low-effort model replies, reason: the only way to see whether the lock follows `/new`; first attempt run 5e4cb69e failed before any model call because hc was not reachable from the run). Result: a fresh codex holds a thread lock before any prompt and writes no rollout until the first message; after `/new` the old lock is released and a new thread's lock is held. Cleanup: terminal t64v killed and removed; the two probe rollouts stay in `~/.codex/sessions` (codex's own records). Limits: one process, one `/new`; resume and fork not observed.
- P3 · sub-threads in akrogon seats, free (a consultant's read-only probe, rebuttal q2): `~/.codex/state_5.sqlite` holds 1,483 threads with a cwd under `~/.akrogon/worktrees/`, none a parent in `thread_spawn_edges`. Limits: past seats only.

## Taken

A's pick under Full autopilot, 2026-12-12, from the merged map and its rebuttals (signpost 3a decided Q1 and Q2; simplicity decided Q3):

- Q1. `proc` is split so cmdline, environ and fd are each read on their own. A seat pid whose environ or fd read is refused answers `{ path: null }` unless a route names a path, so no `akrogon.transcript` label answers for any hardened harness. Routes in order: claude record; readable fd rollouts; held thread-writer lock; agy; pi. Lock route: the `/proc/locks` FLOCK WRITE lines whose pid is the seat pid, matched by inode against the files listed in `<codex home>/thread-writer-locks/`; the file name is the thread id; the rollout is the one file `<codex home>/sessions/**/rollout-*-<thread-id>.jsonl` whose first record's id equals the thread id, else `{ path: null }` (not yet written, or drift). Codex home: akrogon's own `CODEX_HOME`, else `$HOME/.codex`. A `/proc/locks` line that does not parse is ignored.
- Q2. More than one candidate (held thread locks, or readable rollouts) gives `{ path: null }`; newest mtime is not used. Rejected: newest mtime (a child thread can write last; 3a).
- Q3. Inode within the lock folder listing plus the seat pid on the holder line. Rejected: exact device through fdinfo and mountinfo (extra moving part). Standing dissent: rebuttal batch map-rebuttal, label j6, holds that an unrelated FLOCK on another filesystem could share an inode with an unheld lock file while the real lock lies outside the searched home; dropped on the standing value simplicity, recorded in the leaf's Held disagreements.
- Not changed: `door-reset.ts` (sends `/new` and the start prompt without waiting for a new path), watch scripts, chart-usage, `logMove` (all take null as unknown).
- Different mechanism filed: the worktree removal guard in `src/reconcile.ts` `procTargets`, Tamdoma/akrogon#207.

Correction 2026-12-12, A's, after final-shape check 1 (batch codex-route-final-check-1, labels d7 and x0, all findings carried; no new mechanism, so no second check):

- Across seat pids (`seatPids`: terminal pid, then foreground pid): a pid that names a path wins; else a pid that names its thread with no rollout yet, or a live pid whose environ or fd read was refused, gives `{ path: null }`; only when no pid answers does the `akrogon.transcript` label answer (d7 F1, x0 F2).
- Refused means EACCES or EPERM on a live pid. ENOENT or ESRCH means the process or one descriptor is gone: a gone process answers nothing, so the label rule for vanished processes stays as today, and a vanished single descriptor is skipped (x0 F1).
- Routes are tried in the fixed order; the first route that yields any candidate decides, and Q2 applies within that route only. Candidates are distinct target paths, so two descriptors on one file are one rollout (x0 F3).
- Only `/proc/locks` lines without `->` (holders, never blocked waiters) count (d7 F2).
- The rollout check compares the `session_meta` record's `payload.id` with the thread id (d7 F3).

Charting proof P4 · free, 2026-12-12: `akrogon run-check --name standin-probe --holder <chart>/direct -- direct/standin-probe.sh` (run f677551c). A python3 3.14.10 process calls `prctl(PR_SET_DUMPABLE, 0)`, takes `fcntl.flock(LOCK_EX)` on a temp file and sleeps. Result: `/proc/locks` lists `FLOCK ADVISORY WRITE <its pid> 00:3c:<inode>`; its `fd` and `environ` reads are refused. Cleanup: process killed, confirmed stopped, temp dir removed. Limits: kernel 7.3.6-10-omarchy, this host; it is a stand-in, not codex.

Note on the d7 F2 waiter-line fact (`->` marks a blocked request in `/proc/locks`): its writer says it is model knowledge of proc(5) and kernel `fs/locks.c`, not probed. Ignoring `->` lines is harmless whether or not codex ever waits, so the rule stands.
