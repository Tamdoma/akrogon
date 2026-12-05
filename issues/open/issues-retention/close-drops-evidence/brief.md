# Brief: close-drops-evidence

## What

When an owner completes, `completeOwner` deletes, under the existing exclusive owner lock and before the move to `issues/closed/`, every folder holding `.git` (whole) and every other file the repo's Git does not track that is not `*.md` or `*.yaml`; symlinks are removed without following them; `.lock` and `.closing` keep their current sequence. The `akrogon pack` writer and command and the status "Unpacked" prompt for unpacked logs are removed; the capture helpers in `src/pack.ts` (`enclosingCapture`, `captureAncestry`), the status report of a leftover `.closing` marker and the `evidence.tar.zst` reading path of `akrogon log` stay. chart-issues stops instructing the door to run `akrogon pack`. implement-issue and check-issue name scratch repos and repo copies: they go under `$TMPDIR`, do not survive between seats and are rebuilt, and never go under `~/.akrogon` or `issues/`. (A,B,C,D)

## Why

Closed owners keep screenshots, zips, captures and test-run repos forever; `akrogon pack` turns logs into tracked archives (138 MiB in framework). The 41 `~/.akrogon/scratch-*` folders (19 GB) come from briefs that place scratch in the state home, outside every sweep, while reconcile removes a leaf temp once no seat or unit of the leaf is live.

## Done-criteria

1. Completing an owner holding `report.md`, `state.yaml`, `plan.md`, a `.png`, a `.zip`, a `.log`, a folder with its own `.git` holding a `notes.md`, a symlink pointing to a file outside the owner, and a tracked `evidence.tar.zst` succeeds and leaves in `issues/closed/<owner>` only the `.md` and `.yaml` files outside the nested repo, the tracked archive and `.lock`; the symlink's target still exists (own test, real git). (A,B,C,D)
2. `akrogon pack x` exits non-zero as an unknown command and `akrogon --help` does not list `pack` (own test or the existing CLI help test).
3. `akrogon status`, human and `--json`, on a repo holding a closed owner with `.log` files reports no unpacked logs, and still reports a leftover `.closing` marker in a closed owner (own test). (B,C)
4. `akrogon log` still reads a log from a closed owner's tracked `evidence.tar.zst` (existing evidence test stays green).
5. chart-issues, implement-issue, check-issue, `docs/` and `src/AREA.md` hold no instruction to run `akrogon pack`, and implement-issue and check-issue state the scratch rule above (reviewing seat reads the diff).
