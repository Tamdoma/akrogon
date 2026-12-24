# Implementation report: short-maps

## Base, head, refreshes

- Base (`AKROGON_BASE` from `akrogon config`): `d71f9412dc0aead015e0017bf549d0e60873f949`
- Committed head: `5c745711ec2c0520a690dba9f68fe23c7688a8e0` (`docs: rewrite area maps as short pointers`)
- Planning commit already on the branch: `d8984e4f31d502b5c7490ca2874feada8489e5f4` (drops the `src/AREA.md` half of the `(script)` assertion in `tests/docs-links.test.ts`, with its `Test-Change:` trailer)
- Refresh before the first step: fetched `origin`, rebased with `--no-rerere-autoupdate` onto `origin/main`. No move: prior base and new base both `d71f9412`, prior head and new head both `d8984e4f`.
- Refresh at implement end, after committing: fetched `origin`, rebased with `--no-rerere-autoupdate` onto `origin/main`. No move: prior base and new base both `d71f9412`, prior head and new head both `5c745711`.

## Changed files and reasons

- `src/AREA.md`: rewritten from 33,477 bytes of joined behavior lines to short pointers (2,054 bytes), including the previously omitted `src/run-check.ts` and `src/status.ts`. Four sections kept.
- `tests/AREA.md`: rewritten from 15,201 bytes to short pointers (1,413 bytes). Commit carries `Test-Change: tests/AREA.md ...` (brief criterion 1, rules moved to checks.md).
- `skills/AREA.md`: rewritten from 7,120 bytes to short pointers (1,687 bytes), keeping the short `revisit-issues` pointer and the `scripts/observe.ts` watch line without `akrogon status` on it.
- `docs/reference-index.md`: one short line per area, no counts, no behavior (349 bytes). The Documentation line links `reference/where-things-go.md` for pictures.
- `docs/reference/checks.md`: new `## Writing tests` section holding the test-writing rules moved from `tests/AREA.md`; the tests map points there.

No code change, no new test, no skill text change (docs-check owns skill text and the affected-docs rule).

## Criterion 2 ledger

Sizes before: `src/AREA.md` 33,477 bytes, `tests/AREA.md` 15,201 bytes, `skills/AREA.md` 7,120 bytes, `docs/reference-index.md` 801 bytes, each at 40 lines (index 8 lines).

### Moved: fact removed from the map, held at the named place

One fact cluster was textually moved in this diff. Every other entry below was already held at its named place before this leaf; the map line that duplicated it was dropped.

Moved in this diff:

- Test-writing rules from `tests/AREA.md` Non-obvious patterns (wait on an event and never on a fixed sleep or a shorter window, bounded by `WAIT_MS`; a shared marker published by write-then-rename and read by content via `readMarker`, never by existence; host-wide names carrying the pid or a random id; `test.serial` for shared state under concurrent `bunfig.toml` runs; clean up what a test starts, its fixture stops it) -> new place `docs/reference/checks.md` `## Writing tests`, with code in `tests/helpers.ts`, `tests/hc-fixture.ts` and `tests/isolation.ts`.

Already held at the named place:

`src/AREA.md` Commands:

- `run-check` capture pair, `merge_checks` refusal, `bun test` path refusal, failed-leaf refusal, session-bus cut, `AKROGON_EVIDENCE`, run-root removal -> `docs/reference/checks.md` (`## Keep output with akrogon run-check`), `docs/reference/commands.md` rows for `run-check`, `verify`, `stop-run`, code `src/run-check.ts`, `src/admission.ts`, `src/stop-run.ts`.
- `verify` fresh checkout, scope order, pass services, live-pass join, `stop-run` -> `docs/reference/checks.md` (`## Prove a commit with akrogon verify`), `docs/reference/commands.md` rows for `verify`, `verify-pass`, `stop-run`, code `src/verify.ts`, `src/verify-pass.ts`.
- `guard ancestors|own-modules`, `bun run typecheck`, `bun test ./tests/phase.test.ts` -> `docs/reference/checks.md` (`## akrogon guard`), `docs/reference/commands.md` `guard` row, `package.json` scripts, `tests/phase.test.ts`.
- `close`, `config`, `log`, plain `status` closing lines and `waiting steps:` line -> `docs/reference/commands.md` rows for `close`, `config`, `log`, `status`, code `src/status.ts`, `src/waiting.ts`, `src/evidence.ts`.

