# Brief: record-allowlist

## What

One allowlist, defined once in akrogon, says which files under `issues/` Git tracks: `issues/config.yaml`, `issues/log.jsonl`, `ISSUE.md`, `EPIC.md`, `brief.md`, `design.md`, `readiness.yaml`, `state.yaml` and `report.md` wherever they sit under `issues/`, chart `CHART.md`, `INTAKE.md`, `seats.yaml`, `USAGE.md` and `forks/*.md`, and everything under `issues/chart/sources/`. `akrogon init` writes it into a repo's `.gitignore` as one block: it ignores every other path under `issues/`, re-includes directories only at the depths that hold allowlisted files, ends with `/issues/worktrees/` and `/issues/seeds/`, and replaces the current per-folder `*.log` lines. The writer never edits lines between another tool's markers. akrogon's own `.gitignore` carries the same block. The exported definition is what prune-records uses to adopt the block in an already registered repo. (A,B,C)

## Why

`issues/` is about 92% of akrogon's Git history and 70% of framework's. Per-round reviews, plans, captures, screenshots, packed logs and ledgers enter history and can never leave it without a rewrite. Both commit routes, `akrogon sync` (`git ls-files --exclude-standard`) and plain `git add`, honor `.gitignore`, so one rule stops all of them.

## Done-criteria

1. In a fresh repo initialized by `akrogon init`, after creating one file of every allowlisted kind (a leaf's `implementation/report.md` and a chart's `direct/report.md` included) and beside them `plan.md`, `review-B.md`, `implementation/shot.png`, `slots/map-B.md`, `direct/x.png`, `issues/timings.jsonl`, `issues/chart/sources/notes.pdf`, `issues/worktrees/w/brief.md` and, inside the leaf's `implementation/` folder, a folder with its own `.git` holding a `brief.md`, `git add issues` stages exactly the allowlisted files and the sources file, nothing from the worktrees file or the nested repo, and prints no embedded-repository warning (own test, real git). A nested repo at a chain-visible position (beside a leaf folder or its records, or in a folder named `implementation` directly inside `implementation/`) is outside this criterion (design corrections #3, #4); a leaf whose slug is `implementation`, in any owner shape, keeps its `implementation/report.md` staged. (A,B,C)
2. Running `akrogon init`'s ignore write on a `.gitignore` that already holds the block, or holds the retired `issues/open/**/*.log` style lines, or holds `issues/worktrees/` above where the block goes, or holds another tool's marked block, leaves exactly one allowlist block ending with the worktrees and seeds lines, no retired lines, and the marked block and other user lines unchanged (own test). (A,B,C)
3. `git check-ignore --no-index` on this checkout, reading akrogon's committed `.gitignore`, ignores `issues/timings.jsonl` and a leaf `plan.md` and does not ignore a leaf `brief.md` (own test). (B,C,D)
4. `akrogon sync` in a fixture repo with the block commits a changed allowlisted file and does not commit a new non-allowlisted one (own test).
