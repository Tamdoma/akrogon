# Reclaim mechanism

## Question

How does every dead held run's RAM folder under `run_root` go away, with the smallest mechanism (seed decision #195)? Slot map: slots/map-merged.md (D1-D4).

## Findings

See slots/map-merged.md. Key: the run record's `ownLive` already is the liveness the decision names; the only remover is a 5 s systemd stop-post; nothing akrogon runs on a timer.

## Taken

A's pick (semi-autopilot) 2026-12-06, final after two final-shape checks (slots/final-check-B/C/D.md, slots/final-check2-B/C/D.md). The seed decision (forks/seed-decision.md) binds it.

1. Claim. A held run with `run_root` set draws a folder name `run-XXXXX` (5 random base62 characters, 9 bytes, so old `mkdtemp` names `run-XXXXXX` can never match; B,C,D) and writes the claim `run_root/run-XXXXX.claim`: JSON of the run record's liveness fields `{ boot_id, pid, start_time, slice, unit, run }`, the exact input of `ownLive`. The claim is written to a temp file whose name the sweep never matches, `linkSync`ed to the claim name (atomic, exclusive: an existing claim refuses the name and the run draws again), and the temp is unlinked at once (B Y2). A claim names its own liveness, so one sweeper serves every state home sharing a root. Nothing without a claim (old folders, loose files, other doors' folders) is ever touched.
2. Order. Inside the held branch's `try`, after `startRunGuard` and `runCancelled`: read `ensureRunRoot()` once, write the claim, then `mkdirSync(folder, 0700)`. On EEXIST the run unlinks its claim and draws again (C2, D F1). Only after `mkdirSync` returned does the run own the folder; before that the `finally` unlinks the claim alone (B Y3).
3. Removal at run end. In the held branch's `finally`, after `await admission.end()` resolved and only when `unitsPopulated(claim)` reads both units empty (the check `withAdmission` already uses; D F6): `removeTree(folder)`; the claim is unlinked only when the folder no longer exists (B Y1, C4). Otherwise both stay for the sweep, with one stderr warning.
4. `removeTree(path): boolean`: `rm -rf <path>` spawned directly; if it fails and the path still exists, `find <path> -type d ! -perm -u=rwx -exec chmod u+rwx {} ;` and `rm -rf` again; true when the path is gone. No time cap, no capture dirs (C D4).
5. Guard. `startRunGuard` loses its `tmp` parameter and both `ExecStopPost` lines; `TimeoutStopSec=5` stays (host default is 2 s; C).
6. Sweep. One hidden verb, `akrogon reclaim-runs`, placed before `switch (verb)` like `tool-kill-helper`. It holds one lock, `<root>/.reclaim.lock`, for the whole sweep of a root, so two sweepers never act on one claim (D F2). For each `run-*.claim` file (`dirent.isFile()`) directly under a root: a claim gone between listing and reading is skipped; an unreadable or unparseable claim is kept and reported; a claim `ownLive` reads live is kept; otherwise `removeTree(folder)`, and the claim is unlinked only when the folder is gone. A failure on one claim is reported and the loop goes on (C4). `liveStartTime` treats ESRCH like ENOENT (C3).
7. Roots. `ensureRunRoot` adds its root to `<state home>/run-roots` (one path per line) when absent; the sweep visits every listed root that exists, plus the configured one, so changing or removing the `run_root` key never strands a claim (D F3). A listed root that no longer exists is skipped; the list is never rewritten, so a concurrent append is never lost.
8. Who sweeps. The listener spawns `[process.execPath, <toolRoot>/src/akrogon.ts, 'reclaim-runs']` (not `akrogon` on PATH, as land.ts and verify.ts spawn their children, so the test shim's pass lock is not taken; C1, D F4) outside the pass queue: first after one interval, then one interval after the previous child exited (single-flight). Interval `AKROGON_RECLAIM_MS`, default 60 000, parsed with `msSchema`. A failed child logs one JSON line; the listener never dies of it. tests/hc-listener.test.ts's `listen()` helper sets the interval high by default; the tick's own test sets it low (B Y4).
9. Limits, in docs/reference/config.md's `run_root` row: a release without this sweep (after `akrogon rollback`) leaves claims to the next release's sweep; old-form folders with no claim are never touched by code, and a hand removal needs evidence the run ended (its guard's journal), not only an empty process scan (D F9).

End paths: clean, red, refused publish, stop-run (3). Wrapper killed, scope drains: claim live until the scope empties, then the next sweep. Guard fails to start: no claim, no folder. Killed between claim and mkdir: dead claim, `rm -rf` of a missing path succeeds, claim unlinked. Removal killed midway or failing: claim stays, next sweep. akrogon stop / direct-drop / slice stop: (3) or the sweep. Reboot: tmpfs empty; old-boot claims read dead. Private home sharing a root: swept through its claims. Root key changed or removed: listed root still swept.

Off route: home tags and a `tmp` field in the run record (replaced by claims), guard ExecStart removal (C S1), sweeps in admission, reconcileHost or stopLeafWork (one sweeper within one interval), heuristics for old-form folders, a new timer unit (the listener already runs).
