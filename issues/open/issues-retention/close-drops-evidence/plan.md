# Plan: close-drops-evidence

## Acceptance criteria (from the brief)

1. Completing an owner holding `report.md`, `state.yaml`, `plan.md`, a `.png`, a `.zip`, a `.log`, a folder with its own `.git` holding a `notes.md`, a symlink pointing to a file outside the owner, and a tracked `evidence.tar.zst` succeeds and leaves in `issues/closed/<owner>` only the `.md` and `.yaml` files outside the nested repo, the tracked archive and `.lock`; the symlink's target still exists (own test, real git).
2. `akrogon pack x` exits non-zero as an unknown command and `akrogon --help` does not list `pack` (own test or the existing CLI help test).
3. `akrogon status`, human and `--json`, on a repo holding a closed owner with `.log` files reports no unpacked logs, and still reports a leftover `.closing` marker in a closed owner (own test).
4. `akrogon log` still reads a log from a closed owner's tracked `evidence.tar.zst` (existing evidence test stays green).
5. chart-issues, implement-issue, check-issue, `docs/` and `src/AREA.md` hold no instruction to run `akrogon pack`, and implement-issue and check-issue state the scratch rule (reviewing seat reads the diff).

## Decisions

- D1 — The close sweep in `completeOwner` (`src/phase.ts`): under the existing exclusive `.lock` hold, after the `.closing` write and before the rename, replacing the `logFiles` unlink loop. It reads the owner-relative tracked set once with `git ls-files -z -- <owner-rel>` in `repo.root` (the repo's own index, as the design locks), then walks the owner tree. A directory holding a `.git` entry (directory or gitlink file) is removed whole with `rmSync recursive` and never walked into; every other directory recurses. For every remaining entry, in order: basename `.lock` or `.closing` skips; tracked (owner-relative path in the index set) skips; a regular file ending `.md` or `.yaml` skips; everything else — untracked regular files of any other extension, symlinks of any name, fifos or sockets — is removed with `unlinkSync`, which never follows a symlink. The sweep replaces the old symlinked-log refusal: no refusal exists any more. Errors (a failed `ls-files`, an unlink failure) throw out of `completeOwner` exactly as today's unlink loop did: the owner stays open, `.closing` stays for the retry, nothing else changes. Empty directories left behind are not pruned: no criterion or design line names them, and a leaf folder can never be empty (its `state.yaml` is text).
- D2 — Pack retirement: `src/pack-command.ts` is deleted whole; `case 'pack'` and the `PACK_USAGE` import leave `src/akrogon.ts`; `pack` leaves `VERB_OPTIONS` and `USAGE_LINES` and `PACK_USAGE` is deleted in `src/usage.ts`. `src/pack.ts` keeps exactly the capture helpers the design locks (`enclosingCapture`, `captureAncestry` with its schema); `packFolder`, `packFolderLocked`, `logFiles`, `sameBytes` and their now-unused imports leave. `completeOwner` stops importing `logFiles`.
- D3 — Status reporting replaces `unpackedEntries` with `.closing`-only reporting, renamed `closingEntries` returning `{ path, command }` with `command: string | null`. Open-owner `.closing` keeps the existing retry behavior unchanged: entry command `akrogon next <slug>`. A closed owner's or chart folder's `.closing` is reported as the bare path with `command: null`. Nothing is reported for logs any more: the closed-owner `*.log` scan, the ended-chart `direct/` scan and the `hasLog` helper are deleted, and with them the single-chart-layout comment. Human lines print `Closing: <path>` for a null command and `Closing: <path>: run <command>` otherwise. The `--json` field `unpacked` is renamed `closing` with entry shape `{ path: string, command: string | null }`. Nothing outside `src/status.ts` and the two status test files consumes the field (grep across src/, skills/, docs/).
- D4 — What clears a `.closing` left in `issues/closed` (open design question): nothing automatic, by design. The only writers of `.closing` were `completeOwner` and the retired pack command; `completeOwner` writes and removes it inside one exclusive hold, so a leftover exists only when the process died mid-close, and it is inert: `run-check`'s owner refusal reads only the open sibling's `.closing` (`src/run-check.ts:315`), sync never commits it, and no other surface reads it. The status report of D3 is the operator's prompt to delete the file by hand. Rejected: a reconcile sweep (new mechanism for debris that is already reported, inert and rare) and carrying a deletion-hint command in the report (the entry's command slot means "the retry that clears it", which does not exist for a closed owner).
- D5 — Other readers of `evidence.tar.zst` (open design question): none beyond the ones the design names. `readMember`/`readLog` in `src/evidence.ts` are consumed by `akrogon log` (`src/akrogon.ts`) and `src/flaky.ts` `failedTests` (legacy rows fall back to `(log gone)`), plus the retired writer itself. `skills/mine-issues` reads logs through `akrogon log`. No change to any of them; the reader stays.
- D6 — Skills text: the three `akrogon pack <chart>` instructions leave `skills/chart-issues/SKILL.md` (the end-marker sentence in the Handoff paragraph and the two Direct-route items). `skills/implement-issue/SKILL.md` and `skills/check-issue/SKILL.md` each extend their existing `$TMPDIR` sentence with the brief's scratch rule: scratch repos and repo copies go under `$TMPDIR`, do not survive between seats and are rebuilt, and never go under `~/.akrogon` or `issues/`. `skills/mine-issues/SKILL.md` keeps its line about reading packed logs: it is a true description of `akrogon log` behavior toward existing archives, not an instruction to pack.
- D7 — Docs: `docs/reference/commands.md` loses the `pack` row and the `log` row is reworded off "packed"; `docs/reference/checks.md` drops the pack mentions in the lock paragraph and the refusal table; `docs/reference/files.md` rewrites the `closed/` row and `.lock` row and the stale `*.tar.zst.tmp` mention only where it asserts an in-progress pack; `docs/guide/10-merging.md` rewrites the completion bullets to the sweep behavior; `docs/README.md` drops `akrogon pack` from the tools table; `docs/guide/12-when-work-stops.md` drops `pack` from the standalone-tools list; `src/AREA.md` and `tests/AREA.md` are rewritten for the retired writer and the renamed/deleted test files. Sync keeps skipping `.closing` and `*.tar.zst.tmp`: existing repos can hold both as debris.
- D8 — Test batch at planning, before any product code, one commit: pack-feature tests retire as a batch (standing-design: the feature retires), every changed or deleted test file carries its `Test-Change:` trailer. Details in the wave table note below; `tests/close-pack.test.ts` is renamed `tests/owner-completion.test.ts` since the pack cases leave it (`close.test.ts` already exists for `akrogon close`).
- D9 — Wave shape: two units, both serial. Implement config is `implement: inline`, so A implements everything itself regardless; the wave split is organizational. U2 (docs/skills prose) sits in wave 2 because its verifying tests (`command-reference`, `docs-links`) read U1's retired-verb surface in `src/akrogon.ts`, and a unit whose tests execute through a sibling unit's surface cannot pass them independently (lesson 2026-12-05).
- D10 — No credentials, no grants, no paid sessions: `readiness.yaml` is empty and `akrogon status close-drops-evidence` prints no `Missing:` lines. Every proof is a local free command. No model-choice criterion exists; every output is mechanical with one right answer.

