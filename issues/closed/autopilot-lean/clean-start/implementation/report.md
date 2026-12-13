# Implementation report: clean-start

Base `8a4a2ebde2de561c3d33204843d29c60cf1f6535` (origin/main). Committed head `3fc72b6b`, an empty trailer-only commit citing `tests/AREA.md` on top of `0a1257cc43e9311b48371fa7114adc5185ee1512`, which has the same tree. Every proof below ran on 0a1257cc.

## Refreshes

- Pass start: fetched, branch already on 4fcb1899, no move. Head 5584aa0b.
- After the first live run: rebased from base 4fcb1899 (head 9e2ea150) onto 8a4a2ebd (head 5acce51e). Conflicts in SKILL.md, assets/handover.md and tests/AREA.md: main's text kept (exchange.ts restart, autopilot decision record, enqueue input record, consultant-launch AREA line) and this leaf's edits reapplied on top. Pre-rebase proof runs were redone on the new head.
- Before handoff: fetched, origin/main still 8a4a2ebd, no move.

## Changed files

- `skills/chart-issues/SKILL.md`: `## Open` signposts paragraph says the door hands over to a fresh A on the same chart before any map, in every mode. The consultant-restart paragraph says a same-chart handover restarts no consultant. The `## Autopilot` resume paragraph exempts a handover continuation. `## Handover` names both triggers (chart switch, signposts boundary), the INTAKE.md reply copy, the same-chart entry, and fresh A's reads: only `## Taken` and `## Needs` of signposts and `## Taken` of answered forks, `## Question` only when a follow-up names a printed option absent from Taken. The door reads handover.md whenever a handover triggers.
- `assets/handover.md`: read trigger covers both points. Signposts-boundary paragraph (same chart's Mode record, log and folder, no output beyond the footer). Superseded rule: the old session appends `continue <mode value> (handover <time> superseded)`, opens a new span and continues, with the stated limit for input before the helper's `started` line.
- `assets/autopilot.md`: the autopilot handover also fires at the signposts boundary, and the superseded entry is named.
- `assets/shapes.md` `## Mode record`: the superseded entry form, plus the boundary in the entry paragraph.
- `docs/guide/05-signposts.md`, `docs/guide/08-hand-off.md`, `tests/AREA.md`: the docs the plan names.
- `tests/e2e/clean-start.e2e.ts`: one corrected expectation (see Test changes).

Implementation decisions are in plan.md `## Implementation notes`.

## Proofs

### Criterion 1: boundary rule text

Proof is the reviewing seat's reading of the sections listed above. Supporting run: the fresh case below followed the rule. It reset after the round, appended the same-chart handover and resume entries, restarted no consultant and started the map exchange.

### Criterion 2: superseded

Proof is the reviewing seat's reading of the handover.md superseded paragraph, plus the superseded case below.

### Criterion 3: live fresh start and superseded

Final run on head 0a1257cc (both cases): `check clean-start-tier: 0 /home/ivan/Work/infra/akrogon/issues/open/autopilot-lean/clean-start/implementation/check-clean-start-tier-1797118012193-1922996.log`. Wall time 761.95 s.

```text
(pass) clean start fresh: the door resets after the answered signposts round and the fresh session maps [268171.56ms]
(pass) clean start superseded: input typed after the reset helper started cancels the reset and the old session continues [493735.18ms]
```

Files are in `implementation/clean-start-tier-3/`.
- Fresh: door-reset.log `started, wait-turn-end, input-check none, name skipped, reset-keys sent, start-prompt sent`. The transcript changed from a6099800 to 4b581d34. The Mode record holds the handover at 23:17:29Z, then `continue no autopilot (handover 2026-12-12T23:17:29Z)`. chart-usage exited 0. **Context at the first map brief: 96,701 tokens** (base red run: 122,339). `fresh-absence.txt` `{"left":[]}`.
- Superseded: door-reset.log ends at `input-check superseded` with no `reset-keys`. The Mode record holds the handover at 23:23:05Z, then `continue no autopilot (handover 2026-12-12T23:23:05Z superseded)`. Transcript unchanged. `{"left":[]}`.

Earlier runs, in order:
1. Head 9e2ea150, base 4fcb1899, plan command: `check clean-start-tier: 1 .../check-clean-start-tier-1797116105922-3530343.log`, 2708 s. Fresh passed: context at first brief 89,239, fresh A read `## Taken` onward of signposts.md only (`clean-start-tier/fresh-uses.json`). Superseded failed: `superseded-round not reached in 2400000 ms`. Cause: hc refused the scratch runtime's socket path (112 bytes, limit 107, `clean-start-tier/superseded-round-screen.txt`). Not product behavior.
2. Head 9e2ea150, superseded only, corrected root: `check clean-start-tier: 0 .../check-clean-start-tier-1797116632624-1139736.log`, 456.77 s, pass.
3. Head 5acce51e (after rebase), both cases: `check clean-start-tier: 1 .../check-clean-start-tier-1797117202280-1896721.log`, 328 s. Fresh failed at `expect(fresh.some(writes)).toBe(true)` (line 234). The reset, resume entry and map send all happened (`clean-start-tier-2/`), but the brief is now written by exchange.ts, so no tool call named it. Fixed by the test correction below. Superseded did not run (`--bail`).

Free reproduction before each paid rerun (lifecycle-rules paid-launch rule):
- Socket: `XDG_RUNTIME_DIR=$TMPDIR/cs-NNcY/akre2e-rt-superseded HC_SESSION=akr-e2e-clean-start hc ls` gave the 112-byte refusal, and the `$TMPDIR/s/...` path was accepted. That `hc ls` auto-started a core (pid 1113648). I stopped it with `hc server stop`, then removed its `~/.local/state/herdr-core/akr-e2e-clean-start` folder and the scratch dirs.
- Marker: on run 3's recorded data, the corrected predicate matched one fresh call (`exchange.ts send --batch map`, context 83,450) and none of the old transcript's 31 calls.

Budget: `AKROGON_SESSIONS=8 AKROGON_SESSION_MINUTES=90`, test timeout 60 min per case. There is no `check_end` history for this name, and each case plans 4 sessions (door, reset, consultant, restart). Grant: readiness.yaml `grants[0]` (standing, 2026-11-23). Nothing was written outside its stop line. Every run's absence read is `{"left":[]}`.

### Proof-command correction (criterion 3)

- Old: `... AKROGON_E2E_ROOT=$(mktemp -d "$TMPDIR/cs-XXXX") ...`
- New: `mkdir "$TMPDIR/s"` and then `... AKROGON_E2E_ROOT="$TMPDIR/s" ...`. Everything else is unchanged, and the dir is removed after each run.
- Reason: with the old root, the `superseded` kind's hc socket path is 112 bytes, over hc's 107-byte limit, so every hc call failed. This is a cause outside the leaf. The criterion's result holds (run 2 and the final run).
- Guard: same file, same tests and cases, same paid sessions and budget. The assertions are untouched by this change. Run 3 shows a red still fails under the new root.

## Test changes

- `0a1257cc test(clean-start): find the first map brief's write through its exchange batch`. This is a correction of one wrong expectation, citing the real output of run 3 and exchange.ts:84/:475 on 8a4a2ebd. It carries a `Test-Change: tests/e2e/clean-start.e2e.ts` trailer. No other expectation changed, and I removed no check, gate or test.

## Checks

`akrogon verify` on 0a1257cc: green (setup, format, typecheck, test), wall time 168 s. Earlier greens were on 9e2ea150 (350 s) and 5acce51e (165 s). No `merge_checks`, and nothing went red with no cause in the leaf's diff.

## Known limitations and unverified items

- **Fresh A's reads in the final run (G7, for the reviewing seat).** The start prompt `Run the chart-issues skill (<abs folder>/SKILL.md): ...` makes the fresh Claude session call its Skill tool. That loads the installed release copy of chart-issues, which predates this leaf. In run 3 and the final run, the fresh session first followed the installed text and read all of `forks/signposts.md` plus `slots/merged/signposts-research.md`. It then noticed the worktree differed and read the worktree's `## Handover`. Run 1 read only `## Taken` and `## Needs`. In production the installed copy is the text that runs, so this is a tier isolation limit. The start-prompt wording is shared with every chart-switch handover, so I did not change it.
- No Full autopilot run was made (G1), so no Full autopilot boundary context was measured.
- Stated limit in handover.md: input recorded before the helper's `started` line is not seen by the helper. The reset then runs, and the fresh session finds the entry consumed and does not continue.
- Typed but unsubmitted text at the clear is lost (design's stated loss).

## Lesson

`learnings/LESSONS.md` line "Tier root socket length (2026-12-13)" and `learnings/history/2026-12-13-tier-root-socket-length.md` are in the registered checkout, uncommitted, for the operator. The report is https://github.com/Tamdoma/akrogon/issues/211.
