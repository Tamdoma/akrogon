# Chart: inline-everywhere

## Destination

Every registered repo runs one implement mode, today's inline: slot A builds alone, B does the first review alone, the `implement` config key is retired and ignored, and no registered repo's `issues/config.yaml` holds an `implement:` line (Tamdoma/akrogon#201).

Route: lifecycle

## Forks taken

- [What survives the deletion](forks/survivors.md): A's pick 2026-12-12, 1a 2a 3a 4a
- [Cutover and records](forks/cutover.md): A's pick 2026-12-12, 1a 2a 3a

## Open forks

none

## Fog


## Territory map

slots/map-merged.md (A, B, C, D, 2026-12-12). Carry from blind-merge leaf review 2, 2026-12-12: tie-test (open, blocked by relabel-returns) adds one sentence to implement-issue `## implement`; this chart's leaf keeps it and takes `blocked-by: tie-test` while tie-test is open (wording: forks/cutover.md Q4).

## Off route

- Deferred-trigger pattern (work parked with a trigger nobody counts): different mechanism under signpost 4a, filed as https://github.com/Tamdoma/akrogon/issues/206 (2026-12-12).
- Helper model on pi (hc subagent template runs devin/swe-2-1-max): different mechanism under signpost 4a (forks/cutover.md Q2), filed as https://github.com/Tamdoma/pi-extensions/issues/13 (2026-12-12).

- akrogon-session.md mentions of the old default: dated session history, left as is (map-merged.md).

## Pending steps

- 2026-12-12: owed steps here were moved to issues/chart/deferred-triggers/CHART.md `## Waiting steps` (or recorded under its `## Done steps`); this section is history.

- After one-implement-mode lands: the door confirms `~/.akrogon/deploy.yaml` records a successful deploy whose active commit contains the leaf's merge (a failed deploy is reported to the operator and this step waits), then in every registered repo from `akrogon config` lists open non-direct leaves (phase, fix_rounds, done) and `git worktree list` paths ending `-u<N>`, reporting any found to the operator with repo, slug, phase and paths, and for a leaf past or in round-0 check.review whose folder holds a slot A review file, that the file may hold an unread Fix (no client state or worktree edits), then removes the exact `implement:` line from each repo's `issues/config.yaml` on main in its own commit staging only that line (other uncommitted edits stay; framework, mdcny-ghl-data-pulls and clinique-la-roya had some on 2026-12-12), akrogon included; akrogon's self-update pushes the issues-only commits. Owner: the door (N1, signpost 3b). Waits on: the leaf's merge and its deploy. Done when: every registered repo's `issues/config.yaml` on main has no `implement:` line, `akrogon config` loads in each, and the cutover date is recorded here.

## Autopilot

- consultant: B pi openai/gpt-6.3-astra high, C claude claude-fable-5-2 medium, D pi meta/muse-wonder-full-1.0 high, door-created; restarted on entry (t63t, t63v, t63w) and before leaf reviews 1 (t63y, t63z, t640), 2 (t642, t643, t644) and 3 (t645, t646, t647)
- consultant: D (pi, meta/muse-wonder-full-1.0, t647) dropped for the session at leaf review 3: status error "API key auth failed for provider meta: Failed to resolve API key for provider \"meta\" from environment variable: META_API_KEY"; no return file; leaf review 3 ran with B and C
- route: lifecycle
- handed off: one-implement-mode (issues/open/inline-everywhere/), blocked-by tie-test; leaf reviews 1-3 (B, C, D; D dropped at 3); 9 findings of review 3 held in its design's `## Held disagreements`
- usage: USAGE.md, chart inline-everywhere - operator wait 40.8 min, operator turns 1; A=83924, B=40208, C=99595, D=64264 output
- recorded only: seed Tamdoma/akrogon#198 (pair-repair reading), #204 (blind-merge, owned), #205 (codex transcripts) are outside this chart
- pending step: after one-implement-mode lands, open a chart door to finish the deploy check, in-flight scan and the 13 `implement:` line removals (Pending steps)

- switch-on: INTAKE.md `## Source: operator 2026-12-12 message 1`

- signposts: operator 2026-12-12, original in issues/chart/blind-merge/forks/signposts.md

## Mode record

- mode 2026-12-12T09:57:44Z t57w /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/2a8dd559-524f-4483-9435-9e56ddb32a0a.jsonl: on semi-autopilot; handed inline-everywhere (Tamdoma/akrogon#201), phase-log-eacces (Tamdoma/akrogon#203); consultants B, C, D door-created, not yet started

- mode 2026-12-12T10:13:12Z t57w /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/2a8dd559-524f-4483-9435-9e56ddb32a0a.jsonl: changed list; handed phase-log-eacces (Tamdoma/akrogon#203), inline-everywhere (Tamdoma/akrogon#201), cause-first (operator signposts answer 4, 2026-12-12) on semi-autopilot; blind-merge stays no autopilot; consultants B t62s, C t62t, D t62v

- mode 2026-12-12T10:41:28Z t57w /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/2a8dd559-524f-4483-9435-9e56ddb32a0a.jsonl: handover 2026-12-12T10:41:28Z /home/ivan/Work/infra/akrogon/issues/chart/blind-merge/door-reset.log: no autopilot next blind-merge; consultants B t635, C t636, D t637 (door-created, restart on entry; recipes in seats.yaml); signposts issues/chart/blind-merge/forks/signposts.md; instructions: operator 2026-12-12 message 1, whole session: "We need to come to the best conclusion by thinking like systems thinkers. Simplicity, clarity, and elegance above all, function over form. Less code is better than more code. Removing code is better than cramming if there's a defect that's causing the problem in the first place."; operator 2026-12-12 message 1, mode: "All the other ones I want to do semi-autopilot, but this one [#204] I want to do manually": blind-merge no autopilot, then the handed semi-autopilot list inline-everywhere (Tamdoma/akrogon#201), cause-first (signposts answer 4); phase-log-eacces handed off 2026-12-12; operator 2026-12-12 message 2, register: "elid" (asked for the simpler reprint of a round with background for an informed choice); operator 2026-12-12 harness answer: "1b | 2a | 3a" (B pi openai/gpt-6.3-astra high, C claude claude-fable-5-2 medium, D pi meta/muse-wonder-full-1.0 high)

- mode 2026-12-12T12:29:13Z t57w /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/8a15a2d1-997a-4889-9682-a51facd45485.jsonl: handover 2026-12-12T12:29:13Z /home/ivan/Work/infra/akrogon/issues/chart/inline-everywhere/door-reset.log: handed inline-everywhere (Tamdoma/akrogon#201), cause-first (operator signposts answer 4, 2026-12-12) on semi-autopilot; blind-merge handed off 2026-12-12; consultants B t63p, C t63q, D t63r (door-created, restart on entry; recipes in blind-merge/seats.yaml); signposts issues/chart/blind-merge/forks/signposts.md; instructions: operator 2026-12-12 message 1, whole session: "We need to come to the best conclusion by thinking like systems thinkers. Simplicity, clarity, and elegance above all, function over form. Less code is better than more code. Removing code is better than cramming if there's a defect that's causing the problem in the first place."; operator 2026-12-12 message 2, register: "elid" (print rounds in the simplest form with background for an informed choice); operator 2026-12-12 harness answer: "1b | 2a | 3a" (B pi openai/gpt-6.3-astra high, C claude claude-fable-5-2 medium, D pi meta/muse-wonder-full-1.0 high); operator 2026-12-12, whole session, leaf review: "These changes after fix rounds for the charting need to be auto approved, you don't need to me to do approve all the time." and "Yeah, after I approve the chart, and even before the fix rounds, I shouldn't be approving the fix rounds at all." (in skills/chart-issues/SKILL.md `## Handoff` on main at ca0a11d6, not yet in the release link a14da4b4 the door runs: apply it in this session)

- mode 2026-12-12T12:29:56Z t57w /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/09b9d688-cafb-42d3-85e3-6c31d857c6ac.jsonl: continue semi-autopilot (handover 2026-12-12T12:29:13Z)

## Left open

- Tamdoma/akrogon#201  leaf akrogon/one-implement-mode

Handed off 2026-12-12
