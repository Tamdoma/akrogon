# hc wait under a tier runtime cannot name its caller

Date: 2026-12-13. Case: leaf lean-fixes/exchange-fixes, implement A, isolation of the criterion 5 live run. The same mechanism broke bench p1 run 1 (`issues/chart/autopilot-lean/forks/bench.md`, "Setup fault, 2026-12-13").

A process inside an hc terminal whose `XDG_RUNTIME_DIR` points at a tier runtime (a folder linking `herdr-core/<session>.sock` to the real socket) keeps the core's `HC_TERMINAL_SOCKET`, the real runtime's path. `hc wait --children any` there answers `{"error":{"kind":"needs_target","message":"whose children?"}}`, so exchange.ts's collect cannot wait. With `HC_TERMINAL_SOCKET` set to the tier runtime's link it names its caller.

Evidence: free probes 2026-12-13 from the seat's terminal: `XDG_RUNTIME_DIR=$TMPDIR/xfp hc wait --children any --json --timeout 1` gave `whose children?` (exit 7); adding `HC_TERMINAL_SOCKET=$TMPDIR/xfp/herdr-core/infra.sock` returned `"terminal":"t680"`. In the tier: `issues/open/lean-fixes/exchange-fixes/implementation/check-exchange-live-probe-1797178022049-940745.log`, `exchange-live-probe/probe.json` (`"terminal":"t1"` from bun through spawnCaptured).

Learning: a tier shim that sets `XDG_RUNTIME_DIR` to the tier runtime also sets `HC_TERMINAL_SOCKET` to `<tier runtime>/herdr-core/<session>.sock`, or any hc call that needs its caller fails inside it. The kept `claude` shims in `tests/e2e/door-reads.e2e.ts` and `tests/e2e/consultant-launch.e2e.ts` set only `XDG_RUNTIME_DIR`.
Report: https://github.com/Tamdoma/akrogon/issues/210 (found, covers the same needs_target failure; not edited)
