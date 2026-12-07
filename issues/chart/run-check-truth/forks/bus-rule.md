# Bus rule: how seats avoid a signed-out paid launch under the cut bus (#174)

## Question

run-check hides the desktop session bus from every command so test browsers cannot leave the run's process group. Programs that keep their login in the system keyring (agy, gh) then start signed out, and a paid agy session was spent that way on 2026-11-07. The cut stays (locked). This round settles where the warning lives and what it tells the seat to do.

### 1 · How should a seat avoid paying for a harness launch that will open signed out?

The session bus is the desktop message line programs use to reach the keyring. run-check sets it to a dead address (src/run-check.ts:100), the config refuses to let a repo pass it (src/config.ts:117), and the text that explained this was deleted with the old guide (942e2020). A free read shows the effect: `agy models` under run-check says "Please sign in"; with the seat's own bus inside the command it lists models (B, 2026-12-06).

Research: better-than-training · ebe23a7d and learnings/history/2026-10-13-chrome-escapes-cgroup.md (why the cut), B's probes P5 and P5b (2026-12-06, agy 1.5.22), skills/lifecycle-rules.md `## Grant reuse and paid sessions` (the rule that sends paid launches through run-check) · the warning must sit where the launch decision is made, and a free sign-in read can gate the spend · it made the read a gate in 1a.

- **1a (recommended)** text in skills/lifecycle-rules.md, which every repo's seats read: the cut and why; a core that must outlive the command starts from the seat's shell, outside run-check; before a paid launch of a keyring-login harness, run its free sign-in read in the exact form the launch will use and pay only when it passes; when the cut is the cause, give that one launch the seat's bus inside its command and re-run the read; if it still fails, stop before paying. The reference text in docs comes back with the held code leaf. No code.
- **1b** let a repo pass the bus through config. Cost: every check of that repo gets it and test browsers escape again.
- **1c** a per-run `--session-bus` flag. Cost: new command surface, and the seat still has to know to use it.
- **1d** run-check detects the signed-out state. Cost: it cannot see inside the harness; argv matching misses wrappers.

How to choose: 1a is the only option that both keeps the cut and stops the spend.

Pitfalls avoided: a paid launch on a bad address (removed by re-running the free read in the launch's exact form before paying); a core that hands the dead bus to every terminal (removed by starting persistent cores outside run-check); the bus leaking into browser checks (removed by the rule never adding it to a browser or Playwright check); the declared-env rule contradicting the inline form (removed by naming both inline forms as its exceptions).

Reply `1a`, or a free-text answer.

Challenge check
D first asked to stop on a failed read instead of prescribing the bus override; the final shape keeps the override for that one launch and stops when the re-run read fails, and D raised no further objection. C and D found the first wording forbade the normal bus on a core start; corrected. B and D note the shell fallback covers only an unset address; a stale one stops the seat without spending.

### Carries

- Locks: signposts 2a (#174 reopens), 3a, 5a, 7a; consolidation row #174 ("the bus cut stays", A,B,D); `### Carried into chart forks` run-check-truth line (D F5).

## Findings

- Map and exchanges as in forks/stdin.md `## Findings`; merged `## F2`; final shape items 4-7.
- Charting proofs: see `## Charting proofs`.

## Taken

A's pick under semi-autopilot, 2026-12-06: 1a. Not operator words.

Decided by: signpost 3a (no incident since the lesson; text is the step that reaches the decision point) and the evidence (P5, P5b); 5a for the agy credential route (upstream).

Binding shape: slots/final-shape.md items 4, 5, 6 and 7 verbatim.

Rejected: 1b (uncuts every check, against the lock), 1c (new surface, same discovery gap), 1d (cannot see a child's keyring failure), a file-backed agy login (none documented, 5a), close (2a).

Standing dissent: none after the re-check.

## Charting proofs

- P5, free, consultant B (door t57w), 2026-12-06: `akrogon run-check -- timeout 25 agy models`, identity: operator's logged-in agy account on this host (keyring), agy 1.5.22, akrogon release 96d7175c. Result: exit 1, "Error: Please sign in to view available models". Cleanup: none needed (read-only). Limits: proves the read fails under the cut; not that a paid launch would fail the same way.
- P5b, free, same: `akrogon run-check -- env DBUS_SESSION_BUS_ADDRESS=unix:path=/run/user/1000/bus timeout 25 agy models`. Result: exit 0, model list. Cleanup: none. Limits: proves the in-command bus reaches the keyring on the held path; does not prove an hc terminal takes its bus from the `hc run` client rather than the core (the rule's re-run read covers that case).
- P-form, free, door A (t57w, claude tool shell), 2026-12-06: `akrogon run-check --name bus-form-proof --holder issues/chart/run-check-truth/direct -- env DBUS_SESSION_BUS_ADDRESS="${DBUS_SESSION_BUS_ADDRESS:-unix:path=${XDG_RUNTIME_DIR:-/run/user/$(id -u)}/bus}" timeout 25 agy models`, identity: operator's logged-in agy account (keyring), agy 1.5.22, akrogon 96d7175c. Result: exit 0, model list (issues/chart/run-check-truth/direct/check-bus-form-proof-1796587841555-3306645.log). Cleanup: none. Limits: the fallback branch (variable unset) and a paid launch are not observed.
- Re-run on release ffd8d1c0 by door A (t57w, claude tool shell), 2026-12-06, after the leaf review (B L4, L5; C 2, 3; D F2): p5-cut-read exit 1 "Please sign in"; p5b-form-set (prescribed form, variable set) exit 0; p5c-form-unset (caller variable unset) exit 0; p5d-form-unset-both (DBUS_SESSION_BUS_ADDRESS and XDG_RUNTIME_DIR unset) exit 0; gh-cut-read (`gh auth status` under the cut) exit 1 "Failed to log in ... token ... invalid" while the seat shell reads "Logged in ... (keyring)". Logs: direct/check-p5*-*.log, direct/check-gh-cut-read-*.log. Commands with absolute holder in the leaf's readiness.yaml. These replace P5, P5b and P-form as the leaf's proof records (those ran on 96d7175c or f4738910).
