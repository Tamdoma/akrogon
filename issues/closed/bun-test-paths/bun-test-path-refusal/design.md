# Design: bun-test-path-refusal

## Binding decisions, verbatim

From Tamdoma/tamdoma-framework issues/chart/ownerless-reports/forks/bun-test-paths.md, Taken:


A's pick under Full autopilot, 2026-12-01, not operator words. Decided by the session's elegance rule (remove the whole class) and signposts 1a (the report is not fixed).

An akrogon leaf: `akrogon run-check` refuses a `bun test` command, before running it, when any positional argument (not a flag and not the value of `-t`/`--test-name-pattern` or any other value-taking flag) is not written with a `./` or `/` prefix or does not name an existing file or directory, relative to the command's working directory. The refusal names each such argument and, for an existing bare path, the `./` form. This removes both the bare dot path and the dropped non-existent path.

Rejected: close (B and C each showed a silent skip on the current bun); a bare-dot-only pattern (misses the non-existent `./` case); comparing files named with files run in bun's output (parses bun's text, more code). Standing dissent: B (R5 preferred recording the dropped-argument case only).

Destination: akrogon (registered `/home/ivan/Work/infra/akrogon`), sources Tamdoma/tamdoma-framework#723.

Correction 2026-12-01 (A, after final-shape check B G5): no bun flag table. The refusal judges only path-looking positional tokens: a token containing `/`, or ending in a bun test-file name form (`.test.`, `_test_`, `.spec.`, `_spec_` followed by an extension), that is not a flag. Such a token is refused when it lacks a `./` or `/` prefix or names nothing that exists relative to the command's working directory. Tokens like `5000` are never judged. A flag value that looks like a path (`--preload ./setup.ts`) passes when written with `./` and existing. Stated limit: `--cwd` does not move the existence check; a refused valid form is a loud failure the seat re-expresses with `./`.

Correction 2026-12-01 (A, after final-shape check C 3): the G5 rule judges path-looking tokens wherever they sit, so optional-value flags (`--parallel`, `--bail`, `--changed`) cannot hide one: `bun test --parallel .claude/x.test.ts` is refused, `bun test --parallel 4 ./a.test.ts` runs. A token starting with `-` is never judged, so a flag value holding `/` (a `-t` pattern) is passed in `=` form.

Correction 2026-12-01 (A, after leaf review B D1-D3): the refusal text and `docs/reference/checks.md` name the `--flag=value` form for a flag's path value; akrogon's `skills/AREA.md` and `tests/AREA.md` write their `bun test` commands with `./`; admitted forms are proven by run-check returning the command's own exit code.

/home/ivan/.akrogon/releases/04ea7eda86151339397addffab536d10aa89e63f/skills/chart-issues/assets/standing-design.md

Interpretation: the rule is mechanical with one right answer per token (prefix and existence), so a script decides it. Proofs are cases in the existing `tests/run-check.test.ts` with a temporary repo; no new machinery.

## Held disagreements

- not a decision, the decision stands: against bun-test-paths Taken. Fact: B preferred recording the dropped-argument case only (map rebuttal R5). State: A's pick kept, because B's own run showed a dropped `./` path exiting 0.

## Leaf architecture

- Owned surfaces: `src/run-check.ts` (`runCheck`, beside the merge_checks refusal, before `leafTarget`), `tests/run-check.test.ts`, `docs/reference/checks.md`, and the `bun test` commands in `skills/AREA.md` and `tests/AREA.md` (B leaf review D1).
- The check reads only argv and the working directory; it holds no copy of bun's flag table, so a bun upgrade cannot make it refuse a flag's non-path value.
- Admitted forms are proven by run-check spawning them and returning the command's own exit code, as the existing merge_checks cases do, so the cases do not depend on the host bun's flag support (B leaf review D2).
- A flag value holding `/` that names nothing yet (`--coverage-dir ./cov`) is refused; the `=` form passes and the refusal text names it (B leaf review D3, fork correction C 3).
