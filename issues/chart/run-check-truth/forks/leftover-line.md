# Leftover line: what run-check says when its stop ends processes (#171)

## Question

A held run-check runs its command in its own process box and empties the box when the command ends. A window started with `setsid -f` was ended that way on 2026-11-07, and run-check printed "0" with no word about it. This round settles what run-check tells the seat.

### 1 · When the command leaves processes behind, should run-check say so, fail, or let them live?

The box is a systemd scope; run-check stops it after the command exits (src/run-check.ts:536-541, src/scope.ts:119-128). Reproduced 2026-12-06: `sh -c 'setsid -f sleep 611'` exit 0, no line, sleep gone. Three real test files under run-check left nothing in the box (A's probe), so a line would not fire on ordinary runs.

Research: better-than-training · f7ae65e3 (why runs are boxed), src/admission.ts:389-395 (the record stays while the box holds a process), probes by A, B, C, D on 2026-12-06 · the box is relied on by stop-run, the repo line and RAM folder release, so letting children live is out · it ruled out 1c.

- **1a (recommended)** when the box still held processes at command exit and the command exited 0, print one line before the `check` line naming the pids and names and saying run-check stopped the box; exit code and kept log unchanged. Plus one sentence in skills/lifecycle-rules.md: what stays in the box ends with the run; start what must outlive it outside run-check.
- **1b** exit non-zero when anything was left. Cost: suites that leave a draining helper turn red.
- **1c** let detached children live. Cost: records never end, the repo line stays held, RAM folders are never freed.
- **1d** text only. Cost: `herdrapp` hides its `setsid -f`, so only run-check can see it.

How to choose: 1a is the only option that tells the truth without false reds.

Pitfalls avoided: claiming kills it cannot prove (removed by sampling before the stop and wording it as "still in the box at exit, box stopped"); noise after a stop-run or crash (removed by printing on exit 0 only); a name with a newline breaking the line (removed by escaping control characters); a flaky proof that sees `setsid` instead of `sleep` (removed by a readiness handshake waiting for `sleep` in the criterion).

Reply `1a`, or a free-text answer.

Challenge check
B first wanted the line for every verify and land run; withdrawn after the rebuttal. D wanted no pid list; the final shape keeps the list as evidence, escaped, and words the line as a sample, not a kill. C showed stop-run leaves children for up to 5 s, so the line prints on exit 0 only.

### Carries

- Locks: signposts 3a, 6a; consolidation row #171 (age is no close reason).

## Findings

- Map and exchanges as in forks/stdin.md `## Findings`; merged `## F3`; final shape items 8-10.
- Noise probe, A, 2026-12-06: `bun test` of tests/config.test.ts, tests/run-check.test.ts, tests/docs-links.test.ts under run-check, `cgroup.procs` read after the test: only the probe's own sh and cat. Logs: direct/check-noise-*.log. Limits: three files, no browser.

## Taken

A's pick under semi-autopilot, 2026-12-06: 1a. Not operator words.

Decided by: signpost 3a (real harm, lesson LESSONS.md:38, existing code point; text alone cannot reach a hidden detach) and the evidence (noise probe).

Binding shape: slots/final-shape.md items 6, 8, 9 and 10 verbatim (item 6 is the text leaf's sentence).

Rejected: 1b (false reds), 1c (breaks records, line and folders), 1d (cannot reach a hidden detach), a line for verify and land (their reaping is intended cleanup and their output is read by tests other leaves own).

Standing dissent: none after the re-check.

Chosen drawing (1a):

```
command exits 0 -> box sampled
  empty  -> check <name>: 0 <log>
  held   -> "scope still held: 812 sleep; stopped"
            check <name>: 0 <log>
```
