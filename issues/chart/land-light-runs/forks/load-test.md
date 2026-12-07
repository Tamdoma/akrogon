# Fork: load test

## Question

How does the door prove, before handoff, that runs beside a land do not hurt it?

## Taken

A's pick under Semi-autopilot, 2026-12-06 (B's sequencing, C's and D's isolation):

- Isolation: one disposable clone of the framework at green receipt sha 92d78ee0 (D) with a private `AKROGON_HOME` registering only it; its issues/ record files emptied before the first arm so no receipt is reused and no live record is written (B withdrew the live-home path; C, D).
- Suite argv (clone root): `AKROGON_HOME=<private> AKROGON_RUN_SLICE=akrogon-land.slice akrogon run-check --holder <h>/suite --name llr-<arm><n> -- sh -c 'exec bun run framework:verify'` (a wrapper, since run-check refuses the exact merge form).
- Load: 3 loops, each `AKROGON_HOME=<private> akrogon run-check --holder <h>/lane-<k> --name llr-load-<k> -- sh -c 'exec bun run framework:verify:cheap'`, started before the suite and repeated until it ends: the worst misclassification (a wrapped full `cheap` stage, #147's load) (B, C).
- Arms, order A U A U: A suite alone; U suite beside the load at today's placement. If U fails: A L A L with the load in `akrogon-light.slice` (CPUWeight=10). 46 min, plus 46 min if L runs.
- Quiet window: both repos paused (operator need N7) and, before each arm, no live akrogon run of any repo (`~/.akrogon/runs` records) and no seat mid-turn in framework or akrogon; work that starts mid-arm voids that arm, which is run again (C, D: pause stops new merges, not working seats).
- Pass, all of: (1) no failing test or timeout in a U run that its paired A run lacks (a flake both arms share is not a fail) (B); (2) no OOM kill and no `memory.events` `max` rise in akrogon.slice (B, C); (3) each U wall at or below its paired A wall times the slower A over the faster A (the measured noise, not a guessed allowance) (A, B, D); (4) both A runs reach the end with the same test inventory (D). Land-slice `cpu.pressure`, akrogon.slice `memory.events high` deltas and loop iteration exits and times are recorded, not gated (B).
- Limits: n=2 per arm catches large harm only; first-leg red near 49% on framework makes a red-rate claim impossible at this size (B, C, D). The leaf's rollout watch compares first-leg red, timeout rows and merge wall over the next 40 framework lands against the 40 before.

Rejected: D's zero first-leg reds in all four suites (about 2-6% pass chance for a harmless change, B, C); a fixed +8-10% wall allowance (guessed, inside 17% noise, B). Standing dissent: D wants both loaded walls at or below their own controls with no noise allowance.

Correction 2026-12-06 (A's, after the final-shape check slots/final-check-B.md, -C.md, -D.md):
- Checkouts on disk (not tmpfs /tmp): one clone of the framework at 92d78ee0 plus a sparse linked worktree excluding `issues/` for the suite (as next.ts `createSparseWorktree`) and one linked worktree per load lane, so no load writes into the suite's tree (`run-with-checkout-guard.ts` hashes tracked files; `run-with-root-state-guard.ts`) (B C10, C, D F2). Each checkout runs the config setup string `bun install --frozen-lockfile --backend=copyfile` once before arm 1 (B C11, C, D F2). Records are not emptied (run-check reads no receipt) (C, D F5).
- Private `AKROGON_HOME`: a copy of the machine config.yaml with `repos` replaced by the clone and `slots`, `harnesses`, `run_root` kept (C, D F5, B C7); the framework config's `env` keys exported from the caller as for real runs (C).
- Pass rule, replacing (1)-(4): (1) each U run completes every stage with the same test inventory as the A runs, and all three load lanes overlap it with completed `cheap` iterations, read from the logs (D F3); (2) no failing test or timeout in a U run outside the union of both A runs' failures (B C14); (3) no OOM kill or `memory.events max` rise; (4) the mean U wall is at or below the slower A wall (B C13, C).
- Quiet window: no live akrogon run record of any registered repo before each arm; any run that starts mid-arm voids it (B C15).
- L arm, if run: `akrogon-light.slice` unit file installed with CPUWeight=10 and the MemoryMax above, `daemon-reload`, `cpu.weight` read as 10 before the arm (B C8, D F1).

## Charting proofs

- 2026-12-06 U arm, run 11:10-12:11 UTC (framework and akrogon paused per N7a, free host CPU, logs /var/tmp/llr/logs, removed at chart end). Order A1 U1 A2 U2 at framework 92d78ee0, private AKROGON_HOME, suite in akrogon-land.slice, 3 lanes looping `framework:verify:cheap` in the leaf slice. No production run was live at any arm start; the in-arm void watcher read the private home during A1 (fixed before U1); A1 started at 0 production runs (11:09 check).
  - Wall (quiet to end): A1 11m03s, A2 10m43s, U1 19m32s, U2 19m27s (U includes a 20 s lane lead and the last lane iteration). Slowest stage, test:emdash-conversion: A 613 s and 596 s, U 1085 s and 1063 s (+75%).
  - Failures: A1 one emdash-kit expect; A2 none. U1 two hooks:selftest timeouts (F3, gate-after-repair); U2 six (F1, F3, gate-after-repair, cf-workers-deploy prep review 15 s timeout, two satellite-network private browser boundary). None in either A run.
  - Memory: no OOM kill, akrogon.slice `memory.events max` 0 throughout; `high` rose 40k (U1) and 18k (U2).
  - Lanes: 15 iterations per lane per U arm, 11 exit 0, 4 exit 137 (the first four after start, every lane, both arms).
  - Land-slice `cpu.pressure` not captured (the runner read akrogon-land.slice at the top level; it nests under akrogon.slice).
  - Verdict: U fails pass rules 2 (new timeouts) and 4 (mean U wall 19.5 min vs slower A 11.1 min). Placement 1a is out. Next per this fork: the L arm (A L A L), or cut.
- 2026-12-06 L arm, operator "o1" (door t126): run A L A L in the next natural quiet window with nothing paused (30 straight 10 s polls with no production run before each arm; an arm a production run overlaps is voided and rerun, at most 3 tries; deadline 24 h). akrogon-light.slice installed at ~/.config/systemd/user (CPUWeight=10, MemoryMax=16611385344 = 3 x one cheap run's slice memory.peak 5537128448, sampled 12:2x UTC); removed at chart end. Runner /var/tmp/llr/run-l.sh, logs /var/tmp/llr/logs/l.
  - Result, 2026-12-06 23:43 to 2026-12-07 01:43 UTC: A1 try 1 voided (one production poll), A1 try 2 clean 673 s. L1 three tries, all voided by framework live runs (41, 12 and 3 polls of 10 s): suite wall 1030 s, 1029 s, 1011 s. Try 3 overlapped production for about 30 s and still ran 1011 s against A's 673 s, 50% over pass rule 4's slower-A bar; one variant-parity click timeout seen in the L1 suite logs. The runner stopped at "L1 voided 3 times" (exit 3); A2 and L2 never ran.
  - Verdict: no clean L run exists, but the near-clean try misses rule 4 by far more than 30 s of overlap explains. Placement in akrogon-light.slice (CPUWeight=10) does not keep the land's wall on this host.

## Operator decision 2026-12-07

> Land light runs - o2, scrap it

O2 as offered: accept the 30 s overlap run as sufficient, so the light-slice placement fails and the chart closes without a leaf. Today's rule stays: every run of a repo that arrives after its live land waits for the land (src/admission.ts `holds`). Foreclosed: a clean rerun with framework paused (O1), parking (O3).
