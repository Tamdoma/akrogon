# Brief: run-fence

## What

Two changes to how akrogon places and labels a checked run.

1. A land gets `akrogon-land.slice` from code, never from the environment. `land()` passes an explicit land marker through `akrogon verify` into the pass record, the pass unit's `--slice` and each check run's slice. `launchLand` no longer sets `AKROGON_RUN_SLICE` itself. The marker is part of the pass join key, so a land never shares a live pass with a non-land call and the reverse. A hand `akrogon verify --attempt`, `akrogon verify --holder` and every `akrogon run-check` get no land slice when no override is set. `AKROGON_RUN_SLICE` stays as a test seam only. On the real state home it is refused with a non-zero exit naming `AKROGON_RUN_SLICE`: by `akrogon run-check` and `akrogon verify` at entry, before any run folder, live-pass join or receipt reuse, by `runSlice`, and by `launchLand` before it calls `systemd-run`. On any other state home it is honoured as today. When the caller has not set it, it is absent inside the land and pass services too, not inherited from the systemd user manager. (A,B,C,D)
2. Every checked command learns who started it. The child environment of each check always carries `AKROGON_CHECK_CALLER`, overwriting any inherited value: `run-check` from every `akrogon run-check` (leaf, worker, `--leaf`, `--holder`, nested), `verify-leaf` or `verify-merge` from `akrogon verify` by the pass's verify scope (so `verify --holder` gives `verify-merge`). The name is reserved against repo `env` and `pass_env` like `AKROGON_BASE`. The existing refusal of a `merge_checks` command in its literal forms stays unchanged.

The docs say the same: docs/reference/commands.md and src/AREA.md add the land marker to the verify join key; docs/reference/config.md (reserved names) and docs/reference/checks.md (check environment) describe `AKROGON_CHECK_CALLER` with its three values as who started the check, never as "a land"; and src/AREA.md states that `AKROGON_RUN_SLICE` is a test seam refused on the real state home and that a land's slice comes from its marker. (B,C)

## Why

On 2026-12-06 a framework seat set `AKROGON_RUN_SLICE=akrogon-land.slice` on its `akrogon run-check` of a full `framework:verify`, so the seat's run took land CPU weight beside a real land and the host reached load 157 on 32 cores (Tamdoma/akrogon#191). `runSlice` honours any `*.slice` from any caller.

A repo's suite entry has no way to tell a seat's run-check from a land, so it cannot refuse a whole suite started from a seat; the only stop is seat rule text that did not stop it (Tamdoma/akrogon#193, akrogon half). Framework's suite refusal (its seat-full-verify S3) and akrogon's own suite guard (leaf suite-guard in this issue, `blocked-by: [run-fence]`) consume `AKROGON_CHECK_CALLER` from this leaf, and run-check-truth's code leaf waits on this leaf landing. (C,D)

## Done-criteria

1. On the real state home (`homePath()` and `<process home>/.akrogon` equal after `canonicalPath` on both sides), with `AKROGON_RUN_SLICE` set: `akrogon run-check` and `akrogon verify` exit non-zero with a message naming `AKROGON_RUN_SLICE` before creating a run folder, joining a live pass or reusing a receipt, and start no systemd unit; an `akrogon next` pass that would launch a land reports `launchLand`'s refusal naming `AKROGON_RUN_SLICE`, starts no land unit and exits non-zero. (B,D) On any other state home the override is honoured as today, also when no `.akrogon` folder exists under the process home. (A,B,C,D)
2. A land started with no `AKROGON_RUN_SLICE` anywhere places its admission hold record, its verify pass unit and each of its check runs in `akrogon-land.slice`, and neither the land unit nor its pass unit carries `AKROGON_RUN_SLICE`. (A,D)
3. A land started off the real home with `AKROGON_RUN_SLICE` set places its hold record, pass unit and check runs in the override slice, all three the same, also when the variable is set on the `akrogon next` caller: the land launch carries it into the land unit. (A,B)
4. With no override set, a hand `akrogon verify --attempt <id>`, an `akrogon verify --holder <dir>` and an `akrogon run-check` place their pass and check runs outside `akrogon-land.slice`. (A,D)
5. Overlapping calls with no reusable green receipt, a land and a hand verify of the same tree, scope, command set and caller, never share a live pass: each starts its own. Receipt reuse is unchanged. (A,D)
6. A checked command sees `AKROGON_CHECK_CALLER=run-check` when started by a leaf `akrogon run-check`, a `--holder` run-check and a run-check nested inside a check of a `verify-merge` pass, also when the caller's environment sets another value.
7. A check run by `akrogon verify` sees `AKROGON_CHECK_CALLER=verify-leaf` under leaf scope and `verify-merge` under merge scope, `akrogon verify --holder` included.
8. A repo config naming `AKROGON_CHECK_CALLER` in `env` or `pass_env` is refused like one naming `AKROGON_BASE`.
9. A `merge_checks` command passed to `akrogon run-check` in its words, `sh -c` or printed setup form is still refused before any log is written. (A,B,C,D)
10. The docs named under What state the land marker in the verify join key, `AKROGON_CHECK_CALLER` with its three values as who started the check, and the `AKROGON_RUN_SLICE` real-home refusal, each where What places it, and every link in the edited lines resolves. The reviewing seat reads these lines against criteria 1-8. (A,B,C,D)
