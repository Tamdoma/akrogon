# Intake: signposts-format

## Sources

- Operator: door message 2026-12-05T14:22:09Z (semi-autopilot, today's issues handed, Q14 O1 order)
- GitHub: Tamdoma/akrogon#190, mirrored at issues/seeds/190-chart-issues-signposts-round-shows-no.md, imported 2026-12-05T18:51:31Z by A of door t126 at handover

## Source: operator 2026-12-05 mode correction (copied from issues/chart/solo-leaf-implement/INTAKE.md)

I forgot this will be full autopilot mode. I mean semi-autopilot mode. I want to do the signposts myself. Make sure the signposts cover everything, all of the directions.

## Source: operator 2026-12-05T14:22:09Z, answering Q14 (C1 #187 folded into solo-leaf-implement, then C2 #190 on its own, then C3 #185, #186, #188, #189)

o1, yes, semi-autopilot mode (especially today's issue about signposts), and I want to do signposts myself. Current consultants roster stays.

## Source: Tamdoma/akrogon#190 (issues/seeds/190-chart-issues-signposts-round-shows-no.md, verbatim)

# chart-issues signposts round shows no pitfalls avoided, future direction, weight or diagram per route, so semi-autopilot operators answer blind

Source: Tamdoma/akrogon#190
URL: https://github.com/Tamdoma/akrogon/issues/190

Origin repo: Tamdoma/tamdoma-framework

Unverified intake.

## Operator decision (Ivan Juras, 2026-12-05)

Operator's words, verbatim: "Before I answer, this gives me an idea. Even during the signposts, I need you to, in addition to effects, give me all of the pitfalls that will be avoided if we take certain routes. I want this to be a really crucial part of the framework where you actually tell me what my decision will move towards in the future. Because eventually I want to do everything in semi-autopilot mode if possible. Can you seed it into the Akrogon after you consult with the consultants on how to do this in the most elegant way so that the signpost phase, the questions, gives me the whole picture overview and even creates diagrams by default for every signpost question I answer? Something that is very simple and easy for me to understand, where the weight of the decision is known to me."

Decided:
- Every signposts question shows, for each route, the pitfalls that route avoids, in addition to what it steers.
- Every signposts question shows what the decision moves the system towards in the future.
- The signposts round gives a whole-picture overview, simple and easy to understand.
- Every signposts question gets a diagram by default.
- The weight of each decision is shown to the operator.
- Each signposts diagram is a plain fenced code block: three backticks, no language tag, on every harness and model, not written for one tool (operator, same day: "2 no tag, that's what I wanted" and "I want to make sure it's model neutral, not for specifically claude code, so hree backticks it is").
- The signposts round keeps the full question shape at the operator's simple-words level: context, research line, options with the recommendation, the diagram, how to choose, pitfalls avoided, what it steers, the reply key and the challenge check; no separate legend for the diagram (operator, same day: "Remove the how to read the diagram part" and "ok this is the great format for the signposts, just make the diagrams easier to understand").
- The diagram adds what the words cannot: it draws what each option looks like in practice (a flow with where it stops, a layout, a before-and-after list, a timeline, a decision path), each drawing captioned with its option code, with the header line "affects N decisions in M charts"; it never repeats the option bullets, gains, risks or pitfalls, which stay in the text (operator, same day: "The diagram should be easier to understand visually if it adds the value, not just repeating the abcs.").

## Observation

While running a framework door under No autopilot and switching to Semi-autopilot (2026-12-05, framework-lean session), the door printed a signposts round whose questions listed only options, a recommendation and "Affects"/"what it steers". The operator asked for pitfalls avoided per route, the future direction each answer leads to, the weight of the decision and a diagram for every question before answering, because under Semi-autopilot the signposts are the only round the operator answers.

## Location

akrogon `skills/chart-issues/assets/questions.md`, top section, the paragraph starting "The signposts round is the one light exception to this shape"; follow-through in `skills/chart-issues/assets/autopilot.md` (A's pick "names the signpost that decided it"; the pass-end line).

## Reproduction

Open a chart-issues door, reach the signposts round (or switch to Semi-autopilot mid-session). Each question carries only the question, two or three options, a recommendation and what it steers; no pitfalls-avoided line; drawings appear only when options differ in something a person sees. Every signposts round, by rule.

## Expected behavior

See Operator decision.

## Urgency

The operator plans to run most charting under Semi-autopilot, where A answers every fork from the signposts. Without the consequences of each route, the one round the operator answers is answered without seeing where it leads or how hard it is to undo. Workaround: the door writes "Affects" lines by hand, as on 2026-12-05.

## Suspected cause

The round shape deliberately strips the signposts round: `questions.md` says "The signposts round is the one light exception to this shape: each question carries only the question itself, two or three options, a recommendation and what it steers ... it carries no research line and may carry drawings under the same test." The full fork round already has a Pitfalls avoided line and drawings; the signposts exception removes them. `autopilot.md` makes the signposts the operator's only round under Semi-autopilot, so the stripped form now carries the most weight.
Whose view: agent, with the operator's request.
Files read: `/home/ivan/Work/infra/akrogon/skills/chart-issues/assets/questions.md` (destination source, line with "one light exception"), installed copies under `~/.akrogon/releases/a13cde797eacd1aea92824922e65d901561d8433/skills/chart-issues/` (`SKILL.md` `## Open` signposts paragraph, `assets/autopilot.md`), not the destination source but same text.
Not inspected: `assets/shapes.md` signposts record rules in the source tree; `tests/chart-shapes.test.ts`.
Related reports: Tamdoma/akrogon#129 (closed; autopilot needs found mid-chart, same round family), Tamdoma/akrogon#144 (closed; standing of operator decisions in seeds). Searched Tamdoma/akrogon, "signposts round", all states, limit 10; own reports since 2026-12-03, limit 30.

## Background: proposed, not decided (Claude for Ivan Juras, 2026-12-05)

Merged from four consultant notes (A, B, C, D), framework `issues/chart/framework-lean/slots/signposts-shape-merged.md`.

- Place: rewrite the first sentence of the signposts light exception in `assets/questions.md`; follow-through in `assets/autopilot.md`. No new file, script or scorer.
- One text block per signposts question, about 60 columns, always shown, replacing the option bullets. Each option is a branch with its code and `(rec)` on one, with one-line rows:
  - `leads`: where this route moves the system; no dates.
  - `avoids`: the trap this route removes and what removes it.
  - `opens`: the trap it invites, or `nothing found`.
  - `undo`: `free`, `costly after <named event>` or `one-way`, naming who must change what.
- Weight without a score: the block header holds the count of charts and forks the answer steers, equal to the entries of one `Steers:` line (chart: fork) under the block, plus the `undo` rows.
- Shared consequences printed once; "the same" and `nothing found` are valid; numbers only with a measured source; a question whose branches lead to the same place is dropped.
- Semi-autopilot picks cite the option and row ("per S1a, avoids <trap>"); the existing pass-end line adds options followed with counts and any `opens` trap that showed up.
- Proof: one small end-to-end charting run under Semi-autopilot on a throwaway repo, read by a reviewer; a record, not a permanent test (#187).

Example:

```text
S1 · What may walk control stop?  weight: 8 forks, 4 charts

 a (rec)  protections, approvals, phase order,
 |        missing inputs and outputs
 |   leads   a rule set you can read in one sitting
 |   avoids  wrong stops on wording (36-40 fleet stops)
 |   opens   a weak phase result is caught at review
 |   undo    free: one stop is added back by name
 |
 b        protections, approvals, phase order only
     leads   the same, minus the file checks
     avoids  also stops on a misnamed output file
     opens   the next phase starts on a missing file
     undo    costly after the rebuild's replays exist
```

Sources: Vano, TalkingTech, 2026-09-22 ("how expensive is it to undo?"); Hansen, goat-flow decision record template 1.19.0, 2026-11-22 ("one-way or two-way door, plus rollback or revisit triggers"); Davidson, O'Reilly Radar, 2026-10-02 (records help "as long as they don't turn every decision into a courtroom transcript").

## Agent findings

- The seed holds a section headed `## Operator decision (Ivan Juras, 2026-12-05)`; its account check and seed-decision fork are fresh A's first import step.
