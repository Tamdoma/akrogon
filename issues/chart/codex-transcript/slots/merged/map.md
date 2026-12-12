# Merged map: codex-transcript

Batch `map`, relabelled 2026-12-12: notes j1, q2, z9 (key slots/keys/map.b64). Tags are provenance only.

## Facts (checked by A 2026-12-12)

- [j1] codex 0.177.1 installed 2026-12-11 19:50Z; the last log rows naming a codex rollout are patientnow-automation 2026-12-11T18:50Z and framework 2026-12-11T16:37Z. On this host the loss starts at that install.
- [j1 q2 z9] `src/transcript.ts` `proc` reads cmdline, environ and fd in one `readProc`; the refused environ drops all three, so `fromProcess` returns null for a codex pid although cmdline and stat stay readable.
- [q2 z9] `transcriptFor` then lets the terminal's `akrogon.transcript` label answer (`named === undefined`), which for a codex seat can only be an older file: a wrong answer, not a null.
- [j1 q2 z9] Each live codex pid holds one FLOCK WRITE on `<codex home>/thread-writer-locks/<thread-id>.lock`; other FLOCKs it holds are unrelated (`.sqlite-maintenance.lock`, `tmp/arg0-linux/*/.lock`) [z9]. Unheld lock files remain after a seat exits, so only a `/proc/locks` holder line counts [z9].
- [q2 z9] `/proc/locks` device (00:40) differs from `stat` dev (0x42) on this btrfs home. [z9] match the inode within the lock folder listing; [q2] join `/proc/self/fdinfo` mnt_id to mountinfo for an exact device.
- [j1 z9] The thread id is the rollout filename suffix; `state_5.sqlite` `threads.rollout_path` holds the same path. [q2] a suffix listing of 1,000 files took 1.47 ms.
- [j1 z9] `omarchy-agent-account-exec` may set `CODEX_HOME` per account; empty on this host. akrogon cannot read a hardened process's env.
- [j1] No codex flag pins a session id at start, so pi's start-time route does not transfer.
- A probe 2026-12-12 (`direct/new-probe.sh`, run 017c9e2c): a fresh codex takes its thread lock at start, before any prompt, and writes no rollout until the first message; after `/new` the old lock is released and a new thread's lock is held. So a seat names its thread at once, with path null until the first message (the existing `Named { path: null }` case).
- [q2 z9] Callers: `logMove`, `next.ts` timing, retire and start rows, `door-reset.ts` (needs the change after `/new`), `chart-issues/scripts/transcript.ts`, watch `observe.ts`/`start.ts`/`timer.ts` (three changed paths stop a watch [q2]), chart-usage `codexSession`. All take null as unknown. [z9] codex seat reset in `next.ts` reopens a new process.
- [z9] `src/reconcile.ts` `procTargets` reads cwd and fd per pid; a hardened codex inside a worktree is invisible to the removal guard. Different outcome (cleanup).
- [q2] `tests/door-agent.ts` stand-in exposes a readable fd rollout; a lock-only route breaks it. [q2] `tests/isolation.ts` replaces HOME; e2e tiers read realHome from passwd.

## Points

P1 · Route (signpost 3a taken).
- [j1 q2 z9] `/proc/locks` holder → lock file in `<codex home>/thread-writer-locks/` → thread id → rollout. [j1 z9] rollout by filename suffix under `sessions/`; [q2] also check the first record's id. sqlite rejected by all [q2 z9] (second internal, WAL sidecars).
- [q2] keep readable fd discovery first; never pick by mtime among competing rollouts.

P2 · Matching. [z9] inode within the lock folder listing plus the seat pid on the holder line; [q2] exact device via mountinfo.

P3 · Unresolved hardened codex. [q2 z9] return `{ path: null }` so no stale label answers; identify codex from readable cmdline [z9].

P4 · Several thread locks on one pid. [j1] null; [z9] newest mtime, null on a tie; [q2] null unless current ownership is proven.

P5 · Reach. [j1 z9] split `proc` so cmdline, environ and fd fail separately (same code path, keeps claude, agy and pi tests green); [z9] codex-only add-on leaves the next hardened harness broken.