`src/AREA.md` Key files:

- CLI dispatch, hidden verbs, relocation -> code `src/akrogon.ts`; `install` link plan, `deployStage` link refresh -> `docs/reference/commands.md` `install` row, `docs/reference/releases-and-updates.md` (`## Release and checkout`, `## What starts a deploy`), code `src/install.ts`, `src/self-update.ts`.
- State-home move, release build and `current` flip, deploy record, rollback -> `docs/reference/releases-and-updates.md` (`## Release and checkout`, `## Rollback`), `docs/reference/roll-back-a-release.md`, code `src/state-home.ts`, `src/release.ts`, `src/rollback.ts`.
- Self-update record-commit push and checkout move -> `docs/reference/releases-and-updates.md` (`## How checkouts follow main`), code `src/self-update.ts`, `src/sync.ts`.
- `preflight`, config schemas and seat overrides, `init` allowlist block, readiness gaps -> `docs/reference/commands.md` rows for `preflight`, `config`, `init`, `docs/reference/files.md` (`.gitignore` block paragraph), code `src/preflight.ts`, `src/config.ts`, `src/init.ts`, `src/readiness.ts`, `src/record-allowlist.ts`.
- `prune` dry run, `--apply` gates, allowlist adoption, owner and chart deletions, ledger trims, state-home report -> `docs/reference/commands.md` `prune` row, `docs/reference/files.md` (Repo records paragraph on trims), code `src/prune.ts`, `src/sync.ts` (`integrate`).
- `mergedSlugs` readers (`unmergedDeps`, merge wake set, unpark stranded check, status dependency labels, `direct` name reservation) -> code `src/log.ts`, `src/turn.ts`, `src/next.ts`, `src/park.ts`, `src/status.ts`, `src/direct.ts`.
- Phase aggregation, `requiredSlots` and `leafRoute`, merge-leaf phase refusals, `commitMove` finally sweep, abandoned-capture refusal -> `docs/reference/state-and-phases.md` (`## How a phase moves`, State fields), `docs/reference/checks.md` (run-check capture paragraph), code `src/phase.ts`, `src/routing.ts`.
- Shell helpers and `DISCOVERY_DEADLINE_MS` -> code `src/shell.ts`, `src/hc.ts`.
- Rescue-seed filer, destination routing, `--since` window -> `docs/reference/files.md` (`## Flaky report`, rescue child paragraph), code `src/rescue-seeds.ts`, `src/flaky.ts`, `src/pull.ts`.
- `land` command, `mergeTurn` launch, `merge_exit` exits, broadcast pending, main-red cover at land -> `docs/reference/commands.md` `land` row, `docs/reference/state-and-phases.md` (`merge_exit`, `batch`, `broadcast` records), `docs/reference/checks.md` (main-red cover, leg deadlines), code `src/land.ts`, `src/deadline.ts`.
- Timing schema and report forms, cohort gate, `--flow`, `--suite`, scoreboard rates -> `docs/reference/files.md` (`## Timing report`), `docs/reference/commands.md` rows for `timing`, `scoreboard`, code `src/timing.ts`, `src/timing-report.ts`, `src/scoreboard.ts`.
- Verify receipt fields (`failures`, `timeouts`, `durations`, `attempt`, `patch_base`, `patch_id`, `test_files`, `test_lines`, `ms`, `tests_run`, `scripts`, `script_count`), receipt reuse and `requireGreenReceipt`, known-red and main-red cover, rescue filing after a merge-scope verdict -> `docs/reference/files.md` (`verify-runs.jsonl` row), `docs/reference/checks.md` (`## Prove a commit`, `## Known red`, `## Leg deadlines in a land attempt`), code `src/verify.ts`, `src/verify-pass.ts`, `src/flaky.ts`.
- hc calls and session discovery, notice file contract, seat start and scope probe, transcript records, listener -> `docs/reference/commands.md` rows for `seat`, `listen`, `notice`, code `src/hc.ts`, `src/notice.ts`, `src/seat.ts`, `src/transcript.ts`, `src/listen.ts`.
- Admission records, waiting line for `full` runs and land hold, `callerScope` -> `docs/reference/checks.md` (`## What runs where`, waiting paragraph), code `src/admission.ts`.
- Run-folder claim and reclaim, slice and run-unit naming, `AKROGON_RUN_SLICE` seam, stop and scope stops -> `docs/reference/commands.md` rows for `stop`, `stop-run`, code `src/run-folder.ts`, `src/scope.ts`, `src/stop-run.ts`, `src/stop.ts`, `src/reconcile.ts`.
- `direct` and `direct-drop` creation, seat checks, rerun rewrite, refusal shapes -> `docs/reference/commands.md` rows for `direct`, `direct-drop`, code `src/direct.ts`.
- Tool-cgroup entry files, relocation, sweep and deferred kill helper -> code `src/tool-cgroup.ts`, `src/seat.ts`; kill ledger rows in `docs/reference/files.md` (`timings-kill.jsonl` row).
- Log location across plain files and `evidence.tar.zst`, owner completion sweep, owner `.lock` -> `docs/reference/checks.md` (`## Read a log`), `docs/reference/files.md` (`closed/` row, `<owner>/.lock` row), code `src/evidence.ts`, `src/log.ts`, `src/pack.ts`, `src/flock.ts`.
- Reconcile removals, vetoes, kept reports -> `docs/reference/commands.md` `leftovers` row, code `src/reconcile.ts`, `src/status.ts` (`Kept:` lines).

