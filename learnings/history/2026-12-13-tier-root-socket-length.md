# A tier root under the seat's TMPDIR can push hc's socket path past its limit

Date: 2026-12-13. Case: leaf autopilot-lean/clean-start, implement A, run-check `clean-start-tier` run 0a13e4b3 on head 9e2ea150.

The plan's run command set `AKROGON_E2E_ROOT=$(mktemp -d "$TMPDIR/cs-XXXX")`, with the seat's `TMPDIR` at `/var/tmp/akr-1000/5d20/d816db4a`. `tests/e2e/tier.ts` puts the scratch runtime at `<root>/akre2e-rt-<kind>`, and hc builds the session socket under that runtime. The `fresh` kind fit. The `superseded` kind is 5 bytes longer, and every hc call through the scratch runtime failed with `the socket path for session "akr-e2e-clean-start" is too long here (112 bytes; this system allows 107)`. The door could not start its consultant, stopped before the signposts round, and the case ran 40 minutes to its bound on a paid door.

Evidence: `issues/open/autopilot-lean/clean-start/implementation/check-clean-start-tier-1797116105922-3530343.log`; `implementation/clean-start-tier/superseded-round-screen.txt`; free reproduction `XDG_RUNTIME_DIR=$TMPDIR/cs-NNcY/akre2e-rt-superseded HC_SESSION=akr-e2e-clean-start hc ls` refused at 112 bytes while `$TMPDIR/s/...` was accepted. Note: that accepted `hc ls` auto-started a core, stopped with `hc server stop`.

Learning: an e2e root under a seat's `TMPDIR` leaves little room under the 107-byte socket limit, and the longest kind name sets the bound. Check the longest `<root>/akre2e-rt-<kind>` socket path before a paid start, or pick the root by length, not by a fixed `mktemp` template.

Report: https://github.com/Tamdoma/akrogon/issues/211

Applied 2026-12-14 by tests/e2e/tier.ts:28: each tier session's runtime is `<real runtime>/<session name>` with its socket under it, so no hc socket path grows with `AKROGON_E2E_ROOT` and the length cannot reach the limit.