P6 · Codex home. [j1 z9] akrogon's own `CODEX_HOME`, else `$HOME/.codex`; an account-home seat reads null. [q2] supply the seat home narrowly without defeating test isolation.

P7 · door-reset. [z9] in scope only if the lock follows `/new` (probe now shows it does).

P8 · Proof. [q2 z9] the paid kinds and seat-reset runs are the loud test of the internal; [q2] assert the writer-to-rollout join itself and the first prompt row's identity, not only a path regex.

## A's current leaning (one position among the rest)

One leaf. Split `proc`; codex recognised by cmdline; route: fd rollout when readable, else exactly one held thread-writer lock (inode in the listing, holder pid equal to the seat pid) → rollout by suffix under the codex home, `{ path: null }` when the rollout is not yet written; more than one held lock, or none, gives `{ path: null }` for a codex pid so no label answers. Codex home: `CODEX_HOME` else `$HOME/.codex`. door-reset needs no own change. Proof: free unit tests with a stand-in holding a real FLOCK, plus the paid kinds and seat-reset codex runs asserting the lock join.

## Not carried

- [q2] exact device through mountinfo. Ground: concrete cost; the inode is matched only against files listed in the lock folder and the holder pid must be the seat's, so a collision needs the same pid to hold another FLOCK on a same-numbered inode elsewhere.
- [z9] newest mtime among several held locks. Ground: signpost 3a (null, never a wrong file).
- [q2] first-record id check on the rollout. Ground: duplicate; the suffix is the thread id and one match is required.
- [q2] bounding a wait at prompt recording for late rollout files. Ground: repo fact; the probe shows the lock names the thread at once, and `{ path: null }` already means "known, not yet written".

## Open questions

- none material.

## Where positions differ

- P2 matching (inode in listing, or exact device).
- P4 several locks (null, or newest mtime).

## Rebuttal batch map-rebuttal (2026-12-12, labels j6 and q2, key slots/keys/map-rebuttal.b64)

- j6 P2, defends not-carried exact device through mountinfo: dropped on a verified ground, standing dissent. The defence cites no recorded failure; its scenario needs the seat pid to hold a FLOCK on another filesystem whose inode equals an unheld lock file in the searched folder while its real lock lies outside that folder. The named part it adds (fdinfo mnt_id → mountinfo join, opening each lock file) is checked in the probe it describes and set against the standing value simplicity. Recorded in the leaf's `## Held disagreements`.
- j6 P1/P4, no newest-mtime pick on readable fds either: carried. Several readable rollouts give `{ path: null }`, the same rule as several held locks. q2 withdrew newest mtime (state_5.sqlite: no akrogon worktree thread is a spawn parent), so P4 is settled: more than one candidate gives null.
- j6, defends the first-record id check: carried. It stands beside the pick and turns a naming drift into null instead of a wrong file (3a); cost is reading one line.
- j6 P3, a label trusted when the pid is gone: dropped on a verified ground. The trigger does not reach it: a process that no longer exists is not hardened, and that fallback is unchanged behaviour for every harness.
- j6 P6, real home for the in-process lookups of the paid tests: carried as a design line (`tests/e2e/tier.ts` `realHome`).
- j6 P8, assert the first prompt row's session against the delivered prompt: carried as a done-criterion; a bounded wait only if that run shows the rollout is not yet written at recording (Open for the plan).
- q2 R1, the free stand-in must be non-dumpable and its fd refused before the path is asserted: carried.
- q2 R2, no codex recognition by cmdline: carried, replacing A's leaning. A seat pid whose environ or fd read is refused gives `{ path: null }` unless a route names a path, so no label answers for any hardened harness.
- q2 R3, `src/reconcile.ts` `procTargets` needs a destination: carried. Filed through /seed-issue (Off route line in CHART.md).
- q2 no disagreement on P1, P2 (inode in listing plus holder pid), P5, P6, P7; door-reset sends `/new` and the start prompt without waiting for a new path, so it needs no change.