`src/AREA.md` Non-obvious patterns:

- Repository identity from registration and shared Git directory; external retries warn once with last-failure context -> code `src/config.ts`, `src/shell.ts`.
- Phase-move gates (dirty worktree, `issues/` on the branch, empty branch at review, abandoned captures, `failed` recovery skips) -> `docs/reference/state-and-phases.md` (`## How a phase moves`), `docs/reference/checks.md` (`## Test-change refusals`, capture paragraph), `docs/reference/files.md` (`cleared-<run>.md` row).
- Foreign leaves, `prompted`, `attempts`, `lost`, `errored` counting and failure limits; live run-check suppressing loss counting -> `docs/reference/state-and-phases.md` (State fields `prompted`, `attempts`, `lost`, `errored`), code `src/next.ts`, `src/turn.ts`, `src/status.ts`.
- Capacity and reconcile vetoes reading live hc terminals; old pane-id refusal -> `docs/reference/limits.md` (`max_active` bullet), `docs/reference/state-and-phases.md` (`seat` field), code `src/hc.ts`, `src/reconcile.ts`.
- Verify receipt append-then-rewrite, reuse by tree and exact command set -> `docs/reference/checks.md` (`## Prove a commit`), code `src/verify.ts`.
- `setup` composition into printed checks, marker file, busy hold, failed-setup retry -> `docs/reference/checks.md` (`## What runs where`, `setup` paragraphs), code `src/config.ts`, `src/next.ts`, `src/batch.ts`.
- First-allocation leftover replacement and refusals, worktree `.env` -> code `src/next.ts` (`resetLeafBranch`), `src/reconcile.ts` (`worktreeRemovable`), `docs/reference/state-and-phases.md` (`env_names`, `env_generation` fields).
- `buildStack` owner record, restack, retired-lesson fixup refusal at land gates -> code `src/batch.ts`, `src/land.ts`; `batch` record shape in `docs/reference/state-and-phases.md`. The open lesson at `learnings/LESSONS.md` line 17 stays; this leaf does not retire it.
- `requireTestChangeCitations`, `frozen` drift record, `reset` record and handoff reset -> `docs/reference/checks.md` (`## Test-change refusals`), `docs/reference/state-and-phases.md` (`frozen`, `frozen_cited`, `reset` fields and reset paragraph), code `src/phase.ts`.

`tests/AREA.md` Commands and Key files:

