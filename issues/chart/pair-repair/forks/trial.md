# Counting and akrogon-first trial

## Question

Q1. Does the command mark a B pair repair in the log (4b)?
Q2. How is "akrogon first" enforced when skills are one global release (5a)?
Q3. What does the akrogon trial pass on, and who owns the dated check?

### Carries

Signposts Taken 2026-12-07. Merged map M8-M10; rebuttals.

## Findings

- Q1: no change, join recorded pairs to rows (A, D); a log marker plus scoreboard counts, since nothing in the log tells a B pair repair from other B repairs (`src/scoreboard.ts:33-54`) and the trial would be read by hand (B, C).
- Q2: a temporary per-repo key, default off, `implement: inline` pattern, removed by a dated leaf (B, C); a dated akrogon-only sentence (D). A's "replay is the trial" withdrawn after B, C, D: it contradicts 5a.
- Q3: at least 5 B pair repairs each with 7 days of follow-up, checkpoint at day 14, sparse means pending (C, D); escapes traced to the repaired behavior and SHA, not a bare bounce or a later path touch (D). Akrogon pace about 2-3 pairs a week (C) or about 7 (B, by item).

## Taken

A's pick under semi-autopilot, 2026-12-07 (signposts 4b and 5a decided it; same shape and checks as forks/rule-text.md):

- Q1 marker: B's `check.repair -> merge` and `check.repair -> check.fix` moves on a non-direct leaf with the key true take `--pairs <n>` (explicit 0 allowed) and are refused without it; `--pairs` is refused on any other move and above 0 with the key false; `check.repair -> failed` takes only `--reason` as today (B, C). `pairs` is an optional log field, so old rows parse (C). The scoreboard sums `pairs` over every row of a leaf (B) and adds A trips per merged leaf counted from hand-offs into check.fix, collapsing a `check.fix -> failed -> check.fix` resumption into one trip (C, D). `fix_rounds` unchanged.
- Q2 akrogon first: the temporary repo key `pair_repair` in `issues/config.yaml`, default false, printed by `akrogon config`, true in akrogon only (B, C). Check-issue already reads `akrogon config` once (line 16), as for `implement: inline`.
- Q3 trial: pass when at least 5 B pair-repaired akrogon leaves are each 7 days past merge with zero escapes traced to a repaired behavior and its SHA (a repeat finding, a leaf-caused land red, or a post-merge fix of that behavior; conflicts, base reds and bare path touches excluded) and zero leaf-caused land reds among them; baseline 0 of 45 akrogon leaves since 2026-11-23, all six returns conflicts (C, D), an all-leaf baseline, not a pair rate; reviewing model recorded per leaf (B). Checkpoint 14 days after the switch, re-dated +14 days while short (pending, never a pass). A pass turns the key on in every repo; the removal leaf is dated from a second checkpoint on framework's first 30 B pair-repaired leaves read the same way, because zero events in 5 cases still allows a failure rate near 45% (B). Owner: the door files one seed issue at handoff with the dates, the scoreboard command and this bar; the operator decides each promotion.
- In-flight: lists written before the switch are finished as written; B never withdraws one (A, B, D).
- Rejected: no marker, joining review prose to rows (A, D: prose is a fragile input and the trial would be read by hand); a dated prose instruction (D: nothing enforces it and other repos read a sentence that does not apply); "the replay is the trial" (A, withdrawn: contradicts 5a).
- Standing dissent: D prefers no command change beyond what a demonstrated gap needs.

Correction, operator 2026-12-07 after handoff (verbatim):

> We'll run it everywhere immediately.

> But we'll still run it everywhere immediately, but we'll still keep the log so we know what happens after two weeks.

Account: Q2 and the trial part of Q3 are replaced. No `pair_repair` key, no akrogon-first trial, no promotion step and no removal leaf. The rule applies in every repo at the release that carries it, and the old pair sentences are deleted, not scoped. Q1 stands: the `--pairs` marker and the two scoreboard lines are kept as the log, now required on B's `check.repair -> merge` and `check.repair -> check.fix` moves of every non-direct leaf. Tamdoma/akrogon#198 becomes the two-week reading across every repo, read with the same bar and reported to the operator, with no automatic consequence. The rule leaf now consumes the switch leaf's `--pairs` flag, so it is `blocked-by` the switch leaf.
