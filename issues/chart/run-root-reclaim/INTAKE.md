# Intake: run-root-reclaim

## Scope

Tamdoma/akrogon#195: dead held-run RAM folders under run_root are never reclaimed. Routed to this door by the akrogon watch t346 on the operator's behalf, 2026-12-06.

## Provenance

- Tamdoma/akrogon#195, author ivanjuras, created 2026-12-06T18:31:32Z, read 2026-12-06T18:32:37Z. Copied verbatim below.
- hc message from t346 (akrogon watch), 2026-12-06: "Operator (Ivan) asks you to start immediately on https://github.com/Tamdoma/akrogon/issues/195 ... Operator decision in the issue: chart the solution with your consultants now and fix it yourself through the manual route; the mechanism must be very elegant, small and minimal, and no dead run may keep RAM."

## Source: Tamdoma/akrogon#195

Origin repo: Tamdoma/akrogon

Unverified intake.

## Operator decision (Ivan Juras, 2026-12-06)

- No dead run may keep RAM. When a run is no longer working and no longer being worked on, its RAM folder is reclaimed, always.
- The mechanism is very elegant, small and minimal.
- c-akrogon charts the solution with its consultants immediately and fixes it itself through the manual route.

## Observation

On 2026-12-06 around 19:15 local, the host (123 GB RAM, 62 GB tmpfs `/tmp`, 32 cores) was thrashing:

- `/tmp` tmpfs was 83% full (51 GB). `/tmp/akr-run` (machine `run_root`) held 49 GB.
- One live framework run, `run-DjSGOJ`, held 24 GB.
- 13 more `run-*` folders held about 25 GB. None had a live process (no `/proc/*/cwd` inside, no cmdline reference) and none had a `.owner` file. They were 1 to 22 hours old.
- Swap was 16 GB. CPU was 86% system time and 3% user. Load average was 123.
- akrogon seats crawled. A plain grep took minutes. A full `bun test` that takes about 3 min ran past the agent's 30-min tool limit and was lost (suite-waits `swf-bseq-1`).

The 13 folders were removed by hand. That freed 24 GB (`/tmp` went to 43%, free RAM from 3 GB to 27 GB).

The user journal shows the guard's stop-post timing out exactly when the dead folders were last written:

| guard `State 'stop-post' timed out. Terminating.` | dead folder mtime |
|---|---|
| 16:55:51 `akrogon-run-531ec603-…-guard.service` | `run-OqEH31` 16:55 |
| 17:05:42 `akrogon-run-5c22ede9-…-guard.service` | `run-hMJXpE` 17:05 |
| 17:19:23 `akrogon-run-2ddbe4b8-…-guard.service` | `run-TLQgf3` 17:19 |
| 17:45:35 `akrogon-run-9e78ae34-…-guard.service` | `run-87g8I0` 17:45 |
| 18:33:57 `akrogon-run-6c79cbf8-…-guard.service` | `run-TW7DdP` 18:33 |

The folders held framework test fixtures (`fixture-*`, `launch-seq-*`, `launch-rec-*`, `bun-cache`), 2.4 to 4.3 GB each.

## Location

- `src/run-check.ts:506-513`: a held run with `run_root` set gets `mkdtempSync(resolve(runParent, 'run-'))` as its TMPDIR. Removal is left to the guard.
- `src/scope.ts` `startRunGuard`: the guard service runs with `-p TimeoutStopSec=5` and removes the folder in `ExecStopPost=rm -rf <tmp>` (after a `find … chmod u+rwx`).
- `src/reconcile.ts:1172-1218`: the sweep reads `run-*` only under the leaf scratch root (`dirname(leafTemp(repo, 'x'))`, `/var/tmp/akr-1000/...`). It never reads `run_root`.
- Machine config `~/.akrogon/config.yaml:49`: `run_root: /tmp/akr-run`.

## Reproduction

Run framework leaves and lands with `run_root` on tmpfs under host load. Any held run whose TMPDIR grows to a few GB, with tens of thousands of files, can outlast the 5 s stop-post window. The folder then stays until removed by hand. Five of the dead folders appeared in under 2 hours today.

## Expected behavior

A held run's RAM folder is gone soon after its run ends, however the run ends, and dead runs never fill `/tmp`.

## Urgency

High. Leftovers pile up in RAM, push the host into swap and kernel thrash, and slow every repo's seats. The only workaround is to delete `/tmp/akr-run/run-*` folders with no live process by hand.

## Suspected cause

Supported (agent):
- Main condition: the guard's `ExecStopPost=rm -rf` shares the service's `TimeoutStopSec=5`. Removing a multi-GB tree takes longer than that under load, so systemd terminates `rm` partway and the rest stays. Each of the five timed-out guards above matches a dead folder's mtime to the minute.
- Contributing condition: nothing retries. Reconcile sweeps only the leaf scratch root, and held-run RAM folders carry no `.owner` record, so no later pass can tell a dead one from a live one.

Files read: `src/run-check.ts` (418-457, 495-545), `src/scope.ts` (`startRunGuard`), `src/reconcile.ts` (1170-1225), `src/config.ts` (25-61, 425-445), user journal for `*-guard.service`.

Not inspected: the other 8 dead folders (older than today's journal window read, or ended by the separate `status=5/NOTINSTALLED` path where the scope was already gone). Not checked whether ExecStopPost still runs when the guard's slice is stopped from outside.

Related reports: Tamdoma/akrogon#148 (closed). It moved run scratch to RAM and named `startRunGuard` and the reconcile sweeps. This report is a new defect in that RAM path, not a reopen. Searched Tamdoma/akrogon, all states: "run_root guard" (limit 10, none), "akr-run tmpfs" (limit 10, #148), my reports since 2026-12-04 (limit 30, none covering).

## Agent findings

- 2026-12-06T18:32:37Z: /tmp is 9% used (5.6G of 62G). /tmp/akr-run holds two live run folders (run-DjSGOJ 3.1G, run-YBaCCi 718M) and loose probe files (classify-*.json, f1-edit.py, seqprobe, val-rerun-names.txt) from other doors.
- 2026-12-06T18:49:56Z: A removed dead /tmp/akr-run/run-DjSGOJ (3.1G, last write 19:30:38 local = guard 285fdda3 stop-post timeout per map-B E-a and map-C; no loaded guard names it, no process cwd or fd inside).

- 2026-12-06 (A, after landing 230a65ec): removed old-form `/tmp/akr-run/run-DiIvAg` (4.5G) by hand. Evidence the run ended: writer pid 2623271 dead; framework log `issues/open/lean-tests/test-trim/n1-released-trim-area/implementation/check-verify-1796584945776-2623271.log` names the folder; guard `akrogon-run-a9de5036-c4c0-4009-ad88-a3287d06b75a-guard.service` journal: `State 'stop-post' timed out. Terminating.` at 20:22:25, the old release's ExecStopPost cut by the 5 s stop limit (the #195 failure), folder last written 20:22.
- 2026-12-06 (A, after landing 230a65ec): removed old-form `/tmp/akr-run/run-Zouz2z` (3.2G) by hand. Evidence: writer pid 2817571 dead; framework log `issues/open/lean-tests/test-trim/verify-area-lanes/implementation/check-verify-1796583673453-2817571.log` names the folder; guard `akrogon-run-902dda6a-a732-441f-b2b2-c34b32fb5597-guard.service` journal: `State 'stop-post' timed out. Terminating.`, scope and guard inactive, folder last written 20:01.
