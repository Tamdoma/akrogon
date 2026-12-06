# Fake systemctl inside real systemd services (2026-12-06)

## Case

While planning `land-leg-deadline`, a real-systemd end-to-end test (a true `akrogon land` pass on real user units) failed with `verify_error` in under 2 seconds. The pass service's stderr showed the check legs never ran: the setup leg's completion cleanup called `systemctl --user stop` for the leg's guard unit, and that `systemctl` was the fixture's *fake* — a Bun script, first on the inherited PATH — which crashed instantly with `ZodError: expected string, received undefined` because `FAKE_SYSTEMCTL_DB`/`FAKE_SYSTEMCTL_LOG` were undefined. Evidence: pass record stderr in the criteria-red-land log of 2026-12-06, line chain `stopRunUnits` at src/scope.ts.

## Mechanism

systemd-run services inherit only the explicitly forwarded environment. Every FAKE_* variable a fixture uses to point the fake systemctl at its database is scrubbed out of the real pass and land services, while the PATH entries that resolve `systemctl`/`systemd-run` to the fakes do survive. So inside a real service the fake is on PATH but cannot function: it crashes the caller's cleanup, and a `stop` that never happens leaves scopes behind. The same applies in mirror image to any test seam that depends on environment variables reaching through a systemd boundary.

## Abstract learning

A test seam whose configuration travels in process environment variables cannot operate inside a systemd service launched from that process: systemd strips arbitrary variables while PATH survives, so fakes resolve but misbehave. Tests needing real user units must remove the fake binaries from the inherited PATH entirely (the `realSystemd` helper in tests/helpers.ts), and any future seam that must act inside a real service needs its configuration in the filesystem or in explicit `--setenv` forwarding, never in ambient env vars.
