# Design: stop-own-folder

## Binding decisions, verbatim

### Which folder does the cleanup ask to stop a core? (issues/chart/leftover-core/forks/own-folder.md)

A's pick (Full autopilot), 2026-12-15: each running core of the session is asked to stop in the folder recorded in its own process environment, once per distinct folder, inside the one existing deadline. The caller no longer says where to look. The same change serves the dead-worker sweep and the ordinary core stop.

Reason: the place a core listens is a fact the process already states, so no folder is guessed (signposts 2a). The probe stopped the stray core this way both times.

Rejected:
- Ask the outer folder as well as the inner one: a second guess, and the first can use up the deadline.
- Kill what remains by pid: hides a core that does not stop and skips hc's own shutdown (signposts 2b).
- Remove the socket link or stop calls on the outer folder: akrogon finds test sessions through that link.
- Change hc: another program.

Correction, A, 2026-12-15 (leaf review 1, F2; proof D): the stops go out at the same time, so a core that does not answer cannot use up the deadline of another.

### Signposts that bind this leaf (issues/chart/leftover-core/forks/signposts.md), A's picks under Full autopilot, 2026-12-15

- 2a: only processes of the dead worker's own session, wherever that core listens; a core that cannot be stopped still fails loudly and keeps its folder. Rejected 2b, kill by pid whatever remains: it trades a loud failure for a hidden one.
- 4a: free recorded runs, red before and green after; a kept test only under the keep rule. Rejected 4b, recreate the interrupted run: a race proves nothing more than the built state.
- Standing: a test fault is fixed in test code, and undocumented tool behaviour is used only as observed by a probe.

Excluded: signposts 1 (chart order) and 3 (the `fix_rounds` setting, owned by the fix-rounds-key chart).

### Standing design

/home/ivan/.claude/skills/chart-issues/assets/standing-design.md. For this leaf: criteria 1 and 2 fix a proven bug, so each shows a recorded run red on the base and green after, against a real hc core. Criterion 3 is a recorded run in the same form. One lasting case earns its place: a variant of the reachable dead-worker case in tests/hc-fixture-retry.test.ts with the core on the outer folder. Keep reason: a later change that names the inner folder again passes every present case, because they all build the core there, and then blocks every later run on the machine. The runs for criteria 2 and 3 are recorded and not kept, since they reach the same shared stop. Criterion 4: the kept unreachable-core cases hold the failure, the kept folder and the retry, but none reads the stop's folder or answer, so a recorded moved-socket run also shows the error with the session and the folder paired with `stopped:false`.

## Leaf architecture

Owned surface: tests/hc-fixture.ts (`Daemon`, `daemons`, `stopDaemon` and its two callers `sweepAbandoned` and `HcCore.stop`) and the one case in tests/hc-fixture-retry.test.ts.

- `daemons` already reads each core's process environment to match `HC_SESSION` and `HC_RUNTIME=1`. It also returns the `XDG_RUNTIME_DIR` found there. hc writes that variable into every core's environment, also when the starter had none (own-folder.md, proof C). A core read without it is an error naming the session and pid: never dropped from the list, and never replaced by a default, because the default is the user's real runtime folder.
- `stopDaemon` sends `hc server stop` to every distinct recorded folder at the same time, with the same session and the same clean environment as today, then waits for every core it found to exit. One deadline covers all of it. It takes no folder from its callers.
- The failure error keeps its wording `hc daemon still running` (kept cases match it) and reports each stop's folder with its result.

What relies on the changed state:
- `stopLedgerSlices` and the folder removal in `sweepAbandoned` and `HcCore.discard` keep using the fixture's own paths. A folder read from a process is used only as the place to send the stop; it never decides what is deleted, because other sessions' sockets can be linked in the same folder (`HcCore.link`).
- `sweepAbandoned` still skips a name whose owner pid is alive, so a running worker's cores are never touched.
- A stopped or suspended hc client is still killed at the deadline, and a core that outlives its stop stays queued in `started`.

Building the states for a run: criterion 1, start a core with the outer folder as `XDG_RUNTIME_DIR` under a dead worker's session name in a private sweep root, as `abandonedDaemon` does for the inner one. Criterion 2, start a fixture core, end its process with SIGKILL, then run one `hc ls` with the fixture's outer folder as `XDG_RUNTIME_DIR` and the same session and state folder: hc 0.1.23 starts a new core there (own-folder.md, proof B). Criterion 3, start one core on the inner and one on the outer folder under the same session with different `XDG_STATE_HOME` folders (with one shared state folder hc refuses the second), and suspend one with SIGSTOP (proof D).

Exclusions: product code under src/, the socket link in the outer folder, hc itself, the live tiers under tests/e2e (own sessions and cleanup).
