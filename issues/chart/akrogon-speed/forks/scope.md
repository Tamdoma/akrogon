# Scope: which speed changes this chart takes

## Question

1. Which of the mapped candidates (slots/map-merged.md K1-K14) become leaves, and which go Off route?
   - 1a (recommended) Four leaves: K2 review hands Fixes straight to A, K3 `(unnamed)` rerun crash, K5 one seat reading rule, K6 akrogon suite sleeps. Each is small, none lowers a check, and each is measured before handoff. Everything else goes Off route with its reason.
   - 1b Add K7 (receipts ignore `issues/`) and K4 (wider rerun) as leaves too.
   - 1c Add K11 (B writes tests while A implements) as a fifth, larger leaf with a paid trial.

### Carries

- Session signposts (forks/signposts.md `## Taken`): quality first, ties to the simpler path; max 4 leaves at once; implement inline.
- Operator 2026-12-06: "Small to medium changes that will move the needle a lot. We need to test it before it goes."
- merge-speed (door t57w, open, No autopilot) holds "Q2 land hold: light runs pass beside a land behind a static heavy fence — asked 2026-12-05" as an open operator question.

## Findings

- Research: better-than-training · records in akrogon and framework issues/*.jsonl, read 2026-12-06 by A, B, C, D (slots/map-*.md) · the framework's slot-held minutes are multiplied about 3.8x by the 4-slot queue in handoff waves (B); the largest single waste is short checks waiting behind another leaf's land run, 22.5 min per merged leaf (B), 33 h in 11 days (C) · it changed the recommendation: that lever (K1) belongs to an open operator question in another door, so it is not taken here.
- Rebuttals: B and C both want K1 decided where merge-speed asks it, not built here (map-rebuttal-B.md 4, map-rebuttal-C.md); B withdraws K10 as an operator decision reversal (repo-caps); C reports current framework final red 22.7% since 2026-11-25 (post rerun); C finds a killed first leg rescued green by rerun (b940066b, rerun.exit 143), a quality defect, not speed.
- Gains as measured: K2 4.9 h zero-commit bounces plus part of 27.6 h partial-commit bounces across 4 repos in about 2 weeks, and 289 fewer B turns (C); D bounds K2 at 50 candidate turns in the stricter form. K3 4 bounced merges in Dec 1-6 (C), confirmed by A (verify-runs.jsonl since 2026-12-01: 11 failures named "<describe> > (unnamed)"; rerun-named-failures.ts throws on them). K5 4-21% of slot A wall (B), 7-9% of seat wall (C), across every repo. K6 akrogon `checks.test` 133 s on this host (A, 2026-12-06), 223 runs in 16 days (C); the slowest tests wait out fixed 10-45 s deadlines (A, verify-runs durations: 45.4, 24.9, 20.8, 16.1, 15.2 s).

## Taken

A's pick 1a (Semi-autopilot, 2026-12-06): four leaves, K2, K3, K5, K6.

Reason: each removes waiting or repeated work without weakening a check (signpost 1a, quality first), each is small, each has a measurement the door can run before handoff (the operator's "test it before it goes"), and K2 and K5 also cut model turns (cost). Decided by signpost 1 (quality first) and the standing values simplicity and speed and price.

Rejected: 1b: K7 saves about 36 line minutes in 11 days on the framework (3 of 8 restacks once `issues/config.yaml` is excluded) and 4 min on akrogon, under 1% of line time, against D's evidence that an issues-only base can change the checks; K4 masks flakes in leaf checks that the seat should judge (C's own pitfall) and akrogon's merge is 1% of its time. 1c: K11 is a new lifecycle shape with a 10-session paid trial, larger than "small to medium", and the inline regime it would build on has 7 akrogon leaves of baseline (B, D pitfall P1).

Standing dissent: C wants K7 and K11 in this chart (map-rebuttal-C.md).
