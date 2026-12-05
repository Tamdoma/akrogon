# Framework test weight, slot B

Paths are in the framework repo unless they start with `akrogon/`. Numbers: `issues/verify-runs.jsonl` and `issues/merge-attempts.jsonl`, read 2026-12-05.

## 1. Where time and red go

- F1. Merge verify takes about 11 minutes: median 650 s on 2026-12-04 (n=14), after the lean-tests merges. In the eight green logs since: cheap 35 s, core 582-643 s.
- F2. One script sets that time. Core wall equals `test:emdash-conversion` in 8 of 8 logs (667 tests, 59 files, already `--parallel=4`, `package.json:66`). Next: `test:satellite-network` 362 s, `test:meta-content-coverage:unit` 250 s, `test:emdash-kit` 238 s. The top 10 of 172 scripts hold 63% of script seconds.
- F3. Merge verify is 83% of recorded check time since 2026-11-23 (38.2 h against 7.9 h for leaf `cheap`, median 27 s).
- F4. Red, 2026-11-23 to 12-03, before the lean-tests merges: first run red 48.8% (117 of 240), green after rerun 22.5%, final red 26.2%. After, 12-04 to 12-05: 7 of 18 first red, 1 final red. Too few to call.
- F5. No test dominates red. Rescued runs name 48 tests, the top one in 8 of 54 runs. Final-red runs name 329 tests, the top one in 6.
- F6. A rerun costs about 56 s (697 s against 641 s). A final red costs a repair round plus another full run: 268 merge verifies for 173 merges, 1.55 per merged leaf.

## 2. Is the full suite at merge necessary

Sources split.

- Selected set per change, full run after merge or per batch: Anthropic, Malhotra, 2026-09-14 ("not every test runs on every PR"); Anthropic source control, 2026-10-13 (post-merge testing, automated bisect and revert); CircleCI, 2026-10-27 (full suite on main); Mergify, Danjou, 2026-07-13 ("Ten passing changes do not need ten CI runs").
- Full suite in the merge queue: Crawshaw, 2026-06-07 ("run all the tests in the merge queue"); two small agent-tool repos, 2026-10 and 2026-11.
- Browsers: Playwright docs reuse one browser per worker and advise one worker in CI.

My read: keep the full run. Selection needs a dependency map, which the operator rejected (`issues/chart/verify-speed/CHART.md:16`). The cost is one slow script and one run per leaf.

## 3. lean-tests coverage

- Landed: 11 of 22 leaves merged, 6 stopped, 5 not started (`akrogon status`). Case audits cut 292 of 3,294 cases and barely moved wall time (`issues/chart/lean-tests/slots/reopen-cut-merged.md:11`).
- Decided, not handed off: one leaf splits `test:emdash-conversion` and `test:satellite-network` toward 6 minutes (`forks/cut-rule.md:49`, `CHART.md:36`). Only this shortens the run.
- Decided: browser, server and build tests run serially inside a run (`forks/flaky.md:25`).
- Not mentioned: browser reuse across cases.
- Dropped: a job limit (`slots/map-merged.md:109`). akrogon has no cross-repo run limit (`akrogon/src/admission.ts:337-342`), and the framework config has no `full` key, so its runs do not queue.
- Not mentioned: one full run per batch. verify-speed took it (`verify-speed/CHART.md:4`). akrogon deleted batching on 2026-10-19 (commit 6e7a33ff), and no attempt has had members since.
- Rejected: affected-test selection (`CHART.md:5`).

## 4. Effect of this chart

- F7. It does not touch merge verify. Low confidence: it removes worker test runs during implement, which no record measures.
- F8. Conflict. lean-tests waits for "subagents removed, leaves split smaller" (`forks/cut-rule.md:47`). This chart keeps client repos on subagents (`akrogon/issues/chart/solo-leaf-implement/CHART.md:28`), the framework config still says `implement: subagents` (`issues/config.yaml:9`), and it adds no leaf-size rule (`CHART.md:29`). Merging this chart leaves the wait unmet until the operator flips the framework key or releases the hold.
- F9. Smaller leaves mean more merges, each paying 11 minutes times 1.55. Without the split leaf, and batching once final red is low, smaller leaves raise total test time.