| Base line | Subject | Sources |
|---|---|---|
| 5 | Suite root | `bunfig.toml` |
| 6 | Boxed suite | `package.json` |
| 7 | Phase transitions | `tests/phase.test.ts` |
| 11 | Fixture identity and handoff races | `tests/helpers.ts`, `tests/deploy-fixture.ts`, `tests/phase.test.ts`, `tests/fixture-repo-identity.test.ts` |
| 12 | Process isolation and full-suite guard | `tests/isolation.ts`, `bunfig.toml` |
| 13 | Core fixtures, notices and tier sessions | `tests/hc-fixture.ts`, `tests/stand-in.sh`, `tests/fake-herdr-app.ts`, `tests/hc-shim.sh`, `tests/notices.test.ts`, `tests/hc-*.test.ts`, `tests/e2e/brake.e2e.ts`, `tests/e2e/door-reads.e2e.ts`, `tests/e2e/consultant-launch.e2e.ts`, `tests/e2e/codex-placement.e2e.ts`, `tests/e2e/tier.ts`, `tests/e2e/watch-tier.ts`, `tests/e2e/window.e2e.ts`, `tests/e2e/kinds.e2e.ts` |
| 14 | Door exchange and seat reset | `tests/door-exchange.test.ts`, `tests/door-reset.test.ts`, `skills/chart-issues/scripts/exchange.ts`, `tests/door-agent.ts`, `tests/seat-reset.test.ts`, `tests/seat-reset.sh`, `tests/e2e/seat-reset.e2e.ts` |
| 15 | Direct creation and removal | `tests/direct-create.test.ts`, `tests/direct-drop.test.ts` |
| 16 | Direct seats, capacity and command syntax | `tests/direct-seats.test.ts`, `tests/direct-active.test.ts`, `tests/command-reference.test.ts`, `docs/reference/commands.md` |
| 17 | Links, anchors and pictures | `tests/docs-links.test.ts`, `tests/docs-pictures.test.ts` |
| 18 | Watch scripts, live tiers and checkout guards | `tests/watch-issues-scripts.test.ts`, `tests/hc-observe.test.ts`, `tests/watch-timer.test.ts`, `tests/fixtures/watch-agent.sh`, `tests/fixtures/watch-hook.sh`, `tests/e2e/watch-stop.e2e.ts`, `tests/e2e/watch-live.e2e.ts`, `tests/e2e/watch-tier.ts`, `tests/e2e/watch-consults.e2e.ts`, `tests/e2e/watch-consults-body.ts`, `tests/guard.test.ts` |
| 19 | Run admission, units and deadlines | `tests/run-permit.test.ts`, `tests/run-units.test.ts` |
| 20 | Verification, rescue filing and receipts | `tests/verify.test.ts`, `tests/fake-gh-issues.ts`, `tests/receipt-gates.test.ts` |
| 21 | Session discovery, notice routing and capacity | `tests/session-routing.test.ts`, `tests/session-reads.test.ts` |
| 22 | First allocation | `tests/first-allocation.test.ts` |
| 23 | Setup, busy checks, slices and stopping | `tests/setup-dispatch.test.ts`, `tests/setup-busy.test.ts`, `tests/setup-fixture.ts`, `tests/leaf-slices.test.ts`, `tests/fake-systemctl.ts`, `tests/leaf-stop.test.ts` |
| 24 | Merge records and broadcast handoff | `tests/merge-attempts.test.ts`, `tests/green-merge.test.ts` |
| 25 | Timing, scoreboard, pause and log output | `tests/timing.test.ts`, `tests/timing-report.test.ts`, `tests/scoreboard.test.ts`, `tests/pause-status.test.ts`, `tests/log-reader.test.ts` |
| 26 | Retired commands | `tests/hold-retired.test.ts` |
| 27 | Record pruning | `tests/prune.test.ts` |
| 28 | Capture, completion, allowlist and reconciliation | `tests/durable-capture.test.ts`, `tests/abandoned-capture.test.ts`, `tests/owner-completion.test.ts`, `tests/record-allowlist.test.ts`, `tests/reconcile.test.ts` |
| 29 | Deploy order, herdr exclusion and rollback | `tests/deploy-shapes.test.ts`, `tests/rollback.test.ts`, `docs/reference/roll-back-a-release.md` |

`tests/AREA.md` Non-obvious patterns:

