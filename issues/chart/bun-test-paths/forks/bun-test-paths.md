# #723: bun test arguments that run nothing

## Question

Does #723 close (bun now fails a bare dot path loudly), or does akrogon's `run-check` refuse `bun test` arguments that bun would silently skip?

### Carries

Signposts 1a. Earlier cut: chart test-run-fixes Off route (an A pick, judged again under 3a). Framework side already refuses bare dot paths in its scripts (`.claude/hooks/tests/verify-aliases.test.ts`, leaf bun-test-path-args).

## Findings

All runs 2026-12-01, bun 1.4.5, framework checkout, local and free (tier better-than-training).

- A: `bun test .claude/hooks/tests/activate-before-scaffold.test.ts` exits 1, printing "To treat the ... filter as a path, run bun test ./...". `bun test ./.claude/.../activate-before-scaffold.test.ts .claude/.../admin-amend-business-records.test.ts`: 13 tests across 2 files, exit 0.
- C: `bun test integrations/tests/pagespeed.test.ts .claude/hooks/tests/activate-before-scaffold.test.ts`: 47 tests across 1 file, exit 0; the `.claude/` file was skipped without a word. With `./` on both: 51 tests across 2 files.
- B: `bun test ./<a>.test.ts ./.claude/hooks/tests/does-not-exist.test.ts`: 1 file, exit 0; a non-matching argument is dropped silently when another argument matches, with or without `./`.
- A's claim "the silent-green case no longer happens" was wrong (B R5, C 1).
- B's and C's earlier guards (refuse bare existing paths; refuse `^\.[^/]+/`) each miss B's non-existent `./` case.
- Kept output runs through `akrogon run-check` (lifecycle-rules `## Kept command output`), so a refusal there reaches every seat-run proof command.

## Taken

A's pick under Full autopilot, 2026-12-01, not operator words. Decided by the session's elegance rule (remove the whole class) and signposts 1a (the report is not fixed).

An akrogon leaf: `akrogon run-check` refuses a `bun test` command, before running it, when any positional argument (not a flag and not the value of `-t`/`--test-name-pattern` or any other value-taking flag) is not written with a `./` or `/` prefix or does not name an existing file or directory, relative to the command's working directory. The refusal names each such argument and, for an existing bare path, the `./` form. This removes both the bare dot path and the dropped non-existent path.

Rejected: close (B and C each showed a silent skip on the current bun); a bare-dot-only pattern (misses the non-existent `./` case); comparing files named with files run in bun's output (parses bun's text, more code). Standing dissent: B (R5 preferred recording the dropped-argument case only).

Destination: akrogon (registered `/home/ivan/Work/infra/akrogon`), sources Tamdoma/tamdoma-framework#723.

Correction 2026-12-01 (A, after final-shape check B G5): no bun flag table. The refusal judges only path-looking positional tokens: a token containing `/`, or ending in a bun test-file name form (`.test.`, `_test_`, `.spec.`, `_spec_` followed by an extension), that is not a flag. Such a token is refused when it lacks a `./` or `/` prefix or names nothing that exists relative to the command's working directory. Tokens like `5000` are never judged. A flag value that looks like a path (`--preload ./setup.ts`) passes when written with `./` and existing. Stated limit: `--cwd` does not move the existence check; a refused valid form is a loud failure the seat re-expresses with `./`.

Correction 2026-12-01 (A, after final-shape check C 3): the G5 rule judges path-looking tokens wherever they sit, so optional-value flags (`--parallel`, `--bail`, `--changed`) cannot hide one: `bun test --parallel .claude/x.test.ts` is refused, `bun test --parallel 4 ./a.test.ts` runs. A token starting with `-` is never judged, so a flag value holding `/` (a `-t` pattern) is passed in `=` form.

Correction 2026-12-01 (A, after leaf review B D1-D3): the refusal text and `docs/reference/checks.md` name the `--flag=value` form for a flag's path value; akrogon's `skills/AREA.md` and `tests/AREA.md` write their `bun test` commands with `./`; admitted forms are proven by run-check returning the command's own exit code.
