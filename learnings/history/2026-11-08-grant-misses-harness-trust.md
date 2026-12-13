# Grant misses harness trust-dialog entries (2026-11-08)

## Case

watcher-on-hc's readiness grants[0] (approved 2026-11-07) allows codex stop checks and a Claude watcher in fresh throwaway git folders under the leaf temp. Its `effects` list only agy's `trustedWorkspaces` append, which cleanup removes, and say "no ... retention effects". Its `retained` lists only agy conversations.

## Evidence

- engine-on-hc's kinds tier stopped at Claude Code's folder-trust dialog (implementation/report.md count lines K-1, K-3) and then at codex's "Trust and continue" dialog (pass 3 blocker). Answering either writes a harness config entry (`~/.claude.json` projects, `~/.codex/config.toml`) that no script may remove while sessions of that harness run. The operator approved them as `retained` entries (engine-on-hc plan O3, O4; readiness.yaml retained).
- watcher-on-hc plan.md G1, written at plan.synthesis 2026-11-08: the same two entries are missing from its grant, which was approved before engine-on-hc found them.

## Learning

A paid live run that starts Claude Code or codex in a folder they have not trusted shows a trust dialog. Answering it leaves a harness config entry behind. A grant for such a run needs that entry declared as retained, or the run needs an already-trusted folder. Otherwise the seat reaches an operator-blocker stop at launch.

## Case 2026-12-12: clean-start

autopilot-lean/clean-start readiness.yaml `grants[0]` (by standing, 2026-11-23) covers a paid claude door in the tier session with the stop line "no write outside the scratch akrogon home and repo except the harnesses' own transcript records" and `retained: []`. The plan placed the tier root under `/tmp`, which `~/.claude.json` lists with `hasTrustDialogAccepted: true`, expecting no dialog. The criteria-red run's door stopped at "Quick safety check: Is this a project you created or one you trust?" in `/tmp/akr-cs-5ZYR/akr-e2e-clean-start-fresh-root` until the 40-minute bound (clean-start plan.md `## Red run`, `criteria-red/fresh-round-screen.txt`). So a trusted parent folder does not count as "an already-trusted folder": only the exact folder does. The seat took the operator-blocker stop.

## Case 2026-12-12: autopilot-record

autopilot-lean/autopilot-record readiness.yaml `grants[0]` (by standing, 2026-11-23) has the same stop line ("no write outside the scratch akrogon home and repo except the harnesses' own transcript records") and no trust entry, written by the same chart before clean-start's stop widened its own grant. The plan copied clean-start's first-pass belief that `/tmp` trust covers a tier root below it. The criteria-red door (`/tmp/akr-ar-CfZo/akr-e2e-autopilot-record-door-root`) sat at "Quick safety check: Is this a project you created or one you trust? ❯ No, exit" until the 60-minute fork gate (autopilot-record plan.md `## Red run`, `criteria-red-trust-stop/fork-taken-screen.txt`). No model turn ran. A chart that writes one standing grant per live leaf repeats the miss in every claude leaf unless each grant names the folder-trust entry.
