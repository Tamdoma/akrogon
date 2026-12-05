# Evidence at close

## Question

Where does bulky evidence go when work closes, and what do `flaky`, `evidence.ts`, `status`, `mine-issues` and charts lose?

### Carries

Signposts 1a. Map K3; rebuttals B D1, D K3.

## Findings

See map-merged K3. `completeOwner` deletes `*.log` (`src/phase.ts:405-415`). Charts have no close path for `direct/` captures (B D1; 151 tracked PNGs under `chart/*/direct`). `flaky` shows `(log gone)` for legacy rows without stored failures (`src/flaky.ts:148-162`, `:219`) (B). D: retire the writer before the reader.

## Taken

A's pick (Semi-autopilot), 2026-12-05: at owner close, `completeOwner` deletes every local-only file in the owner that is not text (`*.md`, `*.yaml`), including nested repos; local-only text stays until the cut. Chart `direct/` captures are deleted by the periodic cut once the chart's last marker is an end marker, and the door stops running `akrogon pack`. `akrogon pack`, the `evidence.tar.zst` reader and the status "Unpacked" prompt retire; existing tracked archives leave Git through the allowlist step and the rewrite. Legacy verify rows without stored failures keep showing `(log gone)` in `flaky`: accepted loss. Screenshots are gone after close, so `report.md` states what they showed. Agent scratch moves under the leaf temp (`src/config.ts` `leafTemp`, disk-backed `/var/tmp`), which reconcile already removes with its owner.

Reason: one existing close path widened; no new store. Rejected: archive in the state home (another pool to sweep, B,C,D); backfill failure names from old packs (D): the rows are from October, new rows already store failures, cost exceeds value. Dissent: D holds the backfill.

Correction 2026-12-05 (A, from final checks B2, B5, C5, D F1): the close delete skips `.lock` and `.closing` (the existing close sequence needs both) and deletes only files the repo's Git does not track, so repos that never adopted the allowlist keep their tracked archives. Only the writer retires: `akrogon pack` and the status "Unpacked" prompt go, the `evidence.tar.zst` reader in `akrogon log` stays for repos still holding archives. Chart `direct/` non-text files are deleted by the cut at any age once the chart's last marker is `Handed off` or `Closed`; `Held` charts keep theirs.

Correction 2026-12-05 #2 (A, from leaf reviews B C1-C5, C, D F2): reconcile removes a leaf temp whenever no seat or unit of the leaf is live, not with its owner (`src/reconcile.ts:1221-1257`); scratch under `$TMPDIR` therefore does not survive between seats and is rebuilt, which the skill text says, and the skill text forbids the state home by name (B). A folder holding `.git` is removed whole; symlinks are removed without following them; `.lock` survives the close (B,C,D). The pack writer goes, the capture helpers in `src/pack.ts` (`enclosingCapture`, `captureAncestry`) stay (B,C,D). The status report of a leftover `.closing` marker stays (B).
