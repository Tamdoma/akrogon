# Merged: exchange-home-notes-1

Batch relabelled (keys/exchange-home-notes-1.b64). Returns: -a6, -d9, -p6, -v1. Merged 2026-12-12 by A.

## Q1 Home

- All four pick a skill script, skills/chart-issues/scripts/exchange.ts with `send` and `collect`, importing src helpers [a6 d9 p6 v1].
- Delivery is the same for every home: the akrogon entry and the skill links both resolve through ~/.akrogon/current to one release tree, switched by one rename (src/release.ts flip, src/install.ts planSkillLinks); a deploy ran during this session (deploy.yaml 19:35:52Z, bd892b89 to 7959d93a) [d9 p6 v1 a6].
- Outside production (bench arms, a dev checkout) a bare `akrogon` resolves the installed release while the door loads the checkout's skill, so a command home skews; a script run by skill-folder path does not [v1]. This matters for the bench's two arms (forks/bench.md).
- A command owes a docs row, an argument contract and `--help`, enforced by tests/command-reference.test.ts and tests/cli-help.test.ts; a removed verb leaves a test line (`akrogon pack`) [p6]. It also puts briefs, seats.yaml and relabel keys into src [p6 v1]; skills/AREA.md and docs/reference/where-things-go.md place door-only scripts in the skill folder [v1].
- Split rejected: the wait loop needs chart knowledge (a report counts when its return file exists), so the boundary cuts through the loop [p6 d9 v1].
- Scripts are typechecked (tsconfig.json includes skills/chart-issues/scripts), formatted and tested by path (tests/door-reset.test.ts, tests/chart-usage.test.ts); relabel.ts has no test today [p6 v1].
- Measured waits: 118 wait calls over four door sessions, longest 306 s, none hit the shell timeout, 110 ended with `message` [p6].

## Precedent

- Operator 2026-11-06 (herdr-app/forks/signposts.md `## Taken`), read as "akrogon code only for starting an agent ... every other hc step is plain hc commands in skill text"; 2026-11-07 door-reset.ts "the one akrogon script besides the start step"; 2026-11-20 "the script goes into the skills scripts folder or whatever the akrogon convention is" [p6]. This chart's signposts 1a and 2a ("a script does the waiting and brief writing in one step") are later operator answers on the same point [p6 a6].

## Pitfalls for the leaf

- src/hc.ts `hc()` ends every call at 60 s unless a deadline is passed (`HC_DEADLINE_MS`) [p6]; `hcEnv` strips `HC_TERMINAL_ID`, `HC_TERMINAL_SOCKET`, `HC_SCOPE`, and only a parent's own wait wakes for a message typed to it [d9]. The wait must run with the door's own environment, not through the generic wrapper.
- Sender: a wake that brings no new return file ends collect with a pending receipt, so operator words reach A at once [p6 v1]; a supplied consultant is not a child and needs its own check [d9 v1 a6].
- Reports pasted into A's terminal (`<hc from=...>done X: path</hc>`) arrive after the tool call ends and may start extra turns [v1]. The required charting probe observes this.
- Rerun after a shell timeout: state kept on disk (prompted seats, nudges, drops), no repeat nudge or send; relabel.ts refuses an existing key and must never be rerun blindly after a post-key interruption [d9 v1].
- src/seat.ts launch prints to stdout; send's receipt stays parseable [v1].
- Blindness: receipts print label paths only, never return content or seat-to-label pairs [d9 p6 v1].
- Text and script from different releases after a mid-session deploy: arguments and receipt additive; or the door resolves its skill folder's real path at open [p6].

## A's current leaning

Skill script, as all four picked.

## Not carried

- Command home and split [none picked].

## Open

- Receipt format, JSON or lines (leaf design) [p6].
- Whether the check-scripts leaf follows the same home [v1]: door's reading, yes, same reasons.

## Rebuttal: exchange-home-rebuttal-1 (2026-12-12)

Batch relabelled (keys/exchange-home-rebuttal-1.b64): -a1, -d0, -k3. No rebuttal disputes the home.

- hc's own rule [a1]: `hc --skill` says "One `hc wait` per tool call. No loops ... a loop hides every report until it finishes." Outcome: carried: the chart-issues text states the exception and its reason (collect reads return files and the wait JSON, not the hidden report text), or the leaf uses one `hc wait --children all` with no report message from door-created consultants [a1 option, unproven]; the probe decides which.
- Operator words during collect [a1 d0 k3]: deciding by return files misreads a silent stop and an operator message that lands after a file is written. Outcome: carried: collect branches on the wait JSON's `reason` and `from`; a wake from a prompted consultant continues, any other `message` wake returns to A at once, a silent stop gets the nudge inside collect. Binding under 6a: an operator message reaches A no later than today (at the next wake).
- Probe wording [a1 d0]: "without loss" is too weak. Outcome: carried: the charting probe asserts that two close reports and one operator message give separate wakes with the right `from`, in order, including a return file written before its report is sent; it also observes whether keyboard input typed into the door wakes `hc wait` (`--help`: "a message typed into it while it worked"). If wakes merge, collect returns on every `message` wake and the leaf's saving is the stamping, lookups, seats.yaml and relabel only (110 of 118 measured waits ended on `message`).
- Extra turns [a1 against v1]: 108 of 110 reports arrived as queued attachments inside the running turn. Outcome: carried; the cost is not added by the runner. Blindness [k3]: today's report lines already name the seat before relabel, as now; unchanged.
- Bare `akrogon` from the script skews like a command home [a1]. Outcome: carried: the script imports `startConsultant` from src/seat.ts; the bench arms put their own tree's src/akrogon.ts first on the path (bench finding).
- Relabel interruption [a1 d0]: a kill after the key is written leaves returns half renamed. Outcome: carried: relabel starts only inside collect's deadline with a margin, and relabel gets a resume path that reads the existing key and finishes the renames; a nudge whose delivery is unknown after a kill stops collect, never repeats [d0].
- Launcher output [d0 v1]: `launch` and `announce` print addresses and screen text; parallel starts interleave. Outcome: carried: machine receipt kept apart from diagnostics; label-paths-only applies to a completed collect.
- Brief publication [d0]: this session sent empty briefs once. Outcome: carried: send writes every brief completely before any launch or send, and refuses an empty brief.
- Skill folder pinned at open [k3 p6 against d0]: older releases are pruned after 24 hours, so a parked chart can resume on a deleted path. Outcome: carried: the door resolves the real path at open; a missing pinned path or a release switch between send and collect stops collect without relaunch or relabel.
- A third form `run` (send then collect in one call) for exchanges where A writes no note [k3]: 4 of 6 exchanges in 1-fork autopilot charts. Outcome: carried into the leaf design as the default for those exchanges.
- check-scripts home [a1 d0 against the Open line]: decided per script from its operations and callers; chart-cost/forks/handoff-script.md took "No handoff script". Outcome: Open line withdrawn; left to that leaf.
