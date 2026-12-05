# Brief: bun-test-path-refusal

## What

`akrogon run-check` refuses, before running anything, a command whose argv is `bun test ...` (argv[0] is `bun` or ends in `/bun`, argv[1] is `test`) when a path-looking argument would be skipped by bun. A path-looking argument is any later token that does not start with `-` and either contains `/` or holds a bun test-file name form (`.test.`, `_test_`, `.spec.`, `_spec_` before an extension). It is refused when it lacks a `./` or `/` prefix, or names nothing that exists relative to run-check's working directory. The refusal names every such argument, gives the `./` form for an existing bare one, says a flag's path value is written as `--flag=value` (which is never judged), and exits 1 the way the merge_checks refusal does. Other tokens (`5000`, a flag, a `-t=<pattern>`) are never judged. Observable: a seat's proof command can no longer go green while bun silently ran fewer files than it named.

## Why

On bun 1.4.5 a bare dot-directory path (`.claude/...`) next to a bare non-dot path, or a `./` path that does not exist next to one that does, is dropped without a word and the run exits 0 on the files that matched (Tamdoma/tamdoma-framework#723; three runs recorded 2026-12-01 in the framework's chart ownerless-reports, forks/bun-test-paths.md). Proof commands run through `run-check`, so a refusal there reaches every seat.

## Done-criteria

1. Each of these, run through `runCheck` in a temporary repo holding `a.test.ts` and `dir/b.test.ts`, exits 1 before spawning anything and names the refused argument: `bun test ./a.test.ts dir/b.test.ts` (with the `./dir/b.test.ts` form), `bun test ./a.test.ts ./dir/missing.test.ts`, `bun test --parallel dir/b.test.ts`. Proof: own-test form, a bug fix, so each case is shown failing on the base first.
2. Each of these is admitted, so run-check spawns it and returns the command's own exit code: `bun test ./a.test.ts ./dir/b.test.ts`, `bun test --parallel 4 ./a.test.ts`, `bun test --timeout 5000 ./dir/`, `bun test -t=some/name ./a.test.ts`, `bun test --coverage-dir=./cov ./a.test.ts` (with `./cov` absent), `bun test` with no arguments, and a non-bun argv holding a bare path (`ls dir/b.test.ts`).
3. `docs/reference/checks.md` states the rule, the `--flag=value` form for a flag's path value, and the limits, and akrogon's own guidance (`skills/AREA.md`, `tests/AREA.md`) writes its `bun test` commands with `./`. Stated limits: `sh -c` and wrapped forms (`timeout 60 bun test ...`) are not judged, and bun's `--cwd` does not move the existence check.
