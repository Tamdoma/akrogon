# skills area

## Commands

- `bun src/akrogon.ts install` links workflows into configured harnesses.
- `bun test ./tests/install.test.ts` checks installation and conflicting paths.
- `bun test ./tests/phase.test.ts` checks the phase command used for handoffs.

## Key files

- `skills/chart-issues/SKILL.md` runs the chart door — signposts round, Charting modes (No autopilot, Semi-autopilot, Full autopilot) and Build routes (Direct, Lifecycle), drain, take and handoff; `assets/` holds `shapes.md` (chart records), `questions.md` (round shape and consultant exchange), `standing-design.md` and the step files `autopilot.md` and `handover.md`; `scripts/` holds `chart-usage.ts`, `door-reset.ts` (the handover reset, started with `hc run --bg`), `relabel.ts` (renames a batch of returns to fresh random labels, key first, before slot A reads any of them) and `transcript.ts` (a terminal's transcript path).
- `skills/init-akrogon/SKILL.md` proposes checks, grounding and repository setup.
- `skills/implement-issue/SKILL.md` runs implementation and repair passes.
- `skills/implement-issue/worker-protocol.md` defines worker scope and returns.
- `skills/check-issue/SKILL.md` defines review evidence and Fix/Nit verdicts, and `repair.md` beside it the repair and re-check rules.
- `skills/learn-issues/SKILL.md` triages active lessons not yet retired by a leaf: removes stopped lines, prepares operator-approved transfers, files checkable ones through seed-issue, prints seed lines for removal of a check that refused valid work.
- `skills/lesson-rule.md` holds the shared rule every lesson write site follows; a file shared by several skills is reached through a link file inside each skill folder, never through `../`.
- `skills/lifecycle-rules.md` holds once the rules plan-issue, implement-issue and check-issue share, read also by the chart door: grant reuse and paid sessions, `.env` handling and the producer key save, kept command output, unattended commands, and the red-check judgment; each skill reaches it through a `lifecycle-rules.md` link inside its own folder and names its own record file, command forms and seat-only clauses beside the link.
- `skills/mine-issues/SKILL.md` mines the work since the last extraction, or an operator-named window, into post materials and a source list under the state home's `materials/<repository>/`, removing only the client's identity; operator-invoked, it writes no post and edits no repository.
- `skills/prune-issues/SKILL.md` runs the records cut: the `akrogon prune` dry run, the records newer than the last mining extraction and the lessons whose history points into the cut, the operator's run-or-waive answer for `/mine-issues` and `/learn-issues`, then `--apply`. Operator-invoked only.
- `skills/watch-issues/SKILL.md` runs the operator-started timer watch; `scripts/` holds the watch step scripts `timer.ts`, `start.ts`, `stop.ts` and `tick.ts`, `scripts/observe.ts` reads pause state and, only when unpaused, the inventory of hc seats (status per recorded address and labels, log path from `src/transcript.ts`), `scripts/log-tail.ts` summarizes a seat's session log, `scripts/consults.ts` holds the consult case folders and signature gate, and `consultant-brief.md` is the brief template the watch fills for its consultant.

## Non-obvious patterns

- Skills guide agents; the command owns phase changes, counters and dispatch.
- Leaf artifacts go to the registered checkout, code to the leaf worktree.
- Implementation mode selects inline work, bounded workers or a serial-solo run; under `implement: inline`, `plan.synthesis` is a test step with a short `plan.md` (gap decisions, proof forms, red command, no implementation steps), A's session is reset before `implement` and A builds with read-only helpers only, and initial `check.review` runs B alone; delegated mode runs each plan wave whole, up to 3 independent units at once, each in its own worktree with results cherry-picked onto the lane, while a serial-solo run — every wave holding exactly one unit, whatever the reason — has A implement the leaf itself in wave order with no workers, sub-briefs or worker worktrees, and its repair passes keep delegating.
- Worker returns include targeted-test evidence; A refreshes the leaf branch onto current main, then runs criterion proof plus `akrogon verify` before review, with `merge_checks` only at merge, except a `check.fix` pass after a red merge ending reruns the reproducing command of the rejected run.
- Lifecycle seats send no questions and pause for nothing; a human-only blocker is recorded and the pass ends with `failed`; a review finding that needs operator access goes under `Operator actions` by the check-issue rule, never as a Fix.
- `.env`/`.env.*` are never opened, printed or written by a tool. The `Missing:` lines of `akrogon status <slug>` cover declared readiness inputs. Declared checks and live operations consume values only inside a process that reads them itself from akrogon's declared names, never naming an env file path on the command line, printing results, never values. See `skills/lifecycle-rules.md` for the stop when a required variable is undeclared.
- A red test or check with no cause in the leaf's diff gets one same-command retry; a green retry is `inconsistent` and a red one keeps the repair path; plans pick each criterion's proof in standing-design's proof order (a recorded run first, then a kept small test, a step in one, a new small test file last; a kept case, step or assertion needs a keep reason; fixed bugs get no new test, case or step by default) alongside `checks`, adding no `merge_checks` requirement at all and no whole-suite requirement the brief does not name; a brief-named whole-suite run is proven only by the leaf's `akrogon verify` receipt, a `merge_checks` run, merge-suite timing or before/after full-suite pair never runs in the seat, and a land-run reading is the door's after land. See `skills/lifecycle-rules.md`.

## See also

- `skills/implement-issue/brief-template.md` gives the eight-section worker sub-brief.
- `src/routing.ts` defines legal phases, required slots and next destinations.
- `docs/reference-index.md` links the other repository areas.
