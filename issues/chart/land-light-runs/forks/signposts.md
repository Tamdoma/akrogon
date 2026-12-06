# Signposts: solo-leaf-implement

Original, held in this chart. Angles from B, C and D: slots/signposts-angles-B.md, slots/signposts-angles-C.md, slots/signposts-angles-D.md.

## Question

1. When results disagree, what counts as better?
   - 1a (recommended) Quality first: fewer review Fixes and repair rounds. A tie goes to the simpler path (A alone).
   - 1b Quality first, and a tie keeps today's workers.
   - 1c Speed first: shorter time from plan to accepted leaf.
   Steers: the metric for every later pick, how mixed evidence is called, whether parallel waves survive.

2. How much proof before the process changes?
   - 2a Past records only (timings, closed leaf reports, transcripts across all repos).
   - 2b (recommended) Past records first, then a live pilot on akrogon's next leaves with `implement: inline`.
   - 2c Past records, then a paid side-by-side replay of a few closed multi-unit leaves in both modes.
   Steers: whether this chart hands off a trial leaf or a change leaf, spend, how long the answer takes.

3. If A alone wins, which work stops using workers?
   - 3a (recommended) Leaf lifecycle only: first implement and check.fix repairs. Standalone runs and read-only helper agents (search, log reading) stay.
   - 3b First implement only. check.fix repairs keep workers.
   - 3c Everything, standalone included, and a ban on any helper agent during implement.
   Steers: worker-protocol.md and brief-template.md fate, check.fix rules, standalone rules.

4. If A alone wins, how deep and how wide is the cut?
   - 4a (recommended) Flip akrogon to A alone now, keep workers as an opt-in switch, delete the worker path in a later chart after the pilot.
   - 4b Delete the worker path from the lifecycle now, for all 12 repos.
   - 4c Keep both paths for good, with A alone as default and workers allowed for named cases.
   Steers: the `implement` config key, plan.md wave rules, rollout to client repos.

5. A big leaf with three independent parts runs slower without workers. What is the answer?
   - 5a (recommended) Charting cuts such work into separate leaves, which already run side by side (up to 10 at once).
   - 5b Accept the slower leaf.
   - 5c Keep workers for leaves above a size line.
   Steers: leaf size at charting, whether any worker exception survives.

6. Where should A's memory be wiped?
   - 6a (recommended) Only between plan.synthesis and implement, proven on its own so either change can ship without the other.
   - 6b At every A phase start (implement and check.fix).
   - 6c Nowhere: rely on compaction.
   Steers: how self-contained plan.md must be, the reset mechanism, check.fix context.

7. What limits the reset mechanism?
   - 7a (recommended) Akrogon only, using hc commands that exist today, and it must work on every harness A runs on (claude, codex, pi, agy).
   - 7b herdr-core may change too, if a built-in reset command is cleaner.
   - 7c Claude first, other harnesses best effort.
   Steers: kill-and-restart versus in-place /clear, repo scope, which harness quirks block shipping.

## Taken

Operator reply, 2026-12-05, verbatim:

1a | 2 - We need to taste it on a fake case that you can come up with. | 3a | 4a | 5a - Make sure to cut even Akrogon to max four leaves at the same time. There's an option for that. We did it in the framework repo, but we need to do it here as well. | 6a | 7a | There are two reasons for changing this. First of all, I think splitting into smaller sub agents is more expensive. And the second thing is, I'm hitting my limits with Devon subscription when I'm using it in Pi, when I have multiple, multiple, multiple sub agents working at the same time. But also, base all of your analysis not just on testing it out here, but also look at what the experts are saying in the last two or three months. They're moving away from so many sub agents, and we're already having leaves instead.

Account (A): the session puts fewer review Fixes first, with ties going to A alone. The proof is a trial on a synthetic leaf the door designs, run both ways, plus the past records and practitioner sources from roughly 2026-09 to 2026-12. The operator's reasons are cost, and hitting subscription usage limits when pi runs many subagents in parallel. A positive result changes leaf implement and check.fix only, on akrogon first, with workers kept as an opt-in until a later chart deletes them. Wide work is split at charting into leaves, and akrogon now runs at most 4 leaves at once. A's memory is wiped only between plan.synthesis and implement, proven separately, built in akrogon only on existing hc commands, and working on all four harnesses. Given up: speed on wide leaves, and client-repo rollout in this session.

Step on main done 2026-12-05: `max_active: 4` added to issues/config.yaml; `akrogon config` at the registered root prints `repo_max_active: 4`.

## Needs

- N1 pending (door reading: not needed under 4a): client repos' `issues/config.yaml` changes (implement mode). Needed only if 4b or a pilot beyond akrogon. Purpose: flip the mode there. Destination: authorization record in this file. Done: operator yes or no.
- N2 pending: `~/.akrogon/config.yaml` edits (slot A model or effort). Needed only if the evidence says A needs more effort when it writes all the code. Destination: authorization record in this file. Done: operator yes or no.
- N3 pending: release and in-flight leaves. The skill change reaches every repo's seats at the next release link. Purpose: choose whether leaves mid-implement finish under the old rule or dispatch is paused. Destination: this file. Done: operator choice.
- N4 pending (door reading: not needed under 7a): herdr-core changes and hc reinstall. Needed only if 7b. Destination: authorization record in this file. Done: operator yes or no.
- Paid runs (pilot sessions, replay under 2c): covered by the standing grant of 2026-11-23, no row needed.
- Keys and accounts: none new.

- 2026-12-06 changed list (akrogon-speed, operator door message 2026-12-06): N5 pending: `~/.akrogon/config.yaml` edits (seat model, effort or `max_active`). Needed only if an akrogon-speed pick changes a seat's model or effort or the machine-wide cap. Purpose: apply that pick. Destination: authorization record in this file. Done: operator yes or no. N6: paid trial runs for akrogon-speed measurements and leaf proofs, covered by the standing grant of 2026-11-23, no answer needed. Keys and accounts: none new.

- 2026-12-06 land-light-runs (door t126, added by operator "2a"): needs none; the load test is free host CPU on the framework repo through run-check.
- 2026-12-06 N7 (land-light-runs, operator "N7a"): pause framework and akrogon once the current framework land ends, run the load test (~90 min), unpause right after.