- CLI fixture isolation, per-fixture repo identity, registered temp sweep, fixture stops what a test starts -> moved to `docs/reference/checks.md` `## Writing tests` (clean-up bullet), code `tests/helpers.ts`, `tests/isolation.ts`, `tests/fixture-repo-identity.test.ts`.
- Concurrent files, `test.serial`, 120 s timeout, `WAIT_MS` -> moved to `docs/reference/checks.md` `## Writing tests`, code `bunfig.toml`, `tests/helpers.ts`, and the `test` check command printed by `akrogon config`.
- Wait-on-event, marker publication, host-wide names -> moved to `docs/reference/checks.md` `## Writing tests`, code `tests/helpers.ts`, `tests/hc-fixture.ts`.

`skills/AREA.md` Commands and Key files:

| Base line | Subject | Sources |
|---|---|---|
| 5 | Install links | `docs/reference/commands.md`, `src/install.ts` |
| 6 | Installation conflicts | `tests/install.test.ts` |
| 7 | Phase handoffs | `tests/phase.test.ts` |
| 11 | Chart door and consultants | `skills/chart-issues/SKILL.md`, `skills/chart-issues/assets/shapes.md`, `skills/chart-issues/assets/questions.md`, `skills/chart-issues/assets/standing-design.md`, `skills/chart-issues/assets/round.md`, `skills/chart-issues/assets/handoff.md`, `skills/chart-issues/assets/autopilot.md`, `skills/chart-issues/assets/handover.md`, `skills/chart-issues/scripts/chart-usage.ts`, `skills/chart-issues/scripts/door-open.ts`, `skills/chart-issues/scripts/door-reset.ts`, `skills/chart-issues/scripts/exchange.ts`, `skills/chart-issues/scripts/input-records.ts`, `skills/chart-issues/scripts/relabel.ts`, `skills/chart-issues/scripts/transcript.ts` |
| 12 | Revisit reports | `skills/revisit-issues/SKILL.md`, `skills/chart-check.md` |
| 13 | Repository setup | `skills/init-akrogon/SKILL.md` |
| 14 | Planning | `skills/plan-issue/SKILL.md` |
| 15 | Implementation | `skills/implement-issue/SKILL.md` |
| 16 | Review and repair | `skills/check-issue/SKILL.md`, `skills/check-issue/repair.md` |
| 17 | Merge | `skills/merge-issue/SKILL.md` |
| 18 | Issue intake | `skills/seed-issue/SKILL.md` |
| 19 | Broadcast | `skills/broadcast-issue/SKILL.md`, `skills/broadcast-issue/scripts/discord-send.ts` |
| 20 | Lesson triage | `skills/learn-issues/SKILL.md` |
| 21 | Shared lesson rules | `skills/lesson-rule.md`, `tests/docs-links.test.ts` |
| 22 | Shared lifecycle rules | `skills/lifecycle-rules.md`, `tests/docs-links.test.ts` |
| 23 | Mining | `skills/mine-issues/SKILL.md` |
| 24 | Pruning | `skills/prune-issues/SKILL.md` |
| 25 | Timer watch and consults | `skills/watch-issues/SKILL.md`, `skills/watch-issues/scripts/timer.ts`, `skills/watch-issues/scripts/start.ts`, `skills/watch-issues/scripts/stop.ts`, `skills/watch-issues/scripts/tick.ts`, `skills/watch-issues/scripts/observe.ts`, `src/transcript.ts`, `skills/watch-issues/scripts/log-tail.ts`, `skills/watch-issues/scripts/consults.ts`, `skills/watch-issues/consultant-brief.md` |

`skills/AREA.md` Non-obvious patterns:

