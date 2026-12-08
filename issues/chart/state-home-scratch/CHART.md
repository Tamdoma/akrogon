# Chart: state-home-scratch

## Destination

A `scratch-*` folder a seat leaves directly in akrogon's state home is removed by the host pass of `akrogon next` once no unfinished leaf that started before the folder was made still has a live seat, no unfinished Direct leaf or earlier live run exists, and nothing is inside it; until then `akrogon leftovers` lists it with its reason. The shared seat rule names the seat's own `$TMPDIR` as the only place for copies (Tamdoma/akrogon#199).

Route: lifecycle

## Forks taken

- [Seed decision](forks/seed-decision.md): taken at import from Tamdoma/akrogon#199, decided by ivanjuras
- [Signposts](forks/signposts.md): this session's signposts (copy; original in issues/chart/test-keep-reason)
- [Cleanup](forks/cleanup.md): A's 1a 2a 3a 4a 5a

## Open forks

## Fog

## Off route

- Changing `akrogon prune`'s read-only scratch listing and its docs row: kept as is (cleanup fork 4a); docs/reference/commands.md belongs to run-check-stdin-and-leftovers.
- A write refusal for the state home: not available for a systemd scope (cleanup fork, charting proof).
- Fixed `/tmp/hgt-*.txt` files the same session left: shared `/tmp` is not akrogon's to sweep.
- The framework's retired audit files that still name `~/.akrogon/scratch-hgta-<unit>`: framework text, outside this repo.
- A dangling `git worktree` registration left by a removed scratch made with `git worktree add`: git prunes it itself.

## Pending steps

## Mode record

- mode 2026-12-07T17:56:55Z t57w /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/ecb61242-5847-4d06-be86-9c7b04e2f98d.jsonl: on full autopilot; handed state-home-scratch (Tamdoma/akrogon#199); consultants B t5p5 (claude claude-fable-5-2 high), C t5p6 (agy neon xhigh), D t5p7 (pi openai/gpt-6.2-astra high), supplied, never moved, killed or restarted; instructions: operator 2026-12-07 in door t57w, "1 o1" choosing O1 (lifecycle route, leaf reviewer seat `slots: b: {harness: agy, model: neon, effort: high}`, then `akrogon next`), both in INTAKE.md
- mode 2026-12-07T18:25:32Z t57w /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/ecb61242-5847-4d06-be86-9c7b04e2f98d.jsonl: off; state-home-scratch handed off and dispatched by `akrogon next` (scratch-sweep, seat t5x2)

## Autopilot

- switch-on: issues/chart/state-home-scratch/INTAKE.md "Source: operator 2026-12-07 (door t57w, switch-on, verbatim)" with the O1 text it picked
- signposts: A, original issues/chart/test-keep-reason/forks/signposts.md (same door session; no needs rows for this chart)
- consultant: B t5p5 (claude claude-fable-5-2 high), C t5p6 (agy neon xhigh), D t5p7 (pi openai/gpt-6.2-astra high), supplied
- route: lifecycle
- leaf review: B, C and D reviewed the drafts (slots/leaf-review-B.md, -C.md, -D.md); A applied every point as final-shape.md version 3 `[lr]` marks; no disagreement held
- reviewer seat: ISSUE.md `slots: b: { harness: agy, model: neon, effort: high }` kept as O1 wrote it; `model: neon` launched a working agy seat on charting-guide (INTAKE.md `## Agent findings`)
- handoff review: A approved; leaf issues/open/state-home-scratch/scratch-sweep; no report closed

## Left open

- none

Handed off 2026-12-07
