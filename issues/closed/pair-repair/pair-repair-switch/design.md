# Design: pair-repair-switch

## Binding decisions, verbatim

### issues/chart/pair-repair/forks/signposts.md

## Taken

Operator, 2026-12-07 (verbatim):

> P2 1a 2c 3d 4b 5a,

Account: design P2, B repairs every Fix except a locked brief or design change, a new or widened live action and a recorded model choice (about 70% of A trips removed by B's keyword count, low confidence). 1a: fewer escaped bugs ranks first, time second. 2c: before the rule changes, a paid replay of about 20 past pairs A repaired, B repairing alone from the same reviewed head, scored by the tests A's shipped repair carried (a proof B did not write), under the standing grant of 2026-11-23. 3d: the replay decides the reader: no added reader if B's replay repairs pass as often as A's first repairs passed re-check, else a fresh reader per B pair repair. 4b: skills plus the command code that counts and routes the trip; the recorded-model-choice exception stays with A. 5a: akrogon first as the trial, every repo once it passes; in-flight leaves keep their written lists. Foreclosed: P1, P3 (merged review and repair, round cap), P4 (B writes tests first), P5 (A makes every fix); 2a, 2b alone; 4a, 4c; 5b. The 2026-10-02 seat-role-swap lock is relaxed for this chart by the choice of P2.

Correction, operator 2026-12-07 after handoff: 5a is replaced by "We'll run it everywhere immediately" with the log kept for a two-week reading (verbatim and account in forks/trial.md).

### issues/chart/pair-repair/forks/replay.md

## Taken

Operator, 2026-12-07 (verbatim), before the switch to semi-autopilot, so these answers are the operator's:

> 1a 2a, do this on autopilot

Account. Q1 1a: 20 cases; both repos; every handed item since 2026-11-23 read and classified, direct review-to-fix hand-offs included; frame and seeded draw frozen before any result, proportional within A-first-repair outcome strata, reviewing model recorded per case; B starts at the recorded reviewed head in an isolated clone with the files as of the hand-off; configured B harness, one attempt, 30-minute cap; each scorer (A's shipped tests for that Fix) qualified before any paid run, red on the reviewed head for the named reason and green on A's shipped repair, unscorable cases swapped from reserves before B runs, never adapted after; the run vehicle proven on one case first. Q2 2a: both A's pinned first-repair head and B's replay head are scored by the same tests on the same cases; B takes pairs when B passes at least as many as A; the reader is dropped only when B also fails at most 2 of 20, otherwise B takes pairs with a fresh reader; a serious defect B misses that A caught holds the result for the operator whatever the score. D's literal re-check comparison is reported beside it. C's blind audit of passing diffs is a recorded reading for the operator, not a bar. Foreclosed: 1b (10 cases), 2b (parity alone).

### issues/chart/pair-repair/forks/rule-text.md

## Taken

A's pick under semi-autopilot, 2026-12-07 (signposts P2, 1a, 4b decided it; shape `slots/final-shape-1.md` with corrections `slots/final-shape-2.md`, checks `slots/final-shape-1-B.md`, `-C.md`, `-D.md`, `slots/final-shape-2-B.md`, `-C.md`, `-D.md`):

- B repairs every Fix except a locked brief or design change, a new or widened live action and a recorded model choice, when `akrogon config` prints `pair_repair: true` (boolean, `z.boolean().default(false)`, C). One switch sentence in check-issue says so; while the key is false, each old sentence holds: in `## check.repair` the "B routes before any edit" sentence, the correction condition "when the product code ... stays unchanged by B in this leaf", the live-proof clause, the acceptance clause "accepted only by a proof B did not write or change in this leaf" (scoped to key false, D), the merge-exit lines sending a leaf-caused cause to A, and "besides that reproduction test, B changes or adds a test in repair only under the correction rule above"; the review-time echo in `## check.review`. Docs: `docs/guide/09-lifecycle.md:162`, `docs/guide/10-merging.md:85` (B, D), `docs/reference/state-and-phases.md`. implement-issue unchanged (C). The removal leaf deletes the old sentences and the key.
- Acceptance of a B code repair with the key true: a kept proof that already covers it, adding nothing (D); otherwise B's reproduction from the Fix's realistic source, red on the head before the repair and green after (B), in standing-design's proof order: a recorded red/green run, a step in a kept small test, a new test file last (C); then the leaf receipt and land. Test-Change and frozen-citation gates unchanged.
- B may correct an existing test on code B changed in this leaf under the existing cited-source, old-red and deliberate-break evidence, never deleting a case, skipping a test or widening an assertion beyond the source (B, C).
- Mixed lists: B repairs the pair part; the remaining exceptions go to A in one list; an item inseparable from a recorded choice or grant goes to A whole (B, C, D).
- Unchanged: a correction with no source stays under `Handed to A` (A, C, D); no size escape (B, D); direct leaves keep going through check.fix.
- Rejected: a size escape (C); the sourceless correction as B's code repair (B).
- Standing dissent: B holds that a sourceless correction under `Handed to A` is a fourth route to A that P2's three exceptions exclude; A keeps today's route because it is not a pair and the operator's question was pairs.

### issues/chart/pair-repair/forks/trial.md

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

### issues/chart/pair-repair/forks/reader.md

## Taken

Not needed, 2026-12-07: the replay (forks/replay.md `## Charting proofs`) read under the operator's Q2 2a gives no reader (B 19 of 20 >= A 19 of 20, B fails 1 of 20 <= 2). No reader is built; the old acceptance clause holds only while `pair_repair` is false. Recorded by A under semi-autopilot; nothing to pick.

### Standing design

Installed path: `/home/ivan/.akrogon/current/skills/chart-issues/assets/standing-design.md`.

Interpretation for this leaf: mechanical behaviour at the CLI boundary. Each criterion takes the first proof form that holds; an outcome a kept test already catches adds nothing, and a step joins a kept small test only for an uncovered outcome (D). A new test file comes last, only with the run the proof-order line asks for. Each new behaviour shows one deliberate break turning its step red. Refusals are criteria with one right answer (criterion 3), written here at charting. The scoreboard criterion reads a known log fixture built inside the test, never a hand-copied list of the real log. No live or paid run.

### Exclusions

- The reader fork's options are not built (forks/reader.md: not needed).
- No `pair_repair` key, no akrogon-first trial and no removal leaf (operator correction 2026-12-07 in forks/trial.md). Where the rule-text and trial decisions above say "key true", "key false" or "the removal leaf", read the correction: the rule holds unconditionally.

## Leaf architecture

Owned surfaces: `src/usage.ts` (phase flags), `src/akrogon.ts` (the `phase` dispatch forwarding each parsed flag into `phaseCommand`) (B,C,D), `src/phase.ts` (the transition checks beside the `--reason` rules), `src/log.ts` (`logSchema`, `logMove`), `src/scoreboard.ts`, `tests/phase.test.ts`, `tests/scoreboard.test.ts`, `tests/cli-help.test.ts` when the usage line changes, `tests/command-reference.test.ts` (it holds the `phase` argument contract string compared with `docs/reference/commands.md`; it changes under a `Test-Change:` trailer citing criterion 6) (B,C), `docs/reference/state-and-phases.md`, `docs/reference/commands.md`.

Literal interfaces:
- Flag: `akrogon phase <slug> <to> --slot B --pairs <n>`. `n` is a non-negative integer.
- Log: optional `pairs: z.number().int().nonnegative().optional()` in `logSchema`. `logMove` writes it only when the flag was given.
- Scoreboard: two added lines after the repair-rounds block. Wording is the plan's. Content is per criterion 5.

State and preconditions:
- `logSchema` is a non-strict object, so `readLog` strips unknown keys. `pairs` must be in the schema or the scoreboard never sees it. Every other reader of `issues/log.jsonl` keeps parsing old rows, because the field is optional.
- `phase` parses flags with strict `parseArgs` from `src/usage.ts`, so an undeclared `--pairs` is refused today as unknown. The new refusals sit beside the `--reason` checks in the transition, after the legal-move check, so an illegal move still reports first.
- Direct leaf: the transition already checks `state.direct === true` for its direct-leaf block; the `--pairs` refusal reads the same field (C).
- `--check` preflight and the unedited-red return are B moves out of check.repair and take the same `--pairs` rule; slotless operator recovery moves take no `--pairs` (C).
- `fix_rounds` rises only on moves into check.fix (`src/phase.ts`), unchanged.
- `leafRounds` in `src/scoreboard.ts` counts review and merge returns per merged leaf, windowed by the `to: merged` row and reaching back to the slug's previous `merged` row. Both new lines use that same unit (B,C,D). An A trip is a row into `check.fix`; a `failed -> check.fix` row counts unless that leaf's row into `failed` came from `check.fix` (`failed` resumes into any phase, `src/routing.ts`; both repos' logs hold 34 `check.repair -> failed -> check.fix`, 4 `check.review -> failed -> check.fix` and 88 `check.fix -> failed -> check.fix`) (B,C,D). Open for the plan: whether the new counts extend `leafRounds`'s pending-per-slug loop or a sibling function. No duplicated loop logic.

Exclusions: skill and guide text is owned by `pair-repair-rule`, which is blocked-by this leaf.
- Release moment: a B turn already running the old skill text when the release carrying both leaves links calls `merge`/`check.fix` without `--pairs` and is refused with the flag named; it reruns with the flag. No grace path is added. Known undercount: pairs B repaired in a visit that ends `check.repair -> failed` carry no `--pairs` (failed takes only `--reason`, and the resume move is not B's), so the scoreboard misses them; the trial seed tells the reader to read `review-B.md` for any trial leaf with a `check.repair -> failed` row (B).
