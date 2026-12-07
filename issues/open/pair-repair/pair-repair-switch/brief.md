# Brief: pair-repair-switch

## What

akrogon gains a temporary per-repo key `pair_repair` and marks B's pair repairs in the log, so the akrogon-first trial can be read from `akrogon scoreboard`. Owned files:
- `src/config.ts`, `src/usage.ts`, `src/akrogon.ts` (the `phase` dispatch that passes each flag into `phaseCommand`) (B,C,D);
- `src/phase.ts`, `src/log.ts`, `src/scoreboard.ts`, and their tests;
- `tests/command-reference.test.ts` (B,C);
- `docs/reference/config.md`, `docs/reference/state-and-phases.md`, `docs/reference/commands.md`.

What changes:
- `pair_repair` is a boolean in the repo's `issues/config.yaml`, default false, printed by `akrogon config` like `implement`.
- `akrogon phase` takes `--pairs <n>` only on B's `check.repair -> merge` and `check.repair -> check.fix` moves (`--slot B`) of a non-direct leaf. It requires the flag there when the key is true.
- A row written with the flag carries an optional `pairs` field.
- `akrogon scoreboard` reports B's pair repairs and A's trips per merged leaf.
- Existing commands without the flag keep working in every repo with the key false (D).

## Why

The operator chose akrogon first as the trial, then every repo once it passes (signposts 5a). Skills are one global release, so the rule text alone would reach every repo at once. The key keeps the new rule to akrogon.

Today nothing in the log tells a B pair repair from B's other repairs. `src/scoreboard.ts` `leafRounds` counts only review and merge returns, so the trial bar (forks/trial.md) could only be read by hand from review prose.

The sibling leaf `pair-repair-rule` writes the skill text that reads the key and passes the flag. The two leaves run in parallel. With the key false or absent in every repo, neither changes behaviour until both have landed and the door turns the key on in akrogon.

## Done-criteria

Each criterion's decisions are the ones copied verbatim in design.md.

1. `akrogon config` prints `pair_repair: false` for a repo whose `issues/config.yaml` has no such key, and `pair_repair: true` when the file sets it. A non-boolean value is refused by config validation, which names the key.
2. With the key true, on a non-direct leaf in `check.repair`, B's `akrogon phase <slug> merge --slot B` and `check.fix --slot B` are refused without `--pairs`, and the refusal names the flag. This includes `--check` and an unedited red return (C).
   - Both moves are accepted with `--pairs 0` and with `--pairs 2`.
   - The written `issues/log.jsonl` row carries `"pairs": 0` or `"pairs": 2`.
3. With the key false, the same two B moves are accepted with no flag, writing no `pairs`. They are also accepted with `--pairs 0`, which writes `"pairs": 0` (trial Taken; B, D).
   `--pairs` is refused, and the refusal names the reason, in each of these cases:
   - with a value above 0 while the key is false;
   - on any other move, for example `check.review -> check.fix` or `check.repair -> failed`;
   - without `--slot B`;
   - on a direct leaf;
   - with a value that is not a non-negative integer.
   `check.repair -> failed` still takes only `--reason`.
4. Log rows written before this leaf, without `pairs`, still parse in every reader of `issues/log.jsonl`. `fix_rounds` counting is unchanged.
5. `akrogon scoreboard --since <date>` keeps its current lines and adds two lines. Both use the scoreboard's existing merged-leaf unit: a leaf whose `to: merged` row is in the window, with its rows back to that slug's previous `merged` row (B,C,D).
   - B pair repairs: the total, plus one entry per leaf with at least one pair, giving slug, merge date and pair count (B).
   - A trips per merged leaf: each move into `check.fix` counts as a trip. A `failed -> check.fix` row counts too, unless that leaf's row into `failed` came from `check.fix`. So a `check.fix -> failed -> check.fix` resumption counts once, while `check.repair -> failed -> check.fix` and `check.review -> failed -> check.fix` count as new trips (B,C,D).
   - A log built inside the test, holding both kinds of `failed` history and a pair repaired before the window that merged inside it, gives the expected counts.
6. `docs/reference/config.md` describes the key. `docs/reference/state-and-phases.md` and `docs/reference/commands.md` describe the flag and its refusals. The two scoreboard lines are described where the scoreboard's output is documented. The `phase` argument contract in `docs/reference/commands.md` matches the CLI's (B,C,D).