- Skills guide agents, the command owns phase changes -> `docs/reference/state-and-phases.md` (Phases table, `## How a phase moves`), `docs/reference/skills.md` intro, code `src/routing.ts`, `src/phase.ts`.
- Leaf artifacts in the registered checkout, code in the leaf worktree -> `docs/reference/files.md` (Layout, Leaf folder records, Saving records).
- One implement mode, session reset, A alone with read-only helpers, B alone at initial review -> `skills/implement-issue/SKILL.md`, `skills/check-issue/SKILL.md`, `docs/reference/state-and-phases.md` (`reset` record).
- Refresh then criterion proof plus `akrogon verify`, `merge_checks` only at merge, red-merge reproducing rerun -> `skills/implement-issue/SKILL.md`, `docs/reference/checks.md` (`## Prove a commit`).
- No questions from lifecycle seats, human-only blocker ending in `failed`, operator-only findings under `Operator actions` -> `skills/lifecycle-rules.md`, `skills/check-issue/SKILL.md`.
- `.env` never opened by a tool, `Missing:` lines, declared-name consumption -> `skills/lifecycle-rules.md` (`## Environment files and producer keys`).
- Red retry and known-red judgment, proof order with keep reasons, no `merge_checks` added by a plan -> `skills/lifecycle-rules.md` (`## Red check with no cause in the leaf's diff`), `skills/plan-issue/SKILL.md`, `skills/chart-issues/assets/standing-design.md`.

See also in the base maps

- `src/AREA.md:40` points to `docs/reference-index.md` for the other areas and `tests/helpers.ts` for isolated registered repositories.
- `tests/AREA.md:39` points to `src/shell.ts` for command results and failure context. Line 40 points to `docs/reference-index.md`.
- `skills/AREA.md:39` points to `src/routing.ts` for phases, slots and destinations. Line 40 points to `docs/reference-index.md`.

`docs/reference-index.md`:

- Prompt delivery, repo-session and direct-seat session sentences on the Command line -> `docs/reference/commands.md` (`seat`, `direct` rows), code `src/next.ts`, `src/direct.ts`.
- Tests and Skills one-line summaries -> `tests/AREA.md`, `skills/AREA.md` pointers kept in the new index.
- Documentation home and where-things-go sentence -> `docs/README.md`, `docs/reference/where-things-go.md`.
- Issue records and Learnings lines -> `issues/`, `learnings/` folders themselves, layout in `docs/reference/files.md`.

### Dropped as false

- `docs/reference-index.md` Skills line, "the twelve agent workflows": false since `revisit-issues` landed. There are 13 skill folders with a `SKILL.md` under `skills/` (`ls -d skills/*/SKILL.md | wc -l` prints 13). Counts leave the index per the design.
- `skills/AREA.md` broadcast line, "run by seat B after completion" as the sole sender: incomplete. Code shows two senders: the merge slot's own task after `issue complete` or `epic complete`, and `akrogon next` prompting the merged leaf's seat B only for a command-run merge with a pending `broadcast` (`src/next.ts` `broadcastPass`, `skills/broadcast-issue/SKILL.md` sender paragraph, `docs/reference/state-and-phases.md` `broadcast` record).

No other fact was dropped as false. Every other removed or shortened line is listed above under Moved.

### Removed from the maps, not false

- `skills/AREA.md` plan-issue line still named "affected docs" in its parenthetical list of `plan.md` contents. The new short pointer drops that phrase per plan gap decision D6: the affected-docs rule change belongs to the sibling `docs-check` leaf, which owns skill text. The phrase still stands in `skills/plan-issue/SKILL.md` until that leaf changes it; it was not moved by this leaf and is not claimed false.

## Proof by criterion

Commit for all runs below unless stated: `5c745711` for the post-edit runs and verify; pre-edit runs ran on `d8984e4f` (the planning head, maps unchanged).

Criterion 1 (maps hold only short pointers): model-choice reading by slot B per the plan. A's own check: each map keeps exactly the sections Commands, Key files, Non-obvious patterns, See also; sizes above; no behavior sentences remain (headings are noun labels only).

Criterion 2 (no knowledge lost): slot B samples the ledger above against the named pages and code. No test observes this.

Criterion 3 (index links same areas, one short line each, no counts, no behavior): slot B reads the index whole. Link resolution is mechanical: `tests/docs-links.test.ts` post-edit run, 18 pass, 0 fail.

