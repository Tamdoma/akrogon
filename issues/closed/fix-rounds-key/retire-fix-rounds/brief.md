# Brief: retire-fix-rounds

## What

The repo setting `fix_rounds` in `issues/config.yaml` is retired. akrogon no longer offers, defaults, prints or writes it, and a file that still holds it keeps loading.

## Why

The limit it once set was removed on purpose in commit 57e6523c, but the setting stayed. `akrogon config` still prints it and the setup skill says it "bounds leaf repair rounds", so a person who sets it expects a limit that does not exist (Tamdoma/akrogon#216).

## Done-criteria

1. `akrogon config` shows no `fix_rounds`, in a registered repo whose file still holds the key and outside any repo.
2. A repo config that still holds `fix_rounds`, whatever its value, loads with its other settings unchanged. A key akrogon does not know is still refused by name.
3. `akrogon init` accepts an existing file or a `--from` proposal that holds `fix_rounds` and writes `issues/config.yaml` without it.
4. The init-akrogon skill, the setup guide and the config reference no longer offer the setting.
5. A leaf's own repair-round counter is unchanged: it still goes up by one when a leaf enters `check.fix` from review, repair or merge, stays as it is when a failed leaf is recovered, shows in status and the log, and stops nothing.
