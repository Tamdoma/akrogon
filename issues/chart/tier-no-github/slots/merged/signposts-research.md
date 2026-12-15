# Merged: signposts-research (tier-no-github, shared with finish-timings, docs-refresh)

Returns: n6, s8, u9 (key slots/keys/signposts-research.b64). Base origin/main 6a0adadb, 2026-12-15. docs-refresh was added after the brief went out, so no return covers it.

## tier-no-github

- Route of #210 proven from the transcript: seed-issue's akrogon-owned-path rule, real `~/.akrogon/config.yaml` because the tier's door had no AKROGON_HOME; 32634652 has since set it. The login is still live. [n6 s8 u9]
- The same leak was fixed in one test file (421e91f0, bwrap plus private home) and lost when that file was deleted (d01e7e20); the shared tier code never had it. [n6 s8 u9]
- tests/e2e/watch-tier.ts builds a second core environment with the same exposure. [n6 s8 u9]
- `GH_CONFIG_DIR` at an empty folder refuses gh commands but the keyring token stays reachable, through GH_HOST [n6] and through gh's git credential helper [u9]. A (own probe, same day): helper returns a working token under it, HTTP 200.
- An invalid non-empty `GH_TOKEN` refuses both gh and the git helper; documented precedence. [u9; n6 for gh] A's probe: gh 401, helper 401.
- A logging, refusing gh on PATH reports attempts and survives verify, land and run-check, which drop GH_* [n6]; watch-consults-body.ts:231 replaces PATH [n6 s8].
- Cutting the bus breaks agy's login and systemd scopes. [s8 u9]
- Checking GitHub in cleanup reports the write after it happened. [u9]
- Other channels exist: ssh, Discord env file, connectors and Chrome on the door. No write through them observed. [n6 u9]

## finish-timings

- wakeRows uses the same prompt schema, is already warm before `finish`, 0.1 ms or less against 46-99 ms. [n6 s8 u9]
- The readers differ on a valid last line with no newline and on a read error; appendTiming writes row and newline together. [n6 s8 u9]
- The lookup guards a stop between the row append and the mark removal; a kept test asserts one row. [n6 s8 u9] Every reader tolerates a repeated row, so it could be deleted. [u9]
- Last per-leaf readTimings site. [n6 u9]
- readLog is read twice beside it. [n6 s8]

## Questions raised

Trust boundary (gh only or every login; refuse by default or hold against evasion) [n6 s8 u9]; keep recorded guarantees or drop them [s8 u9]; kept guard or recorded run [n6 s8]; what proof closes a paid-run failure [u9]; order [n6 s8].
