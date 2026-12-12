# Chart: issues-retention

## Destination

Resolved issue records stop growing akrogon's and framework's Git history and disk: Git tracks only the lifecycle core under `issues/`, closing an owner deletes its non-text evidence, an operator-run `akrogon prune <repo>` / `prune-issues` cut keeps about 60 days of readable records by state and close time, and framework releases stop carrying `issues/` history into client repos. Then one history rewrite per repo at an operator-chosen quiet moment.

Repos: akrogon (issue `issues-retention`: record-allowlist, close-drops-evidence, prune-records) and framework (issue `release-history`: release-only-history).

Route: lifecycle

## Forks taken

- [Signposts](forks/signposts.md): operator 1a 2a 3b 4a 5b 6a 7a with notes; needs N1-N8 pending
- [Release history](forks/release-history.md): A's pick, release-only chain plus release-only fetch
- [Growth stop](forks/growth-stop.md): A's pick, allowlist of core record files
- [Evidence at close](forks/evidence-at-close.md): A's pick, close deletes untracked non-text files, pack writer retires
- [Cut rule](forks/cut-rule.md): A's pick, state first then 60 days from logged close
- [One rewrite](forks/one-rewrite.md): A's pick, all of `issues/` out of history plus a baseline, operator-run

## Open forks

## Fog

## Off route

- The website's own `main` holds framework history to 2026-09-22, about 125 MiB, pushed: client-owned history, its owner decides (forks/release-history.md).
- GitHub keeps rewritten objects reachable from `refs/pull/*` until GitHub's own GC; an optional support request, not a leaf.
- Records on their own ref (B), a per-repo size valve (C), a hard mining pin (B,C), a shared ledger lock (D): rejected, reasons in the forks.
- Deleting state-home worktrees: report only; reconcile keeps owning them.

## Pending steps

- 2026-12-12: owed steps here were moved to issues/chart/deferred-triggers/CHART.md `## Waiting steps` (or recorded under its `## Done steps`); this section is history.

- P1 After every leaf lands and akrogon deploys: operator runs `/prune-issues` in akrogon, then framework (N8 decides mining first). Check: dry run lists, apply commits and pushes the untrack commit.
- P2 One-time delete of the 41 `~/.akrogon/scratch-*` folders after N7, each checked for a process cwd inside and symlinks into live worktrees. Owner: door at the operator's word. Check: `ls -d ~/.akrogon/scratch-*` empty.
- P3 After P1, at the N5 quiet moment with N1-N4 done: the one rewrite per repo, framework first, per forks/one-rewrite.md (rehearsal in a mirror, bundle restore proof, `release-branch.yml` disabled, rebuild `release` with release-only-history's entry point and commit its map on main, in-place reset of every checkout, verify ledger archived, fresh verify baseline, akrogon redeploy). Owner: operator with the door. Check: fresh full clone pack size and known bulk blob IDs absent from every retained ref.
- P4 After P3: client cutover per N6, recording each client's updater generation; clients older than the release-runner handover get a manual cutover. Owner: operator. Check: each client holds only `tamdomasource/release`.
- P5 Any other checkout copies the files the untrack commit removes from the index before pulling it.


## Mode record

- mode 2026-12-05T09:48:32Z t57w /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/4dace0c5-aa4d-487d-918e-f0f17e4c4469.jsonl: on semi-autopilot; handed issues-retention; consultants B claude/claude-fable-5-2/high, C agy/neon/xhigh, D pi/openai/gpt-6.2-astra/high (door-created)

## Autopilot

- switch-on: INTAKE.md `## Source: operator 2026-12-05`
- consultant: B claude claude-fable-5-2 high; C agy neon xhigh; D pi openai/gpt-6.2-astra high
- signposts: operator — original in issues/chart/issues-retention/forks/signposts.md
- route: lifecycle
- handed off: akrogon issues-retention/{record-allowlist, close-drops-evidence, prune-records (blocked-by record-allowlist)}; framework release-history/release-only-history; validated by `akrogon status` in both repos
- recorded only: no seed in akrogon or framework matches the scoped work (pull 2026-12-05T10:31Z)
- usage: chart issues-retention - operator wait 41.8 min, operator turns 4; A=112955, B=107687, D=9274, C=unmeasured output (outcome partial)
- main step: broadcast of a13cde79 sent to DISCORD_WEBHOOK_URL and DISCORD_WEBHOOK_URL_2 on operator request (exit 0)
- main step: a13cde79 consultant names carry the door address (operator instruction 2026-12-05), deployed a13cde797eac, verified by B/C/D starting as ak-slot-*-t57w

## Left open

- none

Handed off 2026-12-05
