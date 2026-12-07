# Brief: pair-repair-switch

## What

akrogon marks B's pair repairs in the log, so the first two weeks of B repairing code-plus-proof pairs in every repo can be read from `akrogon scoreboard`. Owned files:
- `src/usage.ts`, `src/akrogon.ts` (the `phase` dispatch that passes each flag into `phaseCommand`), `src/phase.ts`, `src/log.ts`, `src/scoreboard.ts`, and their tests;
- `tests/command-reference.test.ts`;
- `docs/reference/state-and-phases.md`, `docs/reference/commands.md`.

What changes:
- `akrogon phase` takes `--pairs <n>` on B's `check.repair -> merge` and `check.repair -> check.fix` moves (`--slot B`) of a non-direct leaf. It requires the flag there and refuses it elsewhere.
- A row written with the flag carries an optional `pairs` field.
- `akrogon scoreboard` prints B's pair repairs and A's trips per merged leaf.

## Why

Operator 2026-12-07: "We'll run it everywhere immediately ... but we'll still keep the log so we know what happens after two weeks."

Today nothing in the log tells a B pair repair from B's other repairs. `src/scoreboard.ts` `leafRounds` counts only review and merge returns, so the two-week reading (Tamdoma/akrogon#198) could only be done by hand from review prose.

The leaf `pair-repair-rule` is `blocked-by` this leaf because its skill text has B pass `--pairs`, which the command refuses as an unknown flag until this leaf lands.

## Done-criteria

Each criterion's decisions are the ones copied verbatim in design.md.

1. On a non-direct leaf in `check.repair`, B's `akrogon phase <slug> merge --slot B` and `check.fix --slot B` without `--pairs` are refused. The refusal names the flag. This includes `--check` and an unedited red return. Both moves are accepted with `--pairs 0` and with `--pairs 2`, and the written `issues/log.jsonl` row carries `"pairs": 0` or `"pairs": 2`.
2. `--pairs` is refused, with the reason named, in each of these cases:
   - on any other move, for example `check.review -> check.fix` or `check.repair -> failed`;
   - without `--slot B`;
   - on a direct leaf;
   - with a value that is not a non-negative integer.

   `check.repair -> failed` still takes only `--reason`. Slotless operator recovery moves and direct-leaf moves work as before.
3. Log rows written before this leaf, without `pairs`, still parse in every reader of `issues/log.jsonl`. `fix_rounds` counting is unchanged.
4. `akrogon scoreboard --since <date>` keeps its current lines and adds two lines. Both use the scoreboard's existing merged-leaf unit: a leaf whose `to: merged` row is in the window, with its rows back to that slug's previous `merged` row.
   - B pair repairs: the total, plus one entry per leaf with at least one pair, giving slug, merge date and pair count.
   - A trips per merged leaf: each move into `check.fix` counts. A `failed -> check.fix` row counts too, unless that leaf's row into `failed` came from `check.fix`. So a `check.fix -> failed -> check.fix` resumption counts once, while `check.repair -> failed -> check.fix` and `check.review -> failed -> check.fix` count as new trips.
   - A log built inside the test, holding both kinds of `failed` history and a pair repaired before the window that merged inside it, gives the expected counts.
5. `docs/reference/state-and-phases.md` and `docs/reference/commands.md` describe the flag and its refusals. The two scoreboard lines are described where the scoreboard output is documented. The `phase` argument contract in `docs/reference/commands.md` matches the CLI's.
