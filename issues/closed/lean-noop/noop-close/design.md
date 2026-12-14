# Design: noop-close

## Binding decisions, verbatim

From issues/chart/autopilot-lean/forks/quality.md:

Correction 2026-12-14, operator verbatim: "ok, do it. and then it's provably better, right? Speed is about the same?" Taken: one more leaf, noop-close. A note whose whole premise A proves false at Open from an inspected code line or commit closes there with its chart and that proof, with no consultant exchange. Ground: runs-r2 p3q, where the patched lean door spent $6.03 with B and C on a note whose line commit 20455420 had removed, against base $1.03 closing alone in p3, with 0 review losses either way.

The operator then said, 2026-12-14: "ok, that is good enough, let's do it and move on".

Narrow exception to two locks in issues/chart/autopilot-lean/forks/signposts.md, by that correction: 1a ("Every consultant read, challenge and fresh review stays") and 3a ("Blind steps, relabelling and no prose caps stay locked") hold everywhere except a session closed at Open under this rule, where no consultant exchange runs. Exchanges that run stay blind. 6a ("No autopilot keeps what the operator sees and decides") holds through the close-or-chart question.

Current text (main at 78065750):

- SKILL.md:27: > Before investigating or answering a note taken up for charting, including a note that asks the door to fix, commit or push the work itself, the door runs `bun <skill-folder>/scripts/door-open.ts` and writes the chart folder (INTAKE.md, CHART.md and seats.yaml). A note whose premise turns out absent, already fixed or not buildable still ends in its chart: the findings go under INTAKE.md `## Agent findings` and CHART.md ends with `Closed <YYYY-MM-DD>` on its own line, never with a chat answer alone. Under autopilot the door does not implement the intake's work itself. Notes skipped, dropped by the signposts or already owned get no chart folder from this rule, and the other endings (`Handed off`, `Held`, a wait) keep their own rules.
- assets/autopilot.md:7: > The first reply echoes the mode, the handed work and the consultants, and says that handed-off work waits for the operator's watcher, which the door cannot check. After the door reads the handed work, the first reply previews the session's needs sheet: every foreseen supply and approval the charting will require, each with purpose and destination. The operator's words go verbatim into each handed chart's INTAKE.md, and a mode line goes into its CHART.md with the time, the door's hc address and A's transcript path; answers the operator gave before a mid-chart switch-on stay the operator's, and a session switched on mid-chart with no signposts yet asks the signposts round before A answers anything. Under Semi-autopilot or Full autopilot the signposts round is a presented round, not a wait: no chart parks on it and no chart work starts before it is answered. Under Full autopilot A answers the signposts too; its picks are echoed in the first reply, recorded as A's in `## Autopilot` (`signposts: A`), never as operator words, and may order the handed charts but never drop one — a drop A would make is recorded only, for the operator.
- assets/autopilot.md:33: > - signposts: <operator | A> — who answered the session's signposts, and the path of the chart holding the original
- docs/guide/06-charting-mode.md:71: > In its first reply, the charting agent echoes the mode, your handed list of work, the consultants, its signpost picks (recorded clearly as its own), and a preview of the session's needs sheet. It may order the charts you handed it, but it can never drop one. Any drop it would make is noted for you instead.

Read timing: SKILL.md `## Open` links no asset; tests/e2e/door-reads.e2e.ts (paid, outside the test check) asserts a No autopilot door on a buildable note does not read assets/handoff.md early, so the rule names the `Closed` steps in words without a link. That e2e is not required for this leaf.

Standing design: /home/ivan/.akrogon/current/skills/chart-issues/assets/standing-design.md applies to this leaf.

Proof order: the reviewing seat's reading; the targeted checks named in the brief. No live run in the leaf: the bench reruns p3 and p8 after merge (door-owned).

## Leaf architecture

Owned: skills/chart-issues/SKILL.md, the Open-first paragraph; skills/chart-issues/assets/autopilot.md, the first-reply paragraph (:7) and the `- signposts:` record line (:33); docs/guide/06-charting-mode.md, the first-reply sentence (:71).

Reused, preconditions checked (issues/chart/autopilot-lean/forks/quality.md `## Charting proofs`, noop-close entry): the texts above and the three tests passing at 78065750.

Exclusions:
- the handoff report-close rule and `akrogon close` (not used: the report stays open);
- assets/handover.md and Drain's move-on (a single-note session has no next chart);
- the seed-decision rules (a counting decision makes the note ineligible);
- guide and reference pages describing the normal session (docs/guide/04-a-charting-session.md:64, docs/guide/05-signposts.md, docs/reference/skills.md:16): they describe sessions with work to chart and stay;
- the bench rerun (door-owned).
