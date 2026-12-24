# Merged: map

Skipped batch (one consultant return, no relabelling): seat B, address t6ym, session /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-19T19-18-07-817Z_cb08c240-4945-4cc2-b71c-ae919031d737.jsonl, collected 2026-12-19T19:23Z. Returns: slots/map-B.md, A's note slots/map-A.md.

## Points

1. [A, B] Cause: `statusCommand` resolves `current` (src/status.ts:853) but uses it only to decide scanning; the board loop reads `waitingCharts` for every registered repo (src/status.ts:966-970) and the run footer groups every listed run (src/status.ts:991-994).
2. [A, B] `--charts` shares the board loop and the run footer; its rows are already local, its run footer is not. Both text views get the same selection.
3. [A, B] One predicate, `current === null || name === current.name`, applied to registered entries before scanning and to the text run list before the "any run waits" test. Rejected: hide rows after lookup (still reads foreign charts, so a foreign read error can break local status; a foreign wait still prints a stray header).
4. [B] A selected board is a scan, never a nullable scan: iterate the selected scans (each carries name and root, failed ones too), so "not selected" and "failed" cannot be confused. A: same effect by scanning every selected entry. Detail for the plan.
5. [A, B] A failed local scan keeps its `waiting steps:` line, its unreadable line and exit 1.
6. [B] `lineRuns` and `lineText` stay cwd-independent; visibility belongs to status. The scheduler's own reads (src/admission.ts:219-248) are untouched.
7. [A, B] `--json` keeps `current = null` and its own run text; a foreign-only wait still shows in `--json` from inside a repo.
8. [A, B] "Here" is the existing Git common-directory match (src/config.ts:361); no match means every repo; ambiguous or malformed registrations stay errors. No path-prefix test.
9. [A, B] Output is filtered, access is not: readiness keeps reading inputs held in other repos (src/readiness.ts:97-117); unreadable, Failed, Missing, Closing, stopped and parked lines already come from selected scans.
10. [A, B] Machine lines stay: `Listener:`, `deploy failed:`.
11. [A, B] Separate rules left alone: `--reports` (local seeds, global owner lookup), `status <slug>`, prune retention.
12. [A, B] Docs to correct: docs/reference/commands.md:44, docs/guide/02-set-up-a-repo.md:112, docs/guide/09-lifecycle.md:176-178, docs/reference/checks.md:20. State that the all-repo view is plain status outside a registered repo.
13. [A, B] Proof by extending tests/status.test.ts: the two-fixture waiting test gains inside calls (each root sees only its own steps and pause; from `/` both); the run-line test keeps its multi-repo assertions on an outside call and adds inside calls (foreign-only wait prints no run line in plain or `--charts`; with local waiters only local holders and waiters show).
14. [B] Proof that selection precedes reads: a foreign repo whose chart file cannot be read leaves local status green.
15. [B] Proof that `--json` from inside a repo still shows a foreign-only wait.
16. [A, B] Fixture data only; no real repo identities in any record.

## A's leaning

Carry all points. Destination: plain `akrogon status` and `--charts`, run inside a registered repo, show only that repo's work (leaf table, `waiting steps:` line, run-line block); other repos appear only outside a registered repo or in `--json`; machine lines stay.

## Not carried

- none

## Open questions

- none

## Where positions differ

- Point 4 representation (B: iterate selected scans; A: scan every selected entry). Same behaviour; left to the plan.

## map-rebuttal, 2026-12-19

Skipped rebuttal batch (one consultant): seat B, address t6ym, session /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-19T19-18-07-817Z_cb08c240-4945-4cc2-b71c-ae919031d737.jsonl, collected 2026-12-19T19:24Z. Return: slots/map-rebuttal-B.md.

- B on points 2, 9, 11 and the leaning: "other repos appear only outside" reads as name redaction, but a local Missing line may name another holder and `--reports` names remote owners; `--charts` prints no leaf rows or waiting steps. Outcome: carried. Destination reworded: inside a registered repo, plain status shows only its board and waiting steps, `--charts` only its chart table, and both show a run line only when a local run waits, listing only local runs; machine lines stay; outside, both cover every repo; `--json` stays global.
- B on point 8: a matching checkout without issues/config.yaml is skipped (null when no other match), a present but malformed matching config throws (src/config.ts:298-309, 361-371). Outcome: carried as the stated distinction; resolution unchanged.
- B on points 5 and 13: the failed-scan outcome had no proof. Outcome: carried: the invalid-readiness case (tests/status.test.ts:902-919) gains a local live waiting step and asserts its name beside the existing path and exit 1.
