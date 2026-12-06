# Intake: lean-proofs

## Scope

Tamdoma/akrogon#194: akrogon's plan, implement and review skills (and the standing design they point at) carry the framework's 2026-12-06 L1 and L2 test rules and drop the live wording #187 left. This chart also holds the session's shared opening map over all 21 pulled seeds (#166-#194), which decides relevance and consolidation; each resulting chart gets its own INTAKE.md.

## Provenance

- GitHub: Tamdoma/akrogon#194
- GitHub: Tamdoma/akrogon#168 (closed at this chart's handoff review, consolidation P3)
- GitHub: Tamdoma/akrogon#170 (closed at this chart's handoff review, consolidation P3)
- GitHub: Tamdoma/akrogon#172 (closed at this chart's handoff review, consolidation P3)
- GitHub: Tamdoma/akrogon#173 (closed at this chart's handoff review, consolidation P3)
- GitHub: Tamdoma/akrogon#175 (closed at this chart's handoff review, consolidation P3)
- GitHub: Tamdoma/akrogon#177 (closed at this chart's handoff review, consolidation P3)
- GitHub: Tamdoma/akrogon#179 (closed at this chart's handoff review, consolidation P3)
- GitHub: Tamdoma/akrogon#180 (closed at this chart's handoff review, consolidation P3)
- GitHub: Tamdoma/akrogon#181 (closed at this chart's handoff review, consolidation P3)
- GitHub: Tamdoma/akrogon#183 (closed at this chart's handoff review, consolidation P3)
- GitHub: Tamdoma/akrogon#184 (closed at this chart's handoff review, consolidation P3)
- Operator: 2026-12-06 door t57w message (full autopilot switch-on)

## Source: operator 2026-12-06 (door t57w, switch-on, verbatim)

I just pulled a new issue from framework that needs to be charted out here. Use all the active consultants. Full autopilot mode. See if some of the issues that were pulled are no longer relevant, then consolidate all and chart them out. Start with the one that the framework just sent.

