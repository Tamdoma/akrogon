# Which folder does the cleanup ask to stop a core?

## Question

Where must `hc server stop` look so that every core of a dead or stopped test session is reached?

### Carries

signposts 2a and 4a; the kept cases in tests/hc-fixture-retry.test.ts: an unreachable core fails loudly, keeps its folder, and a later stop finishes it.

## Findings

Merged map slots/merged/map.md, M1 to M8; rebuttal: no disagreement.

## Charting proofs

Free probe, 2026-12-15, hc 0.1.23, throwaway session `aktzzz9x-1` (no such pid), scratch state folder, same environment as the fixture's `cleanEnv`. Budget: none needed, no paid call.

- A. Core started with the outer folder as XDG_RUNTIME_DIR. Its /proc environ holds `HC_SESSION`, `HC_RUNTIME=1` and `XDG_RUNTIME_DIR=/run/user/1000/aktzzz9x-1`. `hc server stop` on `<outer>/core` (what the sweep runs today): exit 0, `{"stopped":false}`, core still running. `hc server stop` on the XDG_RUNTIME_DIR from its own environ: `{"stopped":true}`, core gone.
- B. Core started on `<outer>/core`, socket linked into the outer folder as the fixture does, core killed with SIGKILL, then `hc ls` on the outer folder: exit 0, and a new core now runs with the outer folder as its runtime. Stop on `core`: `{"stopped":false}`, still running. Stop on its own recorded folder: `{"stopped":true}`, gone.
- C. Core running on the inner folder, then `hc server start` on the outer folder with the same session and state folder: exit 5, "the core listens at <inner socket>, but this shell looks at <outer>", one core live. Started with no XDG_RUNTIME_DIR at all: the core's environ still holds `XDG_RUNTIME_DIR=/run/user/1000`, filled in by hc.
- D. Two cores of one session with different state folders, one on the inner and one on the outer folder: both start and run at once. With the inner one suspended (SIGSTOP), `hc server stop` on its folder hung until killed after 4 s, while the stop on the outer folder answered `{"stopped":true}` and ended that core. Cleaned up, nothing left.
- Cleanup: no process of the session and no folder left.
- Limits: shows how such a core can come to exist and how it is stopped; does not show which caller did it on 2026-12-15; C holds for one shared state folder only, see D.

## Taken

A's pick (Full autopilot), 2026-12-15: each running core of the session is asked to stop in the folder recorded in its own process environment, once per distinct folder, inside the one existing deadline. The caller no longer says where to look. The same change serves the dead-worker sweep and the ordinary core stop.

Reason: the place a core listens is a fact the process already states, so no folder is guessed (signposts 2a). The probe stopped the stray core this way both times.

Rejected:
- Ask the outer folder as well as the inner one: a second guess, and the first can use up the deadline.
- Kill what remains by pid: hides a core that does not stop and skips hc's own shutdown (signposts 2b).
- Remove the socket link or stop calls on the outer folder: akrogon finds test sessions through that link.
- Change hc: another program.

Correction, A, 2026-12-15 (leaf review 1, F2; proof D): the stops go out at the same time, so a core that does not answer cannot use up the deadline of another.