## Read-first paths

- `src/phase.ts` `completeOwner` — the close sequence the sweep joins.
- `src/pack.ts`, `src/pack-command.ts` — the writer being retired and the helpers that stay.
- `src/status.ts` `unpackedEntries` and its two call sites — the reporting being reshaped.
- `src/evidence.ts`, `src/flaky.ts` — the archive reader that stays, and its consumers.
- `src/run-check.ts` `ownerRefusal`/`captureOwner` — what `.closing` still means to a live capture.
- `src/akrogon.ts`, `src/usage.ts` — the command table and usage surface.
- `tests/owner-completion.test.ts`, `tests/folder-pack.test.ts`, `tests/status.test.ts`, `tests/status-json.test.ts`, `tests/cli-help.test.ts`, `tests/command-reference.test.ts`, `tests/docs-links.test.ts`, `tests/durable-capture.test.ts`, `tests/log-reader.test.ts` — the affected suite surface.
- `tests/helpers.ts` — fixture/cli/leaf/holding idioms.
- `docs/reference/commands.md`, `docs/reference/checks.md`, `docs/reference/files.md`, `docs/guide/10-merging.md`, `docs/README.md`, `docs/guide/12-when-work-stops.md`, `src/AREA.md`, `tests/AREA.md` — affected docs.
- `skills/chart-issues/SKILL.md` (Handoff + Direct route), `skills/implement-issue/SKILL.md`, `skills/check-issue/SKILL.md` (the `$TMPDIR` sentences).
- `issues/config.yaml` — `implement: inline`, the `checks` commands.
- `learnings/LESSONS.md` — 2026-10-01 wording coupling; 2026-09-14 stale terms after rename; 2026-12-05 wave-split unreachable tests.

