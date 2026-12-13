# Implementation report: check-scripts

Base 94e3e57463bee69c6ea188228fed370853d1a66f (origin/main at fetch, no refresh moved the branch). Committed head 470a5116d3fb26e8810b641c8decc8d148647422.

## Changed files

- `skills/chart-issues/scripts/door-open.ts` (new, 0a7b2e69): the open checks script. Runs `config`, `pull` (with `pull time:` printed just before), `flaky`, `status` through the worktree's own `src/akrogon.ts`, then due checks and the seed scan, per plan gap decisions 1-9. Reuses `currentRepo`, `seedFiles` and `section`. Each command runs with stdout and stderr on one file in its own process group; due checks get a 15 s timeout that kills the group. Exits 0 once every step ran.
- `skills/chart-issues/SKILL.md` `## Open` (470a5116): the door runs the script once at every open in every mode and judges its output; the pull time, flaky/status, due-check and seed-scan paragraphs now point at the script's output. The decision-check retry stays manual.
- `skills/AREA.md` (470a5116): `door-open.ts` added to the chart-issues `scripts/` list (35 lines).

No test was written or changed by implement. Rule-split had not landed at the fetch, so the Open text stays in SKILL.md.

## Proofs

| Criterion | Proof | Commit | Result |
|---|---|---|---|
| C1 order, pull time, failed pull, unregistered | `akrogon run-check --name door-open-test -- bun test --timeout=120000 ./tests/door-open.test.ts` | 0a7b2e69 tree (same script as head) | 4 pass, 0 fail. `check door-open-test: 0 .../check-door-open-test-1797109632055-2517575.log` |
| C2 due checks | same run | same | pass |
| C3 seed scan | same run | same | pass |
| C4 SKILL.md text | reviewing seat's reading | 470a5116 | not machine-checked |
| C5 real caller contract | `akrogon run-check --name open-live -- sh -c 'cd /home/ivan/Work/infra/akrogon && bun /home/ivan/.akrogon/worktrees/akrogon/check-scripts/skills/chart-issues/scripts/door-open.ts'` | 470a5116 | `check open-live: 0 .../check-open-live-1797109691093-2524308.log`, wall 1.2 s |
| all checks | `akrogon verify` | 470a5116 | `verify leaf 470a5116...: green` (format, typecheck, test 0), wall 242 s |

C5 excerpt (every step printed with its result; the real pull ran against GitHub):

```text
step: config ... exit: 0
step: pull
pull time: 2026-12-12T21:08:10.101Z
$ /usr/bin/bun /home/ivan/.akrogon/worktrees/akrogon/check-scripts/src/akrogon.ts pull
akrogon: 2 open issues pulled
exit: 0
step: flaky ... exit: 0
step: status ... exit: 0
step: due
check: autopilot-lean: ... Due check: `grep -c '"to":"merged"' issues/log.jsonl` ...
$ grep -c '"to":"merged"' issues/log.jsonl
358
exit: 0
check: deferred-triggers: ... Due check: `ls -d /home/ivan/Work/infra/akrogon/issues/closed/*/waiting-seats* 2>/dev/null` ...
exit: 2
unrunnable: <chart>: <bullet>   (one line per bullet with no backticked due check)
step: seeds
none
```

## Deliberate breaks (new test file, plan Red run follow-up)

`akrogon run-check --name deliberate-breaks -- sh <scratch breaks.sh>` on 0a7b2e69, each break applied, the named case run, the file restored with `git checkout` (final `git diff --exit-code` clean). `check deliberate-breaks: 0 .../check-deliberate-breaks-1797109665070-2522357.log` (exit 0 is the wrapper).

- C1 stop after the pull (`process.exit(0)` after `akrogon('pull')`): "open runs every step in order..." fail.
- C1 pull runs in an unregistered repo (`repo === undefined` guard): "open in an unregistered repo..." fail.
- C2 legacy `## Pending steps` dropped: "due checks run each backticked command..." fail.
- C3 fence check removed: "seed scan lists full-form decision headings..." fail.

No kept tests exist for this criterion set, so none could show green or red under the breaks.

## Known limitations

- The due-check timeout case costs 15 s per run, 75 s under the `test` check's `--rerun-each=5`.
- C4 is unverified until the reviewing seat reads it.
- No paid session: no budget applies.
