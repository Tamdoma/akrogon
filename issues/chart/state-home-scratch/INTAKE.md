# Intake: state-home-scratch

## Scope

Scratch a seat makes for a leaf (such as the 15 framework copies under `~/.akrogon/scratch-*`) never outlives the work that made it, with the smallest mechanism, under the seed's operator decision (Tamdoma/akrogon#199).

## Provenance

- GitHub: Tamdoma/akrogon#199
- Operator: 2026-12-07 door t57w, full-autopilot switch-on, verbatim below (relayed request from the watch t346, confirmed by the operator's reply in the door)

## Source: watch t346, 2026-12-07 (relayed to door t57w, verbatim)

Operator (Ivan) asks you to start now on https://github.com/Tamdoma/akrogon/issues/199: seat scratch clones in the state home (~/.akrogon/scratch-*, 15 framework copies, ~18 GB from the framework hook-guard trim leaf) are never owned or removed; akrogon leftovers does not list them and prune only lists them. I removed the 15 by hand. Operator instructions: chart it on full autopilot with your consultants, take the manual route (direct leaf, it is an easy change), and use Neon AGY at high as its reviewer. No leftovers is the principle, as in #195: keep the mechanism small and minimal. Run akrogon next once the chart is done. From the akrogon watch (t346).

## Source: door t57w question, 2026-12-07 (option the operator picked, verbatim)

- **O1 (recommended)** Full autopilot with B t5p5, C t5p6 and D t5p7, on the lifecycle route. I answer the signposts and every fork. The leaf gets a `slots: b: {harness: agy, model: neon, effort: high}` block so its reviewer is AGY Neon at high. Then I run `akrogon next`. This is the closest match to "on autopilot, small and minimal".

## Source: operator 2026-12-07 (door t57w, switch-on, verbatim)

1 o1

## Source: Tamdoma/akrogon#199

# Seat scratch clones in the state home (~/.akrogon/scratch-*) are never owned or removed: 15 framework copies, ~18 GB, left after their leaf merged

Source: Tamdoma/akrogon#199
URL: https://github.com/Tamdoma/akrogon/issues/199

Origin repo: Tamdoma/akrogon

Unverified intake.

## Operator decision (Ivan Juras, 2026-12-07)

- No leftovers: scratch a seat creates is removed once nothing works on it, the same principle as Tamdoma/akrogon#195.
- c-akrogon charts the solution on full autopilot with its consultants and runs `akrogon next` after the chart is done.

## Observation

On 2026-12-07 the state home `~/.akrogon` held 15 folders `scratch-hgt-trim`, `scratch-hgt-trim-0`, `scratch-hgt-trim-engine`, `scratch-hgt-trim-effort-guard`, and so on, 1.2 GB each by `du` (about 18 GB). All were dated 2026-12-06.

- Each was a full copy of the framework repo (its own `.git`, no remote, one commit `base`, `master` branch) with 1 to 3 modified hook files, for example `.claude/hooks/infrastructure/enforcement/engine.ts` and `.claude/hooks/tests/engine.test.ts`.
- They came from the framework hook-guard trim work. The leaf `hook-guard-trim-area` merged on 2026-12-06, and `scratch-hgt` appears in its pi session `~/.pi/agent/sessions/--home-ivan-.akrogon-worktrees-framework-hook-guard-trim-area--/2026-12-06T16-00-15-479Z_…jsonl` and in `framework/issues/chart/lean-tests/retired/hook-guard-test-audit/`.
- No process had its cwd inside any of them.
- `akrogon leftovers` did not list them.
- They were removed by hand.

## Location

- The state home `~/.akrogon/scratch-*`, written by a lifecycle seat (pi) during a framework trim leaf.
- `akrogon leftovers` (`src/reconcile.ts`): does not report `scratch-*` under the state home.
- `akrogon prune`: per docs/reference/commands.md, it "lists ... every `scratch-*` folder, deleting nothing there".

## Reproduction

A seat makes ad-hoc copies of the repo under `~/.akrogon/scratch-<name>` for experiments. When the leaf merges, the copies stay. Seen once here, with 15 folders. Frequency is otherwise not provided.

## Expected behavior

Scratch a seat makes for a leaf is owned by that leaf and removed once the leaf is finished, or seats cannot write scratch into the state home at all. Nothing in `~/.akrogon` outlives the work that made it.

## Urgency

Medium. It wastes disk (about 18 GB by `du`) and clutters the state home, and nothing reports it. Workaround: delete `~/.akrogon/scratch-*` folders whose leaf is merged and that no process uses.

## Suspected cause

Supported (agent):
- Main condition: seats can create arbitrary folders in the state home, and akrogon has no owner record for them. Reconcile and `akrogon leftovers` sweep leaf worktrees, leaf temp and run roots, but not `scratch-*` in the state home. `prune` only lists them.
- Contributing condition: the seat skills give no fixed place for experiment copies that akrogon owns and removes with the leaf, for example the leaf temp folder.

Files read: docs/reference/commands.md (prune row), src/reconcile.ts (sweep sections around 1170-1225), `akrogon leftovers` output on 2026-12-07.

Not inspected: the seat skill text that led to `~/.akrogon` as the location; whether other repos' seats did the same.

Related reports: Tamdoma/akrogon#195 (closed, RAM run folders never reclaimed, same no-leftovers principle) and Tamdoma/akrogon#148 (closed, leaf run scratch kept). Searched Tamdoma/akrogon, all states: "scratch leftovers" (limit 10), "scratch state home" (limit 10), my reports since 2026-12-05 (limit 30). None covers this.

## Agent findings

- No open chart or leaf owns Tamdoma/akrogon#199 (`akrogon status --reports`: "Tamdoma/akrogon#199  none", 2026-12-07T17:56Z).
- The seed holds a counting decision section, taken at import as forks/seed-decision.md (author ivanjuras, permission admin, no body edits, pull 2026-12-07T17:56:24Z).
- The relayed words "take the manual route (direct leaf ...)" are not taken: the operator picked O1 (lifecycle route under full autopilot, where the direct route is not offered). "Neon AGY at high as its reviewer" becomes the leaf owner's `slots: b` block.
- No `~/.akrogon/scratch-*` folder exists now (removed by hand, per the seed).
- Reviewer slot model (door A t57w, 2026-12-07): `akrogon config` harness `agy: "agy --model {model}-{effort} --mode auto"`; `agy models` (agy 1.5.22) lists `gemini-4-neon-high`. Precedent: issues/closed/builder-docs/charting-guide/ISSUE.md `slots: a: { harness: agy, model: neon, effort: high }`; issues/log.jsonl rows for charting-guide (2026-11-27) carry slot A sessions under `~/.gemini/antigravity-cli/conversations/`, and the leaf closed. So `model: neon` launches a working agy seat; the leaf keeps the operator's O1 block as written.