## Needed interfaces

- No new exported interface. The sweep is a private function in `src/phase.ts`; tests exercise the real CLI boundary (`akrogon phase <slug> merged`) in fixture repos with real git. The status type rename `Unpacked` → `Closing` is internal to `src/status.ts` plus the JSON consumers in `tests/status-json.test.ts`.

## Waves

Serial inline run (config `implement: inline`): A implements the plan itself in wave order, no workers.

| Wave | Unit | Owned paths | Shared test resource | Depends on |
|------|------|-------------|----------------------|------------|
| 1 | U1 close sweep + pack retirement | `src/phase.ts`, `src/pack.ts`, `src/pack-command.ts` (deleted), `src/akrogon.ts`, `src/usage.ts`, `src/status.ts`, `src/AREA.md` | none (fixture temp repos are per-test) | — |
| 2 | U2 skills + human docs prose | `skills/chart-issues/SKILL.md`, `skills/implement-issue/SKILL.md`, `skills/check-issue/SKILL.md`, `docs/reference/commands.md`, `docs/reference/checks.md`, `docs/reference/files.md`, `docs/README.md`, `docs/guide/10-merging.md`, `docs/guide/12-when-work-stops.md`, `tests/AREA.md` | none | U1 (its verifying tests read U1's retired-verb surface; D9) |

The test batch (D8) is committed in this plan pass before any product code and does not appear as an implement-pass owned path. It contains: `tests/close-pack.test.ts` → `tests/owner-completion.test.ts` renamed and reworked (pack-conflict, symlink-refusal, failed-close-marker, nested-pack-refusal and completion-log cases deleted; the self-refusal case and the retried-completion case reworked; criterion-1 test added), `tests/folder-pack.test.ts` deleted whole, `tests/cli-help.test.ts` (pack membership assertion removed, criterion-2 test added), `tests/status.test.ts` (the unpacked-folders test rewritten as the criterion-3 human test), `tests/status-json.test.ts` (schema and envelope assertion renamed, criterion-3 JSON test added), `tests/docs-links.test.ts` (the pack-literal contract test deleted), `tests/command-reference.test.ts` (the `pack` contract entry deleted), `tests/run-check-echo-lock.test.ts` (one stale comment word renamed).

Affected agent docs: `src/AREA.md`, `tests/AREA.md`, `skills/chart-issues/SKILL.md`, `skills/implement-issue/SKILL.md`, `skills/check-issue/SKILL.md`, one line each as in D6/D7. Affected human docs: `docs/reference/commands.md`, `docs/reference/checks.md`, `docs/reference/files.md`, `docs/README.md`, `docs/guide/10-merging.md`, `docs/guide/12-when-work-stops.md`, one line each as in D7. No other doc is affected: grep found no pack mention in `skills/seed-issue`, `skills/merge-issue`, `skills/learn-issues`, `skills/watch-issues`, `skills/init-akrogon`, `skills/broadcast-issue` or guide pages 01-09 and 11; `skills/mine-issues` keeps its descriptive archive line (D6).

## Verification: criterion → proof

Proof commands run through run-check from the leaf worktree:

```sh
akrogon run-check --name <label> -- bun test --timeout=120000 ./tests/<file> -t '<substring>'
```

Size: seconds each (fixture builds a small git repo per test; owner-completion.test.ts file medians are seconds). Rerun trigger: any change to `src/phase.ts`, `src/status.ts`, `src/akrogon.ts`, `src/usage.ts` or the test files; free and local, so rerun on every implement/check pass. No model-facing inputs, no paid calls, no restart boundaries: the leaf is fully mechanical and every run is seconds.

### Criterion 1 — close keeps only text, tracked files and `.lock`

Test (new, in `tests/owner-completion.test.ts`): `completion keeps only md, yaml, tracked files and .lock, removing nested repos and symlinks whole`

- Boundary: real CLI `akrogon phase done merged` in a fixture repo with a real git index (the archive and a tracked binary are `git add`ed), real nested `git init` repos, a real symlink.
- State before: owner in `issues/open` holding exactly the brief's file mix plus an untracked `.md`, an untracked `.yaml`, a tracked non-text file, a dotfile log and a `.git`-file (not directory) holder. After: `issues/closed/issue` holds only the surviving set.
- Product failure it catches: the brief's own problem — closed owners keeping screenshots, zips, nested repos and test-run copies forever — plus the inverse failure of deleting what must survive (tracked archives in repos that never adopted the allowlist; report text).
- Cases inside the one test (each is an assertion on the post-close state): untracked `.png`/`.zip`/`.log`/`.txt` gone; untracked `report.md`, `notes.yaml`, `plan.md`, `state.yaml` kept; `git add`ed `evidence.tar.zst` kept byte-identical; `git add`ed `tracked.dat` kept; nested `.git` directory holder removed whole with its `notes.md`; `.git`-file holder removed whole; symlink gone and its outside target still present; `.lock` present; `.closing` absent; no new archive written for an owner that had none (covered by the existing durable-capture completion test and the quiet-owner case of the retried-completion test).
- Command: `akrogon run-check --name c1-close-sweep -- bun test --timeout=120000 ./tests/owner-completion.test.ts -t 'completion keeps only'`

### Criterion 2 — pack is gone from the CLI

Test (new, in `tests/cli-help.test.ts`): `pack is an unknown command and absent from help`

- `akrogon pack x` exits 1 and stderr carries the verb usage line (the unknown-command shape, never the pack refusal text); `akrogon --help` prints no `pack` verb (matched with `|` boundaries so `park` cannot false-positive).
- Command: `akrogon run-check --name c2-pack-gone -- bun test --timeout=120000 ./tests/cli-help.test.ts -t 'pack is an unknown command'`

### Criterion 3 — status reports `.closing` and never logs

Tests: the rewritten `closing markers are listed and logs report nothing` in `tests/status.test.ts` (human) and the new `status --json reports closing entries` in `tests/status-json.test.ts`.

- Human: a closed owner holding only `.log` files produces no `Unpacked:` line and no line naming it at all; a closed owner with `.closing` prints `Closing: issues/closed/<owner>` without any pack text; a chart `.closing` prints the same shape; an open owner's `.closing` keeps printing the `akrogon next <slug>` retry hint; live charts and calm open owners print nothing.
- JSON: `closing` entries carry `{path, command}` with `null` command for the closed owner and the `akrogon next` hint for the open owner; a closed owner holding only logs contributes no entry; the strict envelope schema renames `unpacked` to `closing`.
- Commands: `akrogon run-check --name c3-status-human -- bun test --timeout=120000 ./tests/status.test.ts -t 'closing markers'` and `akrogon run-check --name c3-status-json -- bun test --timeout=120000 ./tests/status-json.test.ts -t 'closing entries'`

### Criterion 4 — the archive reader stays

Existing test, unchanged: `log reads the member of evidence.tar.zst for closed, parked and chart owners` in `tests/log-reader.test.ts`, which builds archives with real zstd bytes without touching the retired writer. Its green run at planning is recorded below and rerun after implementation.

- Command: `akrogon run-check --name c4-log-archive -- bun test --timeout=120000 ./tests/log-reader.test.ts -t 'evidence.tar.zst'`

### Criterion 5 — no pack instruction survives

No test: the brief assigns the proof to the reviewing seat reading the diff. The mechanical gates that already exist stay green and partially enforce it: `command-reference` (table matches the dispatched verbs), `docs-links` (link integrity), `cli-help` (help surface). The pack-literal contract test in `docs-links.test.ts` is deleted as part of the retired-feature batch.

### Condition traces (per the synthesis rule)

| Decision | Condition from the criterion | Case or traced reason | Red evidence at planning |
|----------|------------------------------|-----------------------|--------------------------|
| D1 | untracked non-text deleted (`.png`, `.zip`, `.log`, `.txt`) | T1 assertions; no probe needed: the base keeps them, so the base run IS the violation demonstration | base run below |
| D1 | untracked `.md`/`.yaml` survive | T1 assertions | probe V1 (scratch sweep without the text skip) |
| D1 | tracked files survive whatever their extension | T1 archive + tracked.dat assertions | probe V2 (scratch sweep without the tracked skip) |
| D1 | nested `.git` folder removed whole | T1 nested `notes.md` gone with the folder | probe V3 (scratch sweep recursing instead of removing whole) |
| D1 | symlinks removed without following; target survives | T1 target assertion | traced: `unlinkSync` unlinks the symlink entry itself and cannot reach the target; the only following-implementation would be a deliberate `realpath`+delete no part of the design admits. The target-exists assertion still guards the regression |
| D1 | `.lock`/`.closing` skipped by name | T1 `.lock` assertion | probe V5 (scratch sweep without the name skip) |
| D1 | close sequence unchanged otherwise | existing durable-capture completion test (waits on live capture, deletes published log, no archive) stays green unedited | control run below |
| D1 | retry idempotent | reworked retried-completion test (pre-existing `.closing` + tracked archive: archive byte-identical after close, retry sweeps remaining logs) | control run below |
| D2 | unknown command, not a pack refusal | T2 stderr assertion (usage line, not `refused x`) | base run below (today prints the pack refusal) |
| D3 | no unpacked-log report for a closed owner with logs | T3a/T3b negative assertions | base run below (today prints `Unpacked:`); probe V6 (scratch status keeping the log scan) |
| D3 | `.closing` still reported in a closed owner | T3a/T3b positive assertions | probe V7 (scratch status dropping `.closing` reporting entirely) |
| D3 | open-owner retry behavior unchanged | T3a `akrogon next` hint assertion | covered by the same base run (the hint exists today and the assertion is green on base, so its red post-change is attributable) |
| D2 | writer gone, capture helpers kept | typecheck plus the durable/abandoned-capture suite staying green: `enclosingCapture` and `captureAncestry` are exercised by `src/run-check.ts` and `src/direct.ts` imports | `bun run typecheck` control at implement; captured by `checks` |

Scratch-probe method: the mechanisms are absent on the base, so the criterion tests are trivially red for planning. To discriminate the conditions above, a scratch implementation of the D1 sweep is written into the worktree `src/phase.ts` and the D3 scan variants into `src/status.ts` (never committed), the planned tests run red against deliberately violated variants, and the scratch edits are discarded before the test commit. Violations: V1 sweep deletes text files too → T1 red at the `report.md` assertion; V2 sweep deletes tracked files → T1 red at the archive assertion; V3 sweep recurses into `.git` holders → T1 red at the scratch-folder-absent assertion; V5 sweep deletes `.lock` → T1 red at the `.lock` assertion; V6 status keeps reporting logs → T3a red at the no-`Unpacked` assertion; V7 status drops `.closing` reporting → T3a red at the `Closing:` assertion. Red outputs recorded below.

## Red and control evidence (recorded this pass, 2026-12-05)

All runs through `akrogon run-check` from the leaf worktree; logs under the leaf's `implementation/`. Test batch committed as `cfefc6e9` before any product code (amended once: the rename reports `tests/close-pack.test.ts` as deleted with `--no-renames`, so its citation names the old path too).

Base runs (mechanism absent, the own-test red):

- Criterion 1 `completion keeps only ...`: RED, `check plan-red-c1: 1 .../check-plan-red-c1-1796482245731-496412.log`. Key output: `Expected: false / Received: true` at the `shot.png` assertion — the base keeps untracked non-text, the leaf's own problem.
- Criterion 2 `pack is an unknown command and absent from help`: RED, `check plan-red-c2: 1 .../check-plan-red-c2-1796482250905-497144.log`. Key output: `Expected to contain: "Usage: akrogon <install|" / Received: "refused x: accepted forms: ..."` — today `pack x` fails as a pack refusal, not as an unknown command.
- Criterion 3 human `closing markers are listed and logs report nothing`: RED, `check plan-red-c3-human: 1 .../check-plan-red-c3-human-1796482253212-497873.log`. Key output: `Expected: false / Received: true` on the no-`Unpacked:` assertion — this same output is the V6 violation demonstration (status reporting logs is exactly what the base does), so V6 needs no scratch probe.
- Criterion 3 JSON `status --json reports closing entries`: RED, `check plan-red-c3-json: 1 .../check-plan-red-c3-json-1796482256036-498541.log`. Key output: strict-parse failure, `Invalid input: expected array, received undefined` for `closing` plus `Unrecognized key: "unpacked"`.

Control runs (assertions that must hold on the base, proving post-change reds are attributable):

- Whole reworked `owner-completion.test.ts` file on base: 7 pass, 1 fail (only the criterion-1 test red), `check plan-control-close: 1 .../check-plan-control-close-1796482260916-498865.log` — the reworked retried-completion, self-refusal, refusal-at-start, no-archive and sync/init cases all pass on the base, including the retried-completion case with the archive now tracked.
- Durable-capture completion test (close sequence waits on live capture, deletes published log, no archive): PASS, `check plan-control-durable: 0 .../check-plan-control-durable-1796482268735-500788.log`.
- Criterion 4 `log reads the member of evidence.tar.zst for closed, parked and chart owners`: PASS on base, `check plan-control-c4: 0 .../check-plan-control-c4-1796482268996-501204.log`.

Violation probes (scratch implementations written into the worktree, never committed, verified discarded: `git diff` on `src/phase.ts` and `src/status.ts` is empty):

- Control, correct scratch sweep in `src/phase.ts`: criterion-1 test PASS, `check probe-control-c1: 0 .../check-probe-control-c1-1796482297159-502859.log` — the test discriminates implementation behavior rather than failing tautologically.
- V1 (no `.md`/`.yaml` skip): RED, `check probe-v1: 1 .../check-probe-v1-1796482301586-503379.log`, `Expected: true / Received: false` at the `report.md` assertion (test line 137).
- V2 (no tracked skip): RED, `check probe-v2: 1 .../check-probe-v2-1796482305439-503881.log`, `Expected: true / Received: false` at the `tracked.dat` assertion (test line 141), before even reaching the archive assertion.
- V3 (recursing into `.git` holders): RED, `check probe-v3: 1 .../check-probe-v3-1796482309237-504223.log`, `Expected: false / Received: true` at the scratch-folder-absent assertion (test line 143) — recursing keeps `notes.md`, so the folder survives.
- V5 (no `.lock`/`.closing` skip): RED, `check probe-v5: 1 .../check-probe-v5-1796482313040-504535.log`, and sharper than the `.lock` assertion alone: deleting `.closing` mid-sequence breaks the close itself (`Move to merged is committed, but follow-up work failed: ENOENT ... .closing`), confirming the design's statement that the sequence needs both files. Restore-control PASS, `check probe-control-restore: 0 .../check-probe-control-restore-1796482322005-505089.log`.
- V6 (status keeps reporting logs): demonstrated by the base output itself — see the criterion-3 human base run above.
- Control, correct scratch status in `src/status.ts`: criterion-3 human and JSON tests both PASS, `check probe-control-c3: 0 .../check-probe-control-c3-1796482339841-506227.log` and `check probe-control-c3j: 0 .../check-probe-control-c3j-1796482340047-506365.log`.
- V7 (closed/chart `.closing` dropped from reporting): RED, `check probe-v7: 1 .../check-probe-v7-1796482345985-507171.log`, `Expected: true / Received: false` at the `Closing:` assertion for `issues/closed/moved` (test line 1119).


## Implementation notes

- The brief and design agree; no conflict to carry.
- Open limitation, real and preserved: a tracked submodule or a `.git` entry that is a broken symlink inside an owner is removed whole or swept like any other entry without special handling; no chart evidence shows either in practice, and the design's removal rule is unconditional. Chart `direct/` deletion and the allowlist rewrite belong to the sibling leaves `prune-records` and `record-allowlist` and are excluded here.
- Legacy `flaky` rows without stored failures keep showing `(log gone)`: the design's accepted loss, D's dissent recorded in the design.
