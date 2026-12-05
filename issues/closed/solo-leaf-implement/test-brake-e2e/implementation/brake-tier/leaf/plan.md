# Plan: greet-shout

Mode: `implement: inline`. Grounding: `grounding: none` in config, so no index, AREA files or `learnings/LESSONS.md` exist to read (gap, nothing invented). Read first: `greet.sh`, `tests/e2e/greet.e2e.sh`.

## Gap decisions

- Arg handling for `--shout` with no name (`sh greet.sh --shout`): treat as missing name, print the usage line to stderr and exit 2. Reason: keeps one usage path. Rejected: printing an empty `HELLO `.
- Capitalisation covers the whole line (`HELLO ANN`), per criterion 1's literal output. Rejected: capitalising only the name.

## Criterion proofs

1. `sh greet.sh --shout Ann` prints `HELLO ANN`, exit 0. Proof form: a step added to the kept e2e test `tests/e2e/greet.e2e.sh` (runs the real script, is the `test` check). No recorded run exists and the kept test did not catch the missing flag, so the first two forms do not hold.
2. Plain greeting and no-name usage/exit 2 unchanged. Proof form: the kept e2e test already asserts both. Nothing added.

All evidence is in the kept test. No recorded run, live observation or reading-only criterion.

## Docs

No agent or human doc is affected (repo has no docs).

## Red run

`akrogon run-check --name criteria-red -- sh tests/e2e/greet.e2e.sh`
Result: exit 1, `greet.sh --shout Ann exited non-zero` (usage line on stderr).
Log: `/tmp/akr-brake/r/akr-e2e-engine-brake-root/issues/open/brake/greet-shout/implementation/check-criteria-red-1796487042285-3738892.log`
Never-red steps: none.
