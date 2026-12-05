# Design: close-drops-evidence

## Binding decisions, verbatim

From forks/evidence-at-close.md `## Taken` (A's pick under Semi-autopilot, 2026-12-05):

at owner close, `completeOwner` deletes every local-only file in the owner that is not text (`*.md`, `*.yaml`), including nested repos; local-only text stays until the cut. Chart `direct/` captures are deleted by the periodic cut once the chart's last marker is an end marker, and the door stops running `akrogon pack`. `akrogon pack`, the `evidence.tar.zst` reader and the status "Unpacked" prompt retire; existing tracked archives leave Git through the allowlist step and the rewrite. Legacy verify rows without stored failures keep showing `(log gone)` in `flaky`: accepted loss. Screenshots are gone after close, so `report.md` states what they showed. Agent scratch moves under the leaf temp (`src/config.ts` `leafTemp`, disk-backed `/var/tmp`), which reconcile already removes with its owner.

Correction 2026-12-05 (A, from final checks B2, B5, C5, D F1), verbatim: the close delete skips `.lock` and `.closing` (the existing close sequence needs both) and deletes only files the repo's Git does not track, so repos that never adopted the allowlist keep their tracked archives. Only the writer retires: `akrogon pack` and the status "Unpacked" prompt go, the `evidence.tar.zst` reader in `akrogon log` stays for repos still holding archives. Chart `direct/` non-text files are deleted by the cut at any age once the chart's last marker is `Handed off` or `Closed`; `Held` charts keep theirs.

Correction 2026-12-05 #2 (A, from leaf reviews B C1-C5, C, D F2): reconcile removes a leaf temp whenever no seat or unit of the leaf is live, not with its owner (`src/reconcile.ts:1221-1257`); scratch under `$TMPDIR` therefore does not survive between seats and is rebuilt, which the skill text says, and the skill text forbids the state home by name (B). A folder holding `.git` is removed whole; symlinks are removed without following them; `.lock` survives the close (B,C,D). The pack writer goes, the capture helpers in `src/pack.ts` (`enclosingCapture`, `captureAncestry`) stay (B,C,D). The status report of a leftover `.closing` marker stays (B).

Rejected: archive in the state home; backfill of failure names from old packs. Dissent kept: D holds the backfill.

Exclusions: chart `direct/` deletion belongs to prune-records. The allowlist belongs to record-allowlist.

## Held disagreements

not a decision, the decision stands: D (map-rebuttal-D.md K3) holds that failure names should be backfilled from existing packs before the archive reader retires, so legacy `flaky` rows keep their names. Consequence: legacy rows show `(log gone)`. State: A's pick, not raised to the operator.

~/.akrogon/current/skills/chart-issues/assets/standing-design.md: own tests at the real boundary (real files, real `completeOwner`); no test keeps a hand-copied list of commands, it reads the command table. Deletions of pack tests are judged as a batch with their reason (the feature retires).

## Leaf architecture

- Owned: `src/phase.ts` `completeOwner`; `src/pack.ts` (`packFolder` and its writer removed, capture helpers kept), `src/pack-command.ts` (removed), the command table entry in `src/akrogon.ts`, `src/usage.ts` `PACK_USAGE`; `src/status.ts` Unpacked line, its pack hints and the `--json` `unpacked` field (dropped), keeping the `.closing` reports; skills chart-issues (`SKILL.md` pack lines in Handoff and Direct route), implement-issue, check-issue scratch text; `docs/reference/commands.md`, `checks.md`, `files.md` rows for pack and closed folders, `docs/README.md`, `docs/guide/10-merging.md`, `src/AREA.md`.
- `.lock` and `.closing` are excluded by name; their sequence in `completeOwner` stays as today. "Tracked" is read from the repo's own Git index at close (`git ls-files`).
- Consumers of a closed owner's files: `src/flaky.ts` (reads stored failures, shows `(log gone)`), `akrogon log` on a closed owner (archive reader kept), `skills/mine-issues` sources (reads reports and verdicts). Open for the plan: any other reader of `evidence.tar.zst`.
- `src/run-check.ts` and `src/direct.ts` keep importing the capture helpers; capture lock semantics are unchanged.
- Open for the plan: what clears a `.closing` marker left in `issues/closed` once `akrogon pack` is gone (it cleared it before, `src/pack-command.ts`).
