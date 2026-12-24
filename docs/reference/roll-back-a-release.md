# Roll back a release

A deploy can land a release that breaks the installed `akrogon` command. This page shows how to go back to the previous release. For how releases, `current` and `deploy.yaml` fit together, see [Releases and updates](releases-and-updates.md#rollback).

## Roll back with the command

Run this from any folder:

```sh
akrogon rollback
```

It does four things:

1. It points `~/.akrogon/current` back at the previous release.
2. It writes `~/.akrogon/release-hold.yaml` with the commit you left. The next deploy skips that commit while it is still the tip of main and prints `deploy held`.
3. It restores the previous release's links: the command, the skills, the systemd slices and the listener unit, each when the release ships it.
4. It updates `~/.akrogon/deploy.yaml` so the restored release is active and the one you left is previous.

It prints `rolled back <old> -> <previous>`. It refuses and changes nothing when there is no previous release (`Cannot roll back: no previous release to roll back to`), when `current` does not point at a release, or when the previous release holds a `plugin` folder (it runs on old herdr).

The hold ends on its own. Once main moves to a newer commit, that commit deploys normally and the hold record is removed.

Older releases require a `debate` field in each leaf's `state.yaml`. Leaf records created or saved without `debate` need `debate: 'no'` restored before the previous release can load them.

Releases before the B error-restart counter reject the `errored` field. Before rolling back to one, stop active leaf work and remove the entire `errored` mapping from every saved leaf `state.yaml` across registered repositories, including closed and parked leaves. These files are read-only, so run `chmod u+w <path>` before editing. Finish the rollback before resuming work, since the current release writes the field again when saving a leaf.

Releases before the inline seat reset reject the optional `reset` field. If any saved leaf `state.yaml` still holds a `reset` block (for a leaf stopped between planning and its post-reset implement prompt), stop active leaf work and remove that block (after running `chmod u+w <path>`) before rolling back to one.

Rolling back past the release that retired the `implement:` config key changes how every repo runs: an earlier release reads a missing `implement:` key as `subagents`, so after a rollback past that release, every repo whose `issues/config.yaml` lacks `implement: inline` runs with workers, with slot A handing units to worker agents and both slots reviewing the first round. Restore `implement: inline` in a repo's `issues/config.yaml` to keep that repo on the one-mode behavior under the older release.

Rolling back to a release from before the `harden` phase change stops a whole repository from working once even one `harden` run is in its log, not only the leaf in `harden`. Both `readLog` ([src/log.ts](../../src/log.ts)) and `readAttempts` ([src/attempts.ts](../../src/attempts.ts)) parse every line of `issues/log.jsonl` and `issues/merge-attempts.jsonl` with strict phase, slot and outcome schemas, so a single `to: harden`, `from: harden`, or `slot: D` row in `issues/log.jsonl` fails every log-reading command for the entire repository (`status`, `next`, `phase`, `timing`, `scoreboard`), and a single `outcome: harden` row in `issues/merge-attempts.jsonl` fails every attempts reader (`scoreboard`, `timing --cohort`). Older releases also reject `slots.d` in `~/.akrogon/config.yaml`, `issues/config.yaml`, `EPIC.md` or `ISSUE.md`, and any leaf `state.yaml` holding `phase: harden`, a `harden:` block, or a `D` key under per-seat fields. Before rolling back to a pre-harden release, remove `slots.d` from configs and front matter; if any repository already has a `harden` run in `issues/log.jsonl` or `issues/merge-attempts.jsonl`, that repository will not load under the older release until those rows and any `harden` or `D` state fields are removed.

Source: [src/rollback.ts](../../src/rollback.ts), [src/release.ts](../../src/release.ts), [src/self-update.ts](../../src/self-update.ts) (`deployStage`).

## Roll back by hand

Use this when the current release cannot start, so `akrogon rollback` cannot run. None of these steps needs code from the current release.

First read two commits from `~/.akrogon/deploy.yaml`:

- `<previous>` is the `previous:` field. This is the release you go back to.
- `<rolled-away-commit>` is the `commit:` field. This is the broken release you leave.

Then run:

```sh
cd ~/.akrogon
ln -s releases/<previous> .next-current
mv -T .next-current current
printf 'commit: <rolled-away-commit>\n' > release-hold.yaml
link=~/.config/systemd/user/akrogon-land.slice
if [ -L "$link" ] && [ ! -e releases/<previous>/systemd/akrogon-land.slice ]; then
  case "$(readlink "$link")" in "$HOME/.akrogon/"*) rm "$link" ;; esac
fi
bun releases/<previous>/src/akrogon.ts install
bun -e 'import { writeDeploySuccess } from "./releases/<previous>/src/release.ts"; writeDeploySuccess("<previous>", "<rolled-away-commit>")'
```

What each step does:

1. `ln -s` makes a temporary link to the previous release.
2. `mv -T` renames that link onto `current`, so `current` switches in one step.
3. `release-hold.yaml` names the commit that must not deploy again.
4. The `if` block removes the `akrogon-land.slice` link when it points into `~/.akrogon` and the previous release ships no such unit. An older `install` neither makes nor removes that link, so without this step it would point at a missing file when `install` reloads systemd.
5. The previous release's own `install` rebuilds its links: the command, the skills, the systemd slices and the listener unit, each when the release ships it.
6. `writeDeploySuccess` from the previous release marks it active and the release you left as previous. This keeps both from being pruned and records the rollback time.

If `install` fails, it names the conflicting paths. Fix them and rerun `install` before you run the last step.

Back to [Releases and updates](releases-and-updates.md) · [Docs home](../README.md)
