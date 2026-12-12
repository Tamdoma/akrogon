# Brief: pair-count-removal

## What

Remove the pair-repair trial's measurement from akrogon and keep pair repair itself:

- `akrogon phase` drops the `--pairs <n>` option: B's moves out of check.repair to merge or check.fix on a non-direct leaf no longer need it, and the option is no longer accepted anywhere.
- The `pairs` field leaves the log schema and the log writer. Old log rows that carry it still load; no log row is rewritten.
- `akrogon scoreboard` stops printing the "b pair repairs" and "a trips per merged leaf" blocks, including their "no data" lines. Every other scoreboard line stays as it is.
- `skills/check-issue/repair.md` drops only the pair count: the counting clause and the `--pairs <n>` arguments on B's three exit commands. The definition of a pair and the repair split that uses it stay.
- The guides, references and area notes stop naming `--pairs` or the pair count.

## Why

The operator cancelled the two-week reading (Tamdoma/akrogon#198) on 2026-12-12: "I've already figured that this is the better mode to work with, and am not going back. Also, do the cleanup of all the redundant leftovers based on that." The count, the log field and the two scoreboard lines existed only for that reading. Today every B repair exit must type a number nobody reads.

## Done-criteria

1. On a non-direct leaf in check.repair, `akrogon phase <slug> merge --slot B` and `akrogon phase <slug> check.fix --slot B` move the leaf with no count, where today they are refused for a missing `--pairs`, and the log row each move writes has no `pairs` key. The same two commands with `--check` print `ok` and change no state and append no log row, where today they are refused.
2. `akrogon phase` given `--pairs <n>` on any call shape exits non-zero naming the flag and moves nothing, and `akrogon phase --help` and `docs/reference/commands.md` no longer list `--pairs`.
3. A log whose earlier rows for a leaf carry a `pairs` key still loads: a later move of that same leaf succeeds with `fix_rounds` incremented as today, and `akrogon scoreboard` over that log prints its lines.
4. `akrogon scoreboard` over the same ledger prints the same repair-rounds, verify-run and attempt lines as today and no "b pair repairs" or "a trips per merged leaf" block, both when leaves merged in the window and when none did.
5. No file under `src/`, `skills/`, `docs/` or `tests/` names `--pairs` except the check of criterion 2's refusal, and none names the retired count or its output (`b pair repairs`, `trips per merged leaf`, `pair repairs` as a measure, the `pairs` log field) outside the rows carrying `pairs` kept for criterion 3; `skills/check-issue/repair.md` keeps its pair definition and repair split with only the count wording gone. Proof: a recorded search for these strings, read by the reviewing seat, since the bare word "pair" stays legitimately in other mechanisms.
