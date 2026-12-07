# Design: keyring-launch-rule

## Binding decisions, verbatim

Source: issues/chart/run-check-truth/forks/bus-rule.md `## Taken`, issues/chart/run-check-truth/forks/leftover-line.md `## Taken` (item 6 only) and issues/chart/run-check-truth/forks/split.md `## Taken`, binding shape issues/chart/run-check-truth/slots/final-shape.md.

### Bus rule (A's pick under semi-autopilot, 2026-12-06: 1a; not operator words)

Decided by: signpost 3a (no incident since the lesson; text is the step that reaches the decision point) and the evidence (P5, P5b); 5a for the agy credential route (upstream).

Final shape item 4. One leaf, skills/lifecycle-rules.md only, `## Grant reuse and paid sessions` beside the run-check launch sentence:
- run-check cuts the session bus so test browsers stay in the run's cgroup; a login kept in the keyring (agy, gh) is unreachable inside a checked command.
- A core or other process that must outlive the command starts outside run-check, from the seat's own shell (which keeps the real bus); this matches the F3 sentence.
- Before a paid launch of a harness that keeps its login in the keyring, the seat runs that harness's free sign-in read (agy: `agy models`) in the exact form and place the launch will use, and pays only when the read passes. When the cut bus is the cause, that one launch carries the seat's own bus inside its command, `env DBUS_SESSION_BUS_ADDRESS="${DBUS_SESSION_BUS_ADDRESS:-unix:path=${XDG_RUNTIME_DIR:-/run/user/$(id -u)}/bus}" <launch>`, expanded by the seat's shell (it falls back only when the seat's variable is unset or empty; a seat whose own shell carries the cut address fails the re-run read and stops, which loses no paid session), and the read is re-run in that same form before paying; if it still fails, the seat stops before the launch under its operator-blocker stop.
- The inline bus assignment is never added to a browser or Playwright check, and a persistent core (such as `hc server start`) is never started under run-check (a core started from the seat's shell keeps its normal bus; a test that starts and ends its own throwaway core inside one run is not a persistent core).

Final shape item 5. `## Unattended commands`' declared-env line (skills/lifecycle-rules.md, "A command line names no env file path...") names the two inline forms the file prescribes as its exceptions: the paid-test budget form (`env AKROGON_SESSIONS=<n> AKROGON_SESSION_MINUTES=<m>`, `## Grant reuse and paid sessions`) and the bus form above. The worker copy (skills/implement-issue/brief-template.md, "there is no exception") is not edited: a keyring launch stays with the seat, and a worker that meets one returns it to A as a mismatch; the leaf design says so.

Final shape item 7. Done-criteria: the rule text is present and reachable where the paid-launch rule is (reviewer reads); tests/run-units.test.ts and tests/docs-links.test.ts stay green with no test edit (kept checks). Charting proofs recorded in readiness.yaml (re-run on release ffd8d1c0, 2026-12-06). No paid session (7a).

Rejected: unreserve the bus in pass_env (uncuts every check, against the lock), a `--session-bus` flag (new surface, same discovery gap), runtime detection (cannot see a child's keyring failure), a file-backed agy login (none documented, 5a), close (2a).

### Leftover line, item 6 only (A's pick under semi-autopilot, 2026-12-06: 1a; not operator words)

Final shape item 6. One sentence in `## Kept command output`: every process still in a held run's scope when the command exits is stopped, a `setsid` or `&` child included; a process started outside the scope (for example an hc core's own service) is not; start what must outlive the command outside run-check and keep only the read under it.

Excluded from this leaf: items 8-10 (the run-check stderr line) belong to the run-check-truth code leaf.

### Split (A's pick under semi-autopilot, 2026-12-06: 1a; not operator words)

Final shape item 12. Issue `run-check-bus-rule` (standalone, sources Tamdoma/akrogon#174): the F2 leaf. No hold, hands off now.

Excluded from this leaf: the stdin fork (forks/stdin.md) and the reference text for the bus in docs/reference/config.md and checks.md (final shape item 11), which the held run-check-truth code leaf owns. No interim stdin sentence goes into the skill.

### Standing design

/home/ivan/.akrogon/releases/ffd8d1c0cbd535bf5ba93d7c639e3d8f735884e1/skills/chart-issues/assets/standing-design.md (the release installed at handoff, B,C). Interpretation for this leaf: a text change in a skill file; criteria 1-3 are read by the reviewing seat, criterion 4 runs on the kept tests the destination's `checks` already run; no new test file, no test edit and no paid session (signpost 7a: a reviewer can read text). The charting proofs in readiness.yaml back the sentence's facts; the leaf runs no harness.

## Leaf architecture

- Owned surface: skills/lifecycle-rules.md. It is linked from five skill folders (chart-issues, check-issue, implement-issue, merge-issue, plan-issue), so the change reaches doors and seats at the next release link.
- Consumers that read the file (B,C,D): tests/docs-links.test.ts (the whole file contains `akrogon verify --known-red`; five skill folders link it), tests/run-units.test.ts test "skills name the run-check keeping rule, its log reader and its exemptions" (the whole file contains `akrogon run-check`, `akrogon log`, `akrogon verify`, `merged`, `fetch`, `push`), tests/docs-em-dash.test.ts (scans tracked skills files for its retired phrases, not for em dashes). The added text keeps those file-level contracts; no sentence-level wording is required.
- Exclusions: skills/implement-issue/brief-template.md and worker-protocol.md (worker copies; a keyring launch stays with the seat, a worker that meets one returns it to A as a mismatch); skills/AREA.md (owned by seat-suite-fence's plan-whole-run); docs/reference/*.md and src/ (run-fence, then run-check-truth); learnings/LESSONS.md (lines 38, 39 stay: text does not stop either mechanism).
- Open for the plan: the exact sentence placement inside each section, keeping the file's one-rule-per-paragraph style.
