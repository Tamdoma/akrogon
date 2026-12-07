# Brief: run-folder-reclaim

## What

A held run with `run_root` set gets a RAM TMPDIR that only its guard's `ExecStopPost=rm -rf` removes, capped by `TimeoutStopSec=5` and never retried. Replace that with: the run claims its folder (a `run-XXXXX.claim` file beside it holding the run record's liveness fields), removes the folder itself after its units stop, and a hidden `akrogon reclaim-runs` verb, started by the listener once per interval, removes the folder of every claim `ownLive` reads dead. The guard's two `ExecStopPost` lines go.

## Why

Tamdoma/akrogon#195: on 2026-12-06, 13 dead folders held 25 GB of the 62 GB `/tmp` tmpfs and pushed the host into swap (load 123, 86% system CPU); six guard `stop-post' timed out` lines that day each match a dead folder's last write, one of them (`run-DjSGOJ`, 3.1 GB, 185,743 entries) a clean exit. Operator decision: no dead run may keep RAM, always; the mechanism is very elegant, small and minimal.

## Done-criteria

1. A green run, a red run, a refused publish and a `stop-run` of a held run with `run_root` set each leave `run_root` with neither its folder nor its claim when run-check returns, including a tree with a directory lacking u+rwx and a hard link to a file outside whose mode stays unchanged.
2. The guard unit has no `ExecStopPost` and keeps `TimeoutStopSec=5`.
3. `akrogon reclaim-runs` removes the folder and then the claim of a claim whose writer is dead (or from another boot) with both units empty; keeps a claim whose writer lives, a claim whose writer is dead while its scope still holds a process, and an unreadable claim; and touches no entry without a claim (an old-form `run-XXXXXX` folder, a loose file, a loose folder).
4. With the wrapper SIGKILLed while its payload ignores TERM, the folder is kept while the scope holds a process and is gone after the first `akrogon reclaim-runs` once the scope is empty.
5. A removal that fails keeps the claim, and a later `akrogon reclaim-runs` finishes the folder; a failing claim does not stop the sweep of the others.
6. A held run records its `run_root` in `<state home>/run-roots`; a listed root that is no longer the configured `run_root` is still swept, and a listed root that no longer exists is skipped without error.
7. When the drawn name's folder already exists without a claim, the run draws another name and the existing folder is untouched.
8. The listener starts `reclaim-runs` once per `AKROGON_RECLAIM_MS` (default 60 000), never two at once, outside the pass queue; a failing child is logged and the listener keeps running and keeps waking passes; the existing pass-order assertions of tests/hc-listener.test.ts hold.