Criterion 4 (five tasks from the index): slot B follows them itself. A's own walk, starting at `docs/reference-index.md`: status output -> Command -> `src/status.ts` line in `src/AREA.md`; waiting check runs -> Command -> `src/admission.ts` and `src/run-check.ts` lines, plus `docs/reference/checks.md` from See also; land time limits -> Command -> `src/deadline.ts` line, plus leg-deadline section in `docs/reference/checks.md`; consultant exchange -> Skills -> `skills/chart-issues/assets/questions.md` and `scripts/exchange.ts` line in `skills/AREA.md`; guide picture rules -> Documentation line -> `docs/reference/where-things-go.md` (`## Pictures`).

Criterion 5 (commands name existing entry points in accepted form): mechanical parts by kept tests, run before the first map edit and after the last, and again inside `akrogon verify`:

- Pre-edit (head `d8984e4f`): `pre-docs-links` 18 pass; `pre-area-bun` 1 pass; `pre-watch` 5 pass; `pre-runpermit` 1 pass; `pre-hold` 1 pass. Logs under `implementation/check-pre-*.log`.
- Post-edit (head `5c745711`): `post-docs-links` 18 pass; `post-area-bun` 1 pass; `post-watch` 5 pass; `post-runpermit` 1 pass; `post-hold` 1 pass. Logs under `implementation/check-post-*.log`.
- Remainder (each map command string read against its verb, script or test file; outside-worktree commands such as `install` read against `docs/reference/commands.md`, never run): verified by reading. Verbs present in the `src/akrogon.ts` dispatch and in `docs/reference/commands.md`: `run-check`, `verify`, `status`, `phase`, `land`, `stop-run`, `guard`, `config`, `log`, `install`. Scripts and test files named all exist (`package.json` `test` script; `tests/phase.test.ts`, `tests/docs-links.test.ts`, `tests/run-check.test.ts`, `tests/install.test.ts`).

Deliberate break for the modified `tests/docs-links.test.ts` (plan Red run): removed all three `(script)` tokens from `docs/reference/files.md`, then ran `akrogon run-check --name break-script -- bun test ./tests/docs-links.test.ts -t "seat texts and refs name every non-title red name"`. Result: red, `check break-script: 1`, failure at `tests/docs-links.test.ts:356` "files.md states the script name". Restored `docs/reference/files.md` with `git checkout` (3 `(script)` tokens again; the file is not in this leaf's diff). Log: `implementation/check-break-script-1797528404674-3126144.log`.

Full checks: `akrogon verify` on `5c745711` printed `verify setup: 0`, `verify format: 0`, `verify typecheck: 0`, `verify test: 0`, `verify leaf 5c745711ec2c0520a690dba9f68fe23c7688a8e0: green`. Test wall time about 162 seconds (format and typecheck seconds). Logs: `implementation/check-format-1797528422539-3126604.log`, `implementation/check-typecheck-1797528425913-3126604.log`, `implementation/check-test-1797528584846-3126604.log`.

Targeted runs (each through `akrogon run-check`, seconds each):

```text
check pre-docs-links: 0 implementation/check-pre-docs-links-1797528335690-3122915.log
check pre-area-bun: 0 implementation/check-pre-area-bun-1797528335847-3123033.log
check pre-watch: 0 implementation/check-pre-watch-1797528335997-3123150.log
check pre-runpermit: 0 implementation/check-pre-runpermit-1797528336154-3123254.log
check pre-hold: 0 implementation/check-pre-hold-1797528336285-3123366.log
check post-docs-links: 0 implementation/check-post-docs-links-1797528402117-3125563.log
check post-area-bun: 0 implementation/check-post-area-bun-1797528402263-3125680.log
check post-watch: 0 implementation/check-post-watch-1797528402417-3125788.log
check post-runpermit: 0 implementation/check-post-runpermit-1797528402584-3125896.log
check post-hold: 0 implementation/check-post-hold-1797528402732-3126006.log
check break-script: 1 implementation/check-break-script-1797528404674-3126144.log
```

## Known limitations

- Criteria 1 to 4 are slot B readings by design (plan Proof by criterion); A's walks above are not a substitute.
- Criterion 2 completeness outside slot B's sample is unproven, as the brief scopes it to sampling.
- Outside-worktree commands in the maps (`install`, `land`, `phase`) were checked by reading `docs/reference/commands.md` and the dispatch, never executed, per brief criterion 5.
- No slow or paid run was needed; no `merge_checks` run (none configured).
