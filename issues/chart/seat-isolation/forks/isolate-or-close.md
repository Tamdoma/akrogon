# Isolate leaf seats, or close #208

## Question

Q1 · Does #208 get a leaf that restricts what a seat can read, or is it closed with its finding?

Research: primary code and probe · origin/main 94fd58a9 src/seat.ts and src/scope.ts (no filesystem restriction, git grep for ProtectHome|ReadOnlyPaths|InaccessiblePaths|bwrap|sandbox finds nothing), skills/lifecycle-rules.md:7 (seats must read `<main checkout>/issues/timings.jsonl`), probe `systemd-run --user --scope --quiet -p ProtectHome=read-only -- true` → `Unknown assignment`, exit 1, 2026-12-14 · both recorded leaks were between benchmark trial arms in separate trial repos, Run 4 between concurrent arms; production seats must read outside their worktree and the scopes they run in cannot take path restrictions · it removed "sandbox the seat" as a cheap option and turned the question into close vs build.

- S1a: close #208 with the finding and the rule for future trials: arms that are compared stay unreadable to each other before any arm starts, concurrent arms included (separate user or container, or sequential runs with earlier arms hidden), and suspect pairs are scanned and voided. Reason: the cause is trial setup, which is not code in this repo; signposts 2a and 5a. Cost: the rule lives in the closed report only.
- S1b: S1a plus a lesson line. Reason: keeps the rule in the repo. Cost: lessons are read by seats, not trial designers; adds text no reader acts on.
- S1c: a per-leaf read boundary (bwrap, separate uid). Reason: enforces isolation. Cost: must still allow the leaf folder, timings.jsonl, LESSONS.md, grounding, the shared .git, harness logins, hc sockets and D-Bus; bwrap breaks delegated cgroup writes and run-check escapes it through a new user-manager scope; shared .git still exposes every branch. Machinery for a harm production has not shown.

### Carries

- Signposts (A's, issues/chart/tier-runtime/forks/signposts.md): 2a, 3a, 5a; operator: "Do not overcomplicate the system. Do not increase the amount of code if not needed".

## Findings

- Shared map, collect-wake/slots/merged/map.md `## seat-isolation`: trial-design fault, production cross-leaf reads exist and are required or legitimate, no recorded harm, scopes reject sandbox options, shared .git exposes branches [h0 x2 z8 l6]; S1a [h0 z8 l6]. Rebuttal map-rebuttal: no disagreement.
- Production scan (h0, 384 worktree seat sessions): 21 tool calls name another leaf's plan, design or brief, mostly an earlier or related leaf of the same work; none recorded as harm. z8 sample confirmed two real reads, one an explicit dependency in the brief, one a same-epic shared tier problem. Neither is contamination of an independent comparison.
- Rejected S1b ground: h0 (map `## Not carried`).
- No standing consultant dissent.

## Charting proofs

- 2026-12-14T22:17Z, A, local user systemd: `systemd-run --user --scope --quiet -p ProtectHome=read-only -- true` → `Unknown assignment: ProtectHome=read-only`, exit 1. Cleanup: none needed. Limits: proves scopes reject this property; says nothing about service units or bwrap.
- 2026-12-14T22:17Z, A: `git grep -nE "ProtectHome|ReadOnlyPaths|InaccessiblePaths|bwrap|sandbox" origin/main -- src/seat.ts src/scope.ts` at 94fd58a9 → no match, exit 1. Limits: a text search, read with the seat.ts launch code the map cites (src/seat.ts startSeat).

## Taken

A's pick (Full autopilot), 2026-12-14: S1a. Decided by signpost 2a (harm outside production, zero-code route exists) and 5a (the cause lives in trial setup). Rejected S1b: a lesson no trial designer reads. Rejected S1c: a read wall that must punch holes for every required read, is escaped by run-check and still leaves git branches readable, for no production harm.
