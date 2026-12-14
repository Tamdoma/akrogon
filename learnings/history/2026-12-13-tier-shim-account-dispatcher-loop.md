# A harness shim on a tier's PATH loops with omarchy's agent-account dispatcher

Date: 2026-12-13. Case: leaf lean-fixes/exchange-fixes, implement A, criterion 5 live run, run-check `exchange-live` on head df707001.

The throwaway driver put a `claude` shim (exporting the tier's `AKROGON_HOME` and `XDG_RUNTIME_DIR`) first on the tier core's PATH and exec'd the path `Bun.which('claude')` returned, `~/.local/state/omarchy/agent-accounts/bin/claude`. That dispatcher runs `omarchy-agent-account-exec claude`, which execs the first `claude` on PATH whose path does not contain `/omarchy/agent-accounts/bin/`: the shim again. The two exec'd each other forever. The door terminal's foreground stayed `/bin/bash /usr/bin/omarchy-agent-account-exec claude ...`, its screen stayed empty, no transcript was written, and the driver failed on the transcript lookup after 2 minutes.

Evidence: `issues/open/lean-fixes/exchange-fixes/implementation/check-exchange-live-1797178153914-944369.log` (ZodError, transcript null); free door probes `check-exchange-live-door-probe-1797178231797-1146590.log` (`door-probe-get.json` foreground in the dispatcher, empty screens) and, after moving the shim folder under a path containing `/omarchy/agent-accounts/bin/`, `check-exchange-live-door-probe-1797178281082-1180714.log` (the claude trust dialog shown, foreground `/usr/lib/claude-code/claude`).

Learning: on a machine with omarchy agent accounts, a tier shim named after a dispatched harness (claude, codex, grok) must sit in a folder the dispatcher skips (a path containing `/omarchy/agent-accounts/bin/`) or exec the real CLI. The kept e2e drivers `tests/e2e/door-reads.e2e.ts` and `tests/e2e/consultant-launch.e2e.ts` write such a `claude` shim into a plain tier bin folder.
Report: https://github.com/Tamdoma/akrogon/issues/213