(Followed by a screenshot of the akrogon door t126 saying it filed #194 for the framework door: the rule, links to #187-#189, and the added list of old wording in four akrogon skill files.)

## Source: Tamdoma/akrogon#194

# Lifecycle skills keep end-to-end tests as permanent proofs; the framework's 2026-12-06 rule makes them one-time run-check proofs and keeps only small deterministic tests

Source: Tamdoma/akrogon#194
URL: https://github.com/Tamdoma/akrogon/issues/194

Origin repo: Tamdoma/akrogon

Unverified intake.

## Observation

The framework door t4vv records a rule taken 2026-12-06 in tamdoma-framework issues/chart/lean-tests/forks/scoped-verify.md, `## Taken`, Q4 (semi-autopilot pick by the framework door, carrying the operator's words in that fork):

- L1: an end-to-end run (build, boot, browser) is a one-time proof, run once through `akrogon run-check` when a capability is first built, and again only when a leaf changes a tool that builds, boots or drives a browser, or bumps that toolchain. Its log stays in the leaf report, and no test file is added.
- L2: the suite keeps small deterministic tests of the crucial parts. Each new case names the wrong outcome it catches and the smallest input that shows it.
- L4 of the same Taken: akrogon's plan, implement and review skills carry L1 and L2.

akrogon's lifecycle text does not carry either rule today. Its proof order still lists "a kept end-to-end test that already catches the failure" as the second proof form.

## Location

skills/chart-issues/assets/standing-design.md (proof-order line and the end-to-end evidence line), skills/plan-issue/SKILL.md (criterion proof choice), skills/implement-issue/SKILL.md (the test-exists-only-as-proof paragraph), skills/check-issue/SKILL.md (comparing tests with acceptance criteria).

## Reproduction

Not provided. The framework reports leaves adding recurring tests that build sites, boot servers or drive browsers (scoped-verify.md Q1).

## Expected behavior

Per the framework record: plan-issue, implement-issue and check-issue carry L1 and L2.

## Urgency

Recurring build, boot and browser tests make the merge suite slow and heavy (the framework is cutting them across its suite in the lean-tests chart). Workaround: framework door notes per leaf.

## Suspected cause

The proof order in standing-design.md ranks a kept end-to-end test above new tests and never limits it to a one-time run, and the three seat skills point at that order. The rule was decided in the framework chart, so it never reached akrogon's text. Agent and reporter view. Files read: standing-design.md proof-order lines, implement-issue/SKILL.md test paragraph, check-issue/SKILL.md test comparison, plan-issue/SKILL.md criterion paragraph (searched for end-to-end, browser, smallest input). Not inspected: the framework seat transcripts.

Related reports: Tamdoma/akrogon#187 (closed; its operator decision of 2026-12-04 named small focused end-to-end tests as the default proof, which L1 narrows to one-time runs), #188 (closed; suite counts), #189 (closed; rerun rescue reports). Searched Tamdoma/akrogon, all states, "end-to-end proof test", limit 8; the framework door asked for this as one new seed naming #187-#189.

## Background: proposed, not decided (framework door t4vv, consultant C, 2026-12-06)

Source: tamdoma-framework issues/chart/lean-tests/slots/scoped-verify-C.md, Q4 (L2 + L4). L4 must also replace the live wording #187 left in the skills, not only add L1 and L2. Checked at akrogon 96d7175c:

- "kept end-to-end test": skills/chart-issues/assets/standing-design.md:9, skills/plan-issue/SKILL.md:41, skills/implement-issue/SKILL.md:58, skills/check-issue/SKILL.md:89.
- the "browser" boundary, "(CLI, HTTP, browser, DB)": standing-design.md:13, implement-issue/SKILL.md:58, check-issue/SKILL.md:55.
- "tests guarding real past regressions stay": check-issue/SKILL.md:55.

## Agent findings

- Pull 2026-12-06T17:26:21Z: 21 open seeds, none owned (akrogon status --reports). #166 holds a counting operator decision (ivanjuras, admin, no body edits). #191 and #193 are named only as agent findings in t126's open chart land-light-runs (INTAKE.md Agent findings), not imported there; #179 is a related mention in handed-off fix-loop-records.
- Flaky list (akrogon flaky) holds old watch, timer and reset-helper tests from 2026-11-22 to 12-05, outside the handed list: recorded only. No leaf is failed.

## Source: operator 2026-12-06 (door t57w, mode change, verbatim)

I want to answer the signposts, semi-autopilot mode, please.

## Source: Tamdoma/akrogon#168 (copied 2026-12-06 for the consolidation close)

# Live checks can create or remove a Hyprland headless output, which froze the operator's herdr-app window

Source: Tamdoma/akrogon#168
URL: https://github.com/Tamdoma/akrogon/issues/168

Origin repo: Tamdoma/akrogon
Lesson history: learnings/history/2026-11-03-headless-output-freezes-window.md

Unverified intake.

## Observation

During herdr-setup live checks, a seat ran a throwaway herdr-app window on a Hyprland headless output (`hyprctl output create headless HERDRTEST` plus `hl.monitor(...)`). Creating the output (20:48 and 22:56 local) flooded the operator's running infra herdr-app window with `GPU error during frame ... Surface::configure ... Requested format Bgra8Unorm is not in list of supported formats` (about 50 per second) until it froze and had to be restarted. Removing the output (23:29) produced `can't render at a zero size` errors in the same window, which froze again. The restart killed the consultant terminal t2s.

A seat can still run `hyprctl output create|remove headless` during live checks, and nothing in akrogon refuses or detects it. The only guard today is the lesson line `learnings/LESSONS.md:44`.

## Location

Live checks run by lifecycle seats (implement/check passes) on the operator's desktop session. The operator's herdr-app window (`~/.local/state/herdrapp/infra.log`).

## Reproduction

1. Run the operator's herdr-app window under Hyprland.
2. From a seat, run `hyprctl output create headless <NAME>` (or later `hyprctl output remove <NAME>`).
3. Watch the operator's window log and responsiveness.

Seen on create twice and on remove once on 2026-11-03. A removal that once caused no errors did not make the next one safe. Frequency otherwise Not provided.

## Expected behavior

Not provided.

## Urgency

The operator's window freezes and must be restarted, which also kills live terminals running in it (t2s was lost). Known workaround: seats do not add or remove Hyprland outputs while the operator's window runs, enforced only by the lesson text.

## Suspected cause

Agent view: Hyprland output changes disturb the running herdr-app window's GPU surface (unsupported format on create, zero-size render on remove). That part is outside akrogon. The akrogon condition that lets it happen is that live checks run on the operator's live Hyprland session with no refusal or detection of output changes. `grep -rni "hyprctl\|headless\|hyprland"` over `src/` finds nothing, so neither run-check nor any phase command inspects or blocks `hyprctl output` calls.

Files read: `learnings/history/2026-11-03-headless-output-freezes-window.md`, `learnings/LESSONS.md:44`, grep over `src/`, `skills/`, `docs/`.

Not inspected: herdr-app's renderer code and Hyprland's output handling. Would disprove: a reproduction where an output change leaves a running herdr-app window unaffected across repeated tries.

Related reports: none found. Searched Tamdoma/akrogon, states all: `--author @me created:>=2026-11-29` (limit 50), `headless output` (limit 10), `hyprctl` (limit 10).

## Source: Tamdoma/akrogon#170 (copied 2026-12-06 for the consolidation close)

# hc 0.1.22 still leaves an active exited hc-shutdown-<id>.service per real core stop, and nothing counts them

Source: Tamdoma/akrogon#170
URL: https://github.com/Tamdoma/akrogon/issues/170

Origin repo: Tamdoma/akrogon
Lesson history: learnings/history/2026-11-08-hc-shutdown-unit-leak.md

Unverified intake.

## Observation

On 2026-12-01 the user manager holds 5 `hc-shutdown-<16 hex>.service` units in `loaded active exited` (`[systemd-run] /bin/sh -c :`, `RemainAfterExit=yes`), entered 2026-11-29 08:44:50, 2026-11-29 08:45:37, 2026-11-30 07:49:28, 2026-11-30 12:27:28 and 2026-11-30 18:31:31 CET. Installed hc is 0.1.22. The lesson history records the same unit shape at 32,482 units on 2026-11-08, about 500 per full test run, which slowed every systemd call and turned verify red with varied timeouts until the units were stopped.

## Location

hc (herdr-core) core stop on the operator's user manager. akrogon surfaces that start real cores against it: `tests/e2e/tier.ts` and live sessions. akrogon surface that reads the unit table: `src/reconcile.ts`.

## Reproduction

1. Start and stop a real hc core with the real `XDG_RUNTIME_DIR` (live session, or `tests/e2e/tier.ts`).
2. `systemctl --user list-units --all 'hc-shutdown-*'`
3. One `active exited` unit remains per core stop.

Frequency: one unit per real core stop, per the lesson history and the 5 live units. Exact per-run count for the e2e tier: Not provided.

## Expected behavior

A core stop leaves no unit behind, or something counts these units so growth is caught before systemd calls slow down.

## Urgency

At current volume (5 units over two days) impact is small. The 2026-11-08 case shows the failure mode when volume grows: 32k units, every `systemctl` call slowed, verify red with timeouts on unrelated tests. Workaround: stop the leaked units by hand (`systemctl --user stop 'hc-shutdown-*'`), which turned the 2026-11-08 verifies green.

## Suspected cause

Agent view, from the lesson and inspected files. The unit is created by hc, not akrogon (lesson history: `strings $(which hc)` holds `hc-shutdown-`; akrogon source has no `hc-shutdown` reference, confirmed by grep on 2026-12-01). The unit is a oneshot with `RemainAfterExit=yes`, so it stays `active exited` and `CollectMode=inactive-or-failed` never collects it. hc 0.1.22 still behaves this way.

Contributing conditions in akrogon:
- Commit 97034315 removed the unit-suite source: `tests/hc-fixture.ts` gives each test core a scratch runtime with no systemd link, so hc starts no units there.
- `tests/e2e/tier.ts:71` (`coreEnv` sets `XDG_RUNTIME_DIR: realRuntime`) and `:156` (`hc server start`) still start real cores against the real user manager, as do live sessions.
- Nothing in akrogon counts `hc-shutdown-*` units.
- `src/reconcile.ts` calls `systemctl --user list-units ... --output=json` (now :151, cited as :137 in the lesson) and `systemctl show` per slice (now :168, cited as :154), and each call makes the single-threaded user manager walk the whole unit table, so leaked units slow reconcile.

Files read: learnings/history/2026-11-08-hc-shutdown-unit-leak.md, src/reconcile.ts:135-170, tests/e2e/tier.ts:60-80 and :145-165, tests/hc-fixture.ts:1-12, `git show --stat 97034315`. Live state: `hc --version`, `systemctl --user list-units --all 'hc-shutdown-*'`, `systemctl --user show <unit> -p ActiveEnterTimestamp -p RemainAfterExit`.

Not inspected: hc source (not in this repo), which of the 5 units came from e2e runs versus live sessions, and whether hc 0.1.22 removes the unit on some stop paths. Seeing a real core stop with no new unit on hc 0.1.22 would disprove the hc part.

Related reports: none found. Searched Tamdoma/akrogon, states all: `--author @me created:>=2026-11-29` (limit 50, #166 and #167 unrelated), "hc-shutdown unit" (limit 10, none), "systemd unit leak" (limit 10, #149 unrelated merge-time audit), "RemainAfterExit" (limit 10, none), "hc shutdown" (limit 10, none).

## Source: Tamdoma/akrogon#172 (copied 2026-12-06 for the consolidation close)

# No check refuses an outside-CLI call site that JSON.parses stderr without a SyntaxError guard

Source: Tamdoma/akrogon#172
URL: https://github.com/Tamdoma/akrogon/issues/172

Origin repo: Tamdoma/akrogon
Lesson history: learnings/history/2026-09-10-stderr-json-parse.md

Unverified intake.

## Observation

Lesson L13 in `learnings/LESSONS.md` ("outside CLI stderr parsed as JSON unguarded") is still reachable. The original herdr site (`retryable`) is deleted. The current sites that parse outside-CLI output guard it: `src/hc.ts:84-92` `errorKind` catches `SyntaxError` on `JSON.parse(result.stderr)` and keeps the raw text on `HcError`, and the `gh` parses in `src/pull.ts` (`parseListing`, the issue-state and comments parses) catch `SyntaxError`/`ZodError` and rethrow with the raw response.

But nothing stops a new outside-CLI call site from running `JSON.parse` on stderr with no guard. On a plain-text stderr (panic, usage error, socket failure) that site dies with a bare `SyntaxError` and the raw CLI text and argv are lost.

## Location

Any `src/` call site that spawns an outside CLI and parses its stderr. Existing guarded sites: `src/hc.ts:84-92`, `src/pull.ts:17-28`, `src/pull.ts:159-168`. Check surface: `src/guard.ts`.

## Reproduction

Not provided. The case is a missing check, not a current failing call.

## Expected behavior

Not provided.

## Urgency

Low until a new call site lands. Impact when it does: the operator sees a parser error instead of the CLI's message and command. Workaround: reviewers apply the lesson by hand.

## Suspected cause

Supported hypothesis. The guard is a per-site convention with no mechanical check. `akrogon guard` (`src/guard.ts`) accepts only the `ancestors` and `own-modules` verbs, and no test scans `src/` for unguarded `JSON.parse` of a spawned process's stderr. The one test for the pattern (`tests/shell.test.ts` "hc plain-text stderr rejects with HcError kind exit 1 carrying the raw stderr", per the history file) covers only the hc site. Contributing: test fakes for outside CLIs tend to always write JSON, so a suite cannot show the unguarded path (history file's original case).

View: agent, from the lesson text and inspected files.

Files read: `learnings/history/2026-09-10-stderr-json-parse.md`, `src/hc.ts:70-95`, `src/pull.ts:10-30` and `150-200`, `src/guard.ts:20-60`, `grep -n JSON.parse src/*.ts`.

Not inspected: `tests/shell.test.ts` (named by the history file, not opened). Would disprove: a lint rule or test elsewhere that refuses unguarded stderr parses. A `grep JSON.parse src/*.ts` found `src/hc.ts:86` as the only stderr parse today.

Related reports: none found. Searched Tamdoma/akrogon, states all: `--author @me created:>=2026-11-29` (limit 50, five unrelated reports #166-#170), and keywords "stderr JSON.parse", "stderr SyntaxError", "JSON parse stderr" (limit 10 each).

## Source: Tamdoma/akrogon#173 (copied 2026-12-06 for the consolidation close)

# run-check removes its run root at exit green or red, so a child's "failure evidence kept at" path under its TMPDIR is gone again after c4cf74a7

Source: Tamdoma/akrogon#173
URL: https://github.com/Tamdoma/akrogon/issues/173

Origin repo: Tamdoma/akrogon
Lesson history: learnings/history/2026-11-15-run-check-tmpdir-drops-kept-evidence.md

Unverified intake.

## Observation

The lesson case (framework leaf rewrite-copy-review, issue #617, 2026-11-15): `capture-website.ts --case rewrite` run through `akrogon run-check` failed after 5 paid sessions and printed "failure evidence kept at /var/tmp/akr-1000/6855/898b454c/run-GBdO74/selected-page-rewrite-vRlF5s/failure-rewrite-2026-11-14T21-12-23-832Z/rewrite". `run-GBdO74` no longer existed after run-check exited. Tamdoma/akrogon#145 recorded the same loss on 2026-11-20.

On 2026-12-01 the current source still produces this case: the keep-red-TMPDIR change for #145 (980e92b2) was removed by c4cf74a7 (2026-11-22, refs #148), and the framework capture driver still defaults its evidence root under `os.tmpdir()`.

## Location

- `src/run-check.ts:107-108`: `scratchEnv` sets the child's `TMPDIR` to the run root.
- `src/run-check.ts:542`: `if (!refused) rmSync(runRoot, { recursive: true, force: true });` at run end, green or red.
- `src/scope.ts:110`: the run guard unit's `ExecStopPost=rm -rf ${tmp}`.
- `src/run-check.ts:391`: exports `AKROGON_EVIDENCE=<leaf temp>/evidence/<check>-<run>` (from c4cf74a7).
- Wrapped driver: Tamdoma/tamdoma-framework `.claude/hooks/tests/fixtures/client-voice-spine/scripts/capture-website.ts:1215`, default evidence root `fs.mkdtempSync(path.join(os.tmpdir(), ...))` unless `--evidence-root` is passed. It prints "failure evidence kept at" at :1087 and :1163.

## Reproduction

1. `akrogon run-check --name <n> -- bun .claude/hooks/tests/fixtures/client-voice-spine/scripts/capture-website.ts --case rewrite` (no `--evidence-root`) in a framework leaf.
2. Have the capture fail. It prints a kept path under its `TMPDIR`.
3. After run-check exits, the path does not exist.

Frequency: seen 2026-11-15 (lesson) and 2026-11-20 (#145). Not re-run since c4cf74a7. The current case is from source reading.

## Expected behavior

Not provided.

## Urgency

A failed paid capture leaves only a log line naming a deleted folder, so finding the cause costs another paid run. Workaround: pass `--evidence-root` outside the run root, or run `env TMPDIR=<path outside the run root> bun ...` inside the run-check command, which kept the evidence in the lesson's third capture.

## Suspected cause

Supported hypothesis (agent, from the lesson and inspected source). run-check owns the child's `TMPDIR` and deletes it on every non-refused exit, so anything a child keeps under `os.tmpdir()` lives inside a folder the wrapper deletes. 980e92b2 kept a red run's root marked `.akrogon-kept` for #145. c4cf74a7 removed that marker and keeping, and exports `AKROGON_EVIDENCE` instead (`src/AREA.md`: "remove the run root at run end, green or red"). Contributing: the framework driver still defaults its evidence root to `mkdtemp(os.tmpdir())` and no framework `.claude` TypeScript file reads `AKROGON_EVIDENCE` (grep on 2026-12-01), so the replacement path is not used by the one driver seen losing evidence.

Files read: learnings/history/2026-11-15-run-check-tmpdir-drops-kept-evidence.md, src/run-check.ts:95-135 and :530-550, src/scope.ts:100-118, `git show --stat` for 980e92b2 and c4cf74a7, framework capture-website.ts:1205-1225 (framework checkout at 2447975b6d).

Not inspected: other drivers or tests that keep evidence under `os.tmpdir()`, framework copies under `.temp/`, and whether `verify` loses kept paths the same way (c4cf74a7 says it removes red and green TMPDIRs). A run-check run where the printed kept path survives exit would disprove this.

Related reports: Tamdoma/akrogon#145 (closed COMPLETED 2026-11-20, same failure, its fix 980e92b2 was later removed by c4cf74a7). Tamdoma/akrogon#148 (closed COMPLETED 2026-11-23, run scratch on disk and red runs keeping whole folders; c4cf74a7 refs it and replaced keeping with `AKROGON_EVIDENCE`). Searched Tamdoma/akrogon, states all: `--author @me created:>=2026-11-29` (limit 50, #166-#170 unrelated), "run-check evidence TMPDIR" (limit 10: #145, #148, #110 unrelated gh shim hang), "AKROGON_EVIDENCE" (limit 10, none). Viewed #145 and #148 as supplied links.

## Source: Tamdoma/akrogon#175 (copied 2026-12-06 for the consolidation close)

# akrogon seat --harness/--model/--effort and several state schemas accept a whitespace-only value through bare z.string().min(1)

Source: Tamdoma/akrogon#175
URL: https://github.com/Tamdoma/akrogon/issues/175

Origin repo: Tamdoma/akrogon
Lesson history: learnings/history/2026-09-19-min1-not-nonblank.md

Unverified intake.

## Observation

Lesson L21 in `learnings/LESSONS.md` ("z.string().min(1) accepts whitespace-only") is still reachable. These boundaries parse with bare `z.string().min(1)`, which checks length only, so a value of `' '` passes a "non-empty" check:

- `akrogon seat --harness/--model/--effort`: `src/akrogon.ts:210-212` builds `SlotConfig` with `z.string().min(1).parse(values.harness|model|effort)`.
- `src/state.ts:10` (`const text = z.string().min(1)`), `src/state.ts:57` (`promptedEntrySchema` string arm), `src/state.ts:66` (`attempt`), `src/state.ts:140-144` (`tab`, `worktree`, `pane.A`, `pane.B`).
- `src/pause.ts:11` and `src/stop.ts:13`: record keys `z.record(z.string().min(1), z.literal(true))`.

Other boundaries in the same files already use `.trim().min(1)`: `src/akrogon.ts:128,171,226,372`, `src/state.ts:16` (`reason`), `src/phase.ts:973,975`, `src/readiness.ts:7`, and the configured seat schema in `src/config.ts:10-14` (`.trim().min(1).regex(...)`) that `akrogon seat` bypasses.

## Location

`akrogon seat --slot <x> --harness --model --effort` (consultant start), the leaf state schemas in `src/state.ts`, the pause and stop state files.

## Reproduction

Not run in this pass. From the code: `akrogon seat --slot c --harness ' ' --model m --effort e` inside an hc terminal passes the boundary and reaches `harnessArgv` (`src/seat.ts:77`), which then throws `Missing harness template " "`. `--model ' '` or `--effort ' '` with a real harness passes through and is quoted into the launch line (`src/seat.ts:79-80`).

## Expected behavior

Not provided.

## Urgency

Low. For `--harness` a later check refuses with a less direct message. For `--model`/`--effort` a blank value reaches the harness launch. For the state schemas a whitespace-only field written by any path is read back as valid. Workaround: none needed for normal use.

## Suspected cause

Supported hypothesis. The lesson's convention (`.trim().min(1)` or a `\S` check where a contract says non-empty) was applied site by site when each was touched, and these sites were not revisited. No shared non-blank string schema or check catches a new bare `min(1)`. Contributing: `akrogon seat` builds `SlotConfig` inline instead of through the configured `seat` schema in `src/config.ts`, so it misses the trim and the quote-character refusal that config seats get.

View: agent, from the lesson text and inspected files.

Files read: `learnings/history/2026-09-19-min1-not-nonblank.md`, `src/akrogon.ts:200-222`, `src/state.ts:10,57,66,136-146`, `src/pause.ts:8-13`, `src/stop.ts:10-15`, `src/config.ts:10-17`, `src/seat.ts:76-124` (grep), and `grep '.trim()' src/*.ts`.

Not inspected: which code paths write `tab`, `worktree`, `pane`, `attempt` and pause/stop keys, so whether any writer can actually produce a whitespace-only value there is unconfirmed. Would disprove: every writer of those fields already refusing blanks upstream.

Related reports: none found. Searched Tamdoma/akrogon, states all: `--author @me created:>=2026-11-29` (limit 50, #166-#172 unrelated), and keywords "whitespace min(1)", "whitespace-only", "trim min" (limit 10 each).

## Source: Tamdoma/akrogon#177 (copied 2026-12-06 for the consolidation close)

# akrogon pull at chart open reports success without fetching or comparing main with origin/main, so a door can cite lines from a stale checkout

Source: Tamdoma/akrogon#177
URL: https://github.com/Tamdoma/akrogon/issues/177

Origin repo: Tamdoma/akrogon
Lesson history: learnings/history/2026-09-27-stale-door-checkout.md

Unverified intake.

## Observation

Lesson L22 in `learnings/LESSONS.md` ("door cited lines from a stale checkout") is still reachable. The chart-issues door runs `akrogon pull` at open (`skills/chart-issues/SKILL.md:33`). `pullSeeds` in `src/pull.ts:62-90` lists open GitHub issues through `gh api`, rewrites `issues/seeds/*.md` and prints `<repo>: <n> open issues pulled`. It does not fetch the default branch or compare `main` with `origin/main`. The skill text has no `main..origin/main` step either (no match for `origin/main` in `skills/chart-issues/SKILL.md` or `assets/*.md`).

Self-update, which does fetch and fast-forward (`src/self-update.ts:42-70`), runs only from `akrogon next` (`src/next.ts:1627` after a merge, `src/next.ts:1898` in the update loop), not from `akrogon pull`.

So a door can open with a successful pull while its checkout is behind `origin/main`, then read and cite skill and asset lines that origin/main has already changed.

## Location

chart-issues door open: `akrogon pull` (`src/pull.ts:58-90`), `skills/chart-issues/SKILL.md:33`, `src/self-update.ts`.

## Reproduction

Original case (history file): chart `task-cost` read `skills/chart-issues/SKILL.md` and `assets/questions.md` from local main 5 commits behind origin/main and opened a fork that `ffd7be0` and `1a21e22` on origin/main had already settled.

Current steps from the code, not run in this pass: leave local main behind origin/main, open a chart door, `akrogon pull` succeeds and nothing reports the lag.

## Expected behavior

Not provided.

## Urgency

Medium for chart quality. Impact: a door can reopen a question a closed chart already settled, or cite line numbers that no longer match main. Workaround: the operator or door runs `git fetch` and `git log main..origin/main` by hand before citing lines, as the lesson says.

## Suspected cause

Supported hypothesis. Two conditions together: `akrogon pull` refreshes only issue mirrors and its success line reads like a full refresh, and the only command that fetches and moves the checkout (self-update) is wired to `akrogon next`, which a chart door does not run at open. Nothing in the door's open sequence compares the checkout with origin.

View: agent, from the lesson text and inspected files.

Files read: `learnings/history/2026-09-27-stale-door-checkout.md`, `src/pull.ts:42-100`, `src/self-update.ts:30-70`, `src/next.ts:1627,1890-1900` (grep), `skills/chart-issues/SKILL.md:33,85` (grep).

Not inspected: whether any hc listener or timer runs `akrogon next` often enough that the operator checkout is in practice current when a door opens. Would disprove: a door-open path that already fetches and refuses or reports a lag.

Related reports: Tamdoma/akrogon#156 (closed) is related but different: a leaf worktree's stale base at plan.synthesis, not the door's operator checkout. Tamdoma/akrogon#80 (closed) is about self-update skipping on divergence, not pull. Searched Tamdoma/akrogon, states all: `--author @me created:>=2026-11-29` (limit 50, #166-#175 unrelated), and keywords "stale checkout", "pull origin/main", "door stale" (limit 10 each).

## Source: Tamdoma/akrogon#179 (copied 2026-12-06 for the consolidation close)

# merge-attempts.jsonl holds attempt 9a7a6dbe twice (merged, then red 99 s later) one day after the record-once fix; appendAttempt has 9 call sites and no per-attempt duplicate check

Source: Tamdoma/akrogon#179
URL: https://github.com/Tamdoma/akrogon/issues/179

Origin repo: Tamdoma/akrogon
Lesson history: learnings/history/2026-10-10-attempt-record-replay.md

Unverified intake.

## Observation

`issues/merge-attempts.jsonl` lines 22-23 hold attempt `9a7a6dbe-b3c8-4e3a-9946-89c4ed0e3122` (holder `seat-retry`, built on `9cd0c7ec`, tested top `22ede6c1`) twice: first `outcome: merged` (end `2026-10-11T10:37:16.891Z`), then `outcome: red` (end `2026-10-11T10:38:55.880Z`), 99 s apart, same `start`. This is one day after `3bdabca6` (2026-10-10, "merge-attempt-records: record batch outcome once against reconcile replay"), the fix from the lesson's history case.

`appendAttempt` (`src/attempts.ts:71-98`) appends unconditionally and has 9 call sites with no per-attempt duplicate check: `src/land.ts:102`, `:121`, `:139`; `src/phase.ts:841`, `:924`; `src/next.ts:1319`, `:1324`, `:1395`, `:1501`.

Lesson: `learnings/LESSONS.md:31` ("a one-shot write driven by a persistent state record replays when the record survives its trigger").

## Location

- `src/attempts.ts:71-98` (`appendAttempt`)
- Its 9 call sites above
- `issues/merge-attempts.jsonl`, which merge statistics read per attempt

## Reproduction

Not provided. The 2026-10-11 sequence that wrote `merged` then `red` for one attempt is not reconstructed.

Frequency: one duplicate attempt id in the 187 lines of `issues/merge-attempts.jsonl` as of 2026-12-01 (`jq -r .attempt issues/merge-attempts.jsonl | sort | uniq -d` prints only `9a7a6dbe`). No later duplicate was found.

## Expected behavior

One record per attempt, with the outcome that actually happened. Implied by the history case; Not provided otherwise.

## Urgency

Low. A duplicate gives one attempt two contradictory outcomes, so any count or rate over `merge-attempts.jsonl` counts it twice and as both merged and red. No recurrence is seen after 2026-10-11. Workaround: Not provided.

## Suspected cause

Agent view, supported in structure, not proven for the 2026-10-11 case.

Main condition: exactly-once rests on each call site, not on `appendAttempt`. Sites gate differently: `src/phase.ts:924` and `src/next.ts:1318-1324` check `batch.recorded !== true`; `src/phase.ts:841` writes and then sets `recorded: true` in a second `saveState`; `src/next.ts:1395` gates on phase `merge`, the same attempt, `applied` and no `top`, but not on `recorded`; the `src/land.ts` and `src/next.ts:1501` sites were not traced. A path that reaches a site without the `recorded` gate after another site already wrote the attempt can append a second line, and a crash between `appendAttempt` and the `recorded: true` save at `src/phase.ts:842` would let a replay write again.

Contributing condition: the batch record in `state.yaml` outlives the append, as the history file describes (post-phase `mergeWake`, retries, recovery reconcile all re-enter).

The code has changed since 2026-10-11, so which site wrote the `red` line is unknown.

Files read: `learnings/history/2026-10-10-attempt-record-replay.md`, `src/attempts.ts:60-98`, `src/next.ts:1300-1330` and `:1380-1400`, `src/phase.ts:830-845` and `:915-930`, `src/state.ts:76`, `issues/merge-attempts.jsonl` (all 187 lines for duplicate ids).

Not inspected: `src/land.ts:95-140` and `src/next.ts:1490-1505` gates; the `issues/log.jsonl` phase moves for `seat-retry` on 2026-10-11, which would show which path wrote the `red` line. A test driving each site twice on one batch would confirm or disprove a current duplicate path.

Related reports: none found. Searched Tamdoma/akrogon, states all: own reports since 2026-11-29 (limit 50), "appendAttempt", "merge-attempts.jsonl", "attempt duplicate", "attempt record replay" (limit 10 each).

## Source: Tamdoma/akrogon#180 (copied 2026-12-06 for the consolidation close)

# A seat can still run pkill -f or killall from its shell and kill other leaves runs; only skill prose forbids it, no command code refuses or detects it

Source: Tamdoma/akrogon#180
URL: https://github.com/Tamdoma/akrogon/issues/180

Origin repo: Tamdoma/akrogon
Lesson history: learnings/history/2026-10-13-pattern-kill-crosses-leaves.md

Unverified intake.

## Observation

Lesson `learnings/LESSONS.md:37` ("pattern kill crosses leaves") is still reachable. On 2026-10-13 two framework seats stopped their own stuck runs with host-wide pattern kills (`pkill -f 'akrogon run-check --name test_changed'` and `pkill -f 'run-test-changed.ts'`). The second ended all four runs of another door's concurrency sweep with SIGTERM 741 s in and left 155 Chrome processes alive in their scopes (history file).

As of 2026-12-01 the only guard is prose:
- `skills/check-issue/SKILL.md:63`: "No seat stops a process by command-line pattern (`pkill -f`, `killall`, `pgrep ... | xargs kill`) ... A seat stops a run with `akrogon stop-run <run-id>`"
- `skills/implement-issue/worker-protocol.md:13`: the same rule for workers

No command code refuses or detects it. `grep -rn -E 'pkill|killall' src ~/.akrogon/tool-entry` finds nothing. `~/.akrogon/tool-entry/bash` and `bash-env` only move the shell into a `tools/t-<pid>-<start>` cgroup under `AKROGON_SEAT_CGROUP` and then `exec /usr/bin/bash`; they do not inspect the command.

## Location

- Seat shells (`~/.akrogon/tool-entry/bash`, `bash-env`; wired from `src/seat.ts`, `src/tool-cgroup.ts`)
- `skills/check-issue/SKILL.md:63`, `skills/implement-issue/worker-protocol.md:13`
- `akrogon stop-run` (`src/akrogon.ts:279-281`), the sanctioned route

## Reproduction

1. Run two leaves at once, each with a long `akrogon run-check` run.
2. From one seat's shell, run `pkill -f 'akrogon run-check'`.
3. Both leaves' runs (and the caller's own shell) receive SIGTERM.

From the history case; not re-run for this report. Frequency: twice in one day on 2026-10-13; later occurrences Not provided.

## Expected behavior

Not provided.

## Urgency

Medium when several leaves run at once. One pattern kill can end other leaves' verify or test runs (lost run time, false reds, a re-run per leaf) and leave browsers alive until their scopes stop. Workaround: the skill rule and `akrogon stop-run <run-id>`, which depends on each seat model obeying prose.

## Suspected cause

Agent view, supported. Main condition: seats run as the same UID as every other leaf with full shell access (harness lines in `~/.akrogon/config.yaml`: `--dangerously-skip-permissions`, `-s danger-full-access`, `pi ... -a`), and per-leaf slices and per-pane scopes (`src/scope.ts`, per the history file) bound resources, not signals. Contributing condition: the guard against pattern kills exists only in skill text, which a seat model can skip under pressure, as both 2026-10-13 seats did.

Files read: `learnings/history/2026-10-13-pattern-kill-crosses-leaves.md`, `skills/check-issue/SKILL.md:60-66`, `skills/implement-issue/worker-protocol.md:10-16`, `~/.akrogon/tool-entry/bash`, `~/.akrogon/tool-entry/bash-env` (installed copies under the state home, generated from akrogon source; not the source itself), `~/.akrogon/config.yaml` harness lines.

Not inspected: `src/seat.ts` and `src/tool-cgroup.ts` beyond confirming they reference tool-entry; any harness-level hook (Claude settings, Codex, pi) that might refuse these commands for some harnesses. No pattern-kill incident after 2026-10-13 was searched for in seat transcripts.

Related reports: none found covering this. Tamdoma/akrogon#166 (open) involves a seat's `pgrep -f` matching its own wait loop, a different self-match defect. Searched Tamdoma/akrogon, states all: own reports since 2026-11-29 (limit 50), "pkill", "pattern kill", "killall", "stop-run" (limit 10 each).

## Source: Tamdoma/akrogon#181 (copied 2026-12-06 for the consolidation close)

# Parallel worker worktrees swapped edits through git stash pop, and only brief and skill text still bars git stash in leaf and worker worktrees

Source: Tamdoma/akrogon#181
URL: https://github.com/Tamdoma/akrogon/issues/181

Origin repo: Tamdoma/tamdoma-framework
Lesson history: learnings/history/2026-10-16-stash-shared-across-worker-worktrees.md

Unverified intake.

## Observation

On 2026-10-16, during `headers-single-writer` implement, two leaf workers ran in detached worktrees (`headers-single-writer-u1`, `headers-single-writer-u2`) of the same repo. One worker's `git stash pop` applied the other unit's stash and the reverse: u2's three-file edit sat in a sibling worktree and the sibling's change sat in u2's. Both recovered by reverting the foreign files and re-applying their own.

`refs/stash` is one ref per repository, shared by every worktree. As of 2026-12-01 a seat or worker can still run `git stash` in a leaf or worker worktree. The bar against it exists only as instruction text:

- `skills/implement-issue/SKILL.md:42` (installed release `6305f37da31b9527aed7220ba75420f5d424b98c`): "A never runs `git stash` in a leaf or worker worktree, at a refresh or at any other time".
- `skills/implement-issue/brief-template.md:27` (same release): the standing worker exclusion against any `git stash` subcommand.

No hook in the framework's `.claude/hooks` and nothing in akrogon `src/` refuses `git stash`. The only stash use in akrogon `src/` is `git rebase --autostash` in `src/sync.ts:204`, on the registered checkout during issue sync.

## Location

akrogon implement-issue leaf and worker worktrees (A seat and delegated workers). Instruction surfaces: `skills/implement-issue/SKILL.md:42`, `skills/implement-issue/brief-template.md:27`. Seat shells: same-UID shells with full shell access (harness lines in `~/.akrogon/config.yaml`).

## Reproduction

From the history case: run two workers in detached worktrees of one repo, have each `git stash` its in-progress edits and later `git stash pop`. A pop can apply the sibling's stash entry. Frequency: one recorded case on 2026-10-16. Not re-run for this report.

## Expected behavior

Not provided.

## Urgency

Medium when several workers or leaves run in one repo at once. A swapped pop moves edits into the wrong worktree, which can be committed into the wrong unit or leaf if not noticed. Workaround: the instruction text above, which depends on each seat model obeying it.

## Suspected cause

Supported hypothesis. Main condition: every worktree of a repository shares one `refs/stash`, and parallel workers run as the same user in worktrees of the same repo. Contributing condition: the only bar on `git stash` in these worktrees is skill and brief text, which a seat model can skip. No command path inspects or refuses it.

Whose view: reporter (lesson) and agent.

Files read: the lesson history file (framework repo), `skills/implement-issue/SKILL.md:38-46` and `skills/implement-issue/brief-template.md:25-29` (installed release copies under `~/.akrogon/releases/6305f37da31b9527aed7220ba75420f5d424b98c/`, not the destination source checkout), `src/sync.ts:195-211` (same installed release). `grep -rn stash` over that release's `src/` and over the framework's `.claude/hooks` (the only hooks hit is an unrelated test name, `stop-excluded-worker.test.ts:394`).

Not inspected: `~/.akrogon/tool-entry/bash`, harness-level hooks or settings (Claude, Codex, pi) that might refuse `git stash` for some harnesses, and seat transcripts after 2026-10-16 for later occurrences.

Related reports:
- Tamdoma/akrogon#141 (closed, completed): earlier intake for the same lesson ("Nothing refuses git stash in implement-issue worker worktrees"). Since it closed, the worker exclusion was added to `brief-template.md:27`, but nothing refuses the command.
- Tamdoma/akrogon#180 (open): `pkill -f`/`killall` from a seat shell, also barred only by skill prose. Different command, same shared condition.

Searched Tamdoma/akrogon, all states: "git stash" (limit 10), and the filing account's reports since 2026-11-29 (limit 60).

## Source: Tamdoma/akrogon#183 (copied 2026-12-06 for the consolidation close)

# A design.md section approved after plan.synthesis was skipped by implement: nothing records or compares design.md against the plan between planning and implement

Source: Tamdoma/akrogon#183
URL: https://github.com/Tamdoma/akrogon/issues/183

Origin repo: Tamdoma/tamdoma-framework
Lesson history: learnings/history/2026-09-26-design-amendment-after-plan-missed.md

Unverified intake.

## Observation

In framework leaf `gate-repairs` (check.review slot A, 2026-09-26), `design.md` gained an approved "Envelope boundary" section after `plan.md` was written (from satellite-network-simplify B check). The section named `repairs-envelope.ts` `parseRepairsEnvelope`, required-C3-field validation, byte-identical passthrough of extra keys, and removal of the non-array `repairs` -> `[]` coercion in `batch-lane.ts`. Brief done-criterion 10 also required it. The plan (`debate: no`, direct synthesis) never named the module, and the implementation skipped it: no `repairs-envelope.ts`, the coercion `Array.isArray(envelope.repairs) ? envelope.repairs : []` stayed unchanged from base, and none of the criterion-10 tests existed. A reviewer found it at check.review.

Current akrogon (`/home/ivan/Work/infra/akrogon` at `6305f37d`):

- `src/direct.ts:73-77` checks only that `design.md` exists as a file before `akrogon direct`. No other match for `design.md` in `src/`, so no hash, timestamp or lock of `design.md` is recorded at plan.synthesis or compared at the `implement` move.
- `skills/check-issue/SKILL.md:81` lets B repair "a step the brief or design already requires but `plan.md` lacks", after a review finds it.
- `skills/plan-issue/SKILL.md:6,14` and `skills/implement-issue/SKILL.md:6,21` re-read `design.md` at every phase prompt. `design.md` stays editable after planning, as in the original case.

## Location

akrogon leaf lifecycle, plan.synthesis -> implement: `skills/plan-issue/SKILL.md`, `skills/implement-issue/SKILL.md`, `skills/check-issue/SKILL.md:81`, `src/direct.ts:73-77`.

## Reproduction

From the history case: a leaf's `design.md` gains an approved section after `plan.md` is written with direct synthesis, then the leaf moves to implement. Frequency: one recorded case. Not reproduced in this filing.

## Expected behavior

Not provided. The lesson states that work in an approved design section is not dropped because it was added after the plan.

## Urgency

A done-criterion's work can be missing until check.review, costing a review and repair round. In the recorded case the leaf kept a coercion the design forbids until review. Known workaround: the reviewer compares design sections against plan coverage.

## Suspected cause

Supported hypothesis (agent): implement works from `plan.md`'s checklist, and nothing records the `design.md` state the plan was synthesized from or notices a later change, so a section added after planning is in neither the checklist nor any comparison. Contributing condition: `design.md` stays editable after plan.synthesis, and the only recovery path named is B's repair at `check-issue/SKILL.md:81` after a reviewer finds the gap. `implement-issue/SKILL.md:6,21` does tell the seat to read `design.md`, so the miss in the recorded case is that reading did not surface the unplanned section, not that the file was unread.

Whose view: agent, from the lesson history, the /learn-issues sort evidence and the files read.

Files read: `learnings/history/2026-09-26-design-amendment-after-plan-missed.md` (framework), `/home/ivan/Work/infra/akrogon/src/direct.ts:70-80`, `/home/ivan/Work/infra/akrogon/skills/check-issue/SKILL.md:76-86`, design-related lines of `skills/plan-issue/SKILL.md` and `skills/implement-issue/SKILL.md`, a grep for `design.md` in akrogon `src/`. The leaf files under framework `issues/closed/batch-and-bash-lane/gate-repairs/` were not reopened.

Not inspected: whether any phase record stores plan or design commit SHAs that could show the order. Other leaves where this happened were not searched.

Related reports: none found. Searched Tamdoma/akrogon, queries "design.md after plan", "design amendment plan" and "plan.md missing design step", state all, limit 10 each, plus the filing account's reports since 2026-11-29, limit 50. Tamdoma/tamdoma-framework "design amendment after plan" (limit 10) found only #650, a different topic.

## Source: Tamdoma/akrogon#184 (copied 2026-12-06 for the consolidation close)

# Seat and worker shells share one user with full shell access, so commands that harm sibling leaves or workers are barred only by skill or brief text (suspected root cause)

Source: Tamdoma/akrogon#184
URL: https://github.com/Tamdoma/akrogon/issues/184

Origin repo: Tamdoma/tamdoma-framework

Unverified intake.

## Observation

Two open reports describe different commands with the same shape. A seat or worker shell can run a command that harms another leaf or a sibling worker, and the only thing that stops it is instruction text:

- Tamdoma/akrogon#180: `pkill -f` / `killall` from a seat shell ended other leaves' runs on 2026-10-13. Barred only by `skills/check-issue/SKILL.md:63` and `skills/implement-issue/worker-protocol.md:13`.
- Tamdoma/akrogon#181: `git stash pop` in one worker worktree applied a sibling worker's stash on 2026-10-16. Barred only by `skills/implement-issue/SKILL.md:42` and `skills/implement-issue/brief-template.md:27`.

The line numbers are from installed release `6305f37da31b9527aed7220ba75420f5d424b98c`.

## Location

Seat and worker shells for akrogon leaves: `~/.akrogon/tool-entry/bash` (installed, generated from akrogon source), the harness lines in `~/.akrogon/config.yaml`, and the prose bars in `skills/check-issue/SKILL.md`, `skills/implement-issue/worker-protocol.md`, `skills/implement-issue/SKILL.md` and `skills/implement-issue/brief-template.md`.

## Reproduction

See Tamdoma/akrogon#180 and Tamdoma/akrogon#181 for each case. Neither was re-run for this report. Frequency: two pattern kills on 2026-10-13 and one stash swap on 2026-10-16. Later cases Not provided.

## Expected behavior

Not provided.

## Urgency

Medium when several leaves or workers run at once. Each new cross-leaf command found so far became its own report and its own prose rule. Any other same-user command that reaches shared host or repo state stays open to the same failure. Workaround: the skill and brief rules, which depend on each seat model obeying them.

## Suspected cause

Supported hypothesis, limited to the inspected release and grep. Main condition: every seat and worker shell runs as the same user with full shell access. The harness lines in `~/.akrogon/config.yaml` launch seats with `--dangerously-skip-permissions`, `-s danger-full-access` and `pi ... -a`. `~/.akrogon/tool-entry/bash` only moves the shell into a `tools/t-<pid>-<start>` cgroup under `AKROGON_SEAT_CGROUP` and then runs `exec /usr/bin/bash`, without inspecting the command. Contributing condition: the bar on each harmful command (`pkill -f`, `killall`, `git stash`) exists only as skill or brief text. `grep -rnE 'pkill|killall|stash'` over the release's `src/` finds no refusal. The only hit is `git rebase --autostash` in `src/sync.ts:204`, which runs on the registered checkout during sync.

Whose view: reporter and agent.

Files read: the bodies of Tamdoma/akrogon#180 and Tamdoma/akrogon#181. From installed release `~/.akrogon/releases/6305f37da31b9527aed7220ba75420f5d424b98c/` (not the destination source checkout): `skills/implement-issue/SKILL.md:40-44`, `skills/implement-issue/brief-template.md:25-29`, `skills/check-issue/SKILL.md:61-65`, `skills/implement-issue/worker-protocol.md:11-15`, and a grep over `src/`. Also `~/.akrogon/tool-entry/bash` and `~/.akrogon/config.yaml` (installed state-home copies, not source).

Not inspected: harness-level hooks or settings (Claude, Codex, pi) that might refuse some of these commands for some harnesses, `src/seat.ts` and `src/tool-cgroup.ts`, the akrogon source checkout at its current head, and seat transcripts for other cross-leaf commands. A harness hook that refuses these commands for every harness would disprove the main condition.

Related reports:
- Tamdoma/akrogon#180 (open): the pattern-kill case of this condition.
- Tamdoma/akrogon#181 (open): the shared-stash case of this condition.

Searched Tamdoma/akrogon, all states: the filing account's reports since 2026-11-29 (limit 60), "seat shell same user" (limit 10) and "only skill text" (limit 10). None covers the shared condition.

## Source: operator 2026-12-06 (door t57w, akrogon suite trim question, verbatim)

"elid me what you woudl do for akrogon that we're doing similar to test cutting today in the framework."

"and consult with consultants about this, so I will decide. Make it very easy for me to understand"

"Make sure to talk to consultants, and you yourself should understand that Akrogon is a master factory that builds everything out. See if it's necessary to cut down and what we can cut down."

Answer to the options round (O1 nothing extra, O2 a second waits leaf later, O3 a growth guard later; consultant notes slots/suite-trim-B/C/D.md): "o1"
