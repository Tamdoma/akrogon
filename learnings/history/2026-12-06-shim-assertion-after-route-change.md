# Shim assertion left behind by a spawn-route change (2026-12-06)

## Case

Direct leaf `run-folder-reclaim` (Tamdoma/akrogon#195). Brief criterion 8 names "never two at once" for the listener's `reclaim-runs` child. The plan's proof row was "shim log free of OVERLAP". A late design correction (final-shape checks C1 and D F4) moved the child off the `akrogon` shim: the listener spawns `[process.execPath, src/akrogon.ts, 'reclaim-runs']`. The test kept `expect(passes(shim)).not.toContain('OVERLAP')`, which reads the shim's pass lock and so never sees the child.

## Evidence

- tests/hc-listener.test.ts at 6fa02277: the shim writes `OVERLAP` only when a second `akrogon` shim call finds its lock dir. src/listen.ts spawns the sweep without the shim.
- Review B found it by reading (review-B.md F2). The test was green and would have stayed green with `setInterval` in place of the exit-chained timer.
- Repair 9666d58b counts the listener's live `reclaim-runs` children under a held root lock. With `setInterval` the count was 6, not 1 (check-f2-break-interval-1796585533292-2701255.log).

## Abstract learning

An assertion proves something only through the route it observes. When a design correction changes how a process is started, each planned assertion on the old route still passes and now proves nothing. Re-derive the proof row from the corrected route, and show one deliberate break turning the assertion red.
