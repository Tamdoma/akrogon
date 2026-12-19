# Chart shapes

Read before creating a chart. Paths below are relative to the authoritative registered root from `akrogon config` (`repo` identifies the key in `repos`), not an issues copy in a worktree. When effective config reports `repo: none` (the literal string `none` from `effectiveConfig`), chart locally and stop before leaf handoff until a registered destination is available.

## Chart records

```text
issues/chart/<chart-slug>/
  CHART.md
  INTAKE.md
  seats.yaml                    # open time and seat transcript paths, per the door
  USAGE.md                      # last measured usage table; a rerun replaces it
  door-reset.log                # handover helper's stage lines, appended by each handover into this chart
  forks/signposts.md            # the session's signposts record (original in one chart, verbatim copy elsewhere)
  forks/<fork-slug>.md
  slots/<batch>-<X>.md           # peer returns before relabelling; briefs are <batch>-brief-<X>.md
  slots/<batch>-<X>.md.done      # a seat's marker after its return; exchange.ts removes it before each delivery and at collect's end
  slots/<batch>-task.md          # the batch's shared task exchange.ts stamps each brief from
  slots/<batch>-exchange.json    # exchange.ts batch state: seats and deliveries, never committed
  slots/<batch>-<label>.md       # relabelled returns A reads
  slots/keys/<batch>.b64         # relabel keys, committed
  slots/merged/<batch>.md        # merged file per batch, committed
  direct/                       # charting-probe captures
    <owner>/                    # dropped direct attempt's owner folder, including ISSUE.md and the leaf
```

Charts stay here after handoff. They have no state.yaml or lifecycle phase. Create forks/ even for a fully settled direct item. On resume, CHART.md points to the selected fork and its context rather than requiring a full chart reread.

Grading a chart reads its committed keys and merged files after the local returns are gone: decode a key with `base64 -d`, then join each entry to `seats.yaml` by its session path when known. With no session match, `unknown` included (an unknown session is never recorded), attribution stays unknown: address and time are never evidence on their own, because `seats.yaml` entries hold no time and addresses repeat across hc sessions. The configured model is not an observed one, and a supplied consultant's model is not recorded. Keys and merged files are committed only where the repo's allowlist block holds the two lines that `akrogon init` or `akrogon prune --apply` writes; until then they stay ignored.

```markdown
# Chart: <destination>

## Destination

<observable outcome>

Route: <lifecycle | direct>
Checked: <time> <repo>@<sha>

## Forks taken

- [<fork>](forks/<fork-slug>.md): <settled answer>

## Open forks

- [<fork>](forks/<fork-slug>.md): <question in one line>, in the order they will be taken

## Fog

<material work in scope whose question cannot yet be stated precisely>

## Off route

<exclusions only, with reasons; an exclusion may name unwatched reopen evidence; a step on main a taken decision needs is never recorded under Off route: the door makes and verifies it during the pass when its precondition exists (config verified through `akrogon config` at the registered root), otherwise it is a Waiting steps entry>

## Waiting steps

<- none, or one `- Owner:` bullet per owed step>

## Pending steps

<older charts only: `- none`, or owed-step bullets in the older section, read and retired like Waiting steps>

## Done steps

<- none, or one `- <date> <ground>: ...` bullet per step that left>

## Mode record

- mode <time> <A address> <A transcript path>: <on | off | changed list | continue <mode value>> <detail>
- mode <time> <A address> <A transcript path>: on semi-autopilot; handed <list>; consultants <named or none>
- mode <time> <A address> <A transcript path>: on full autopilot; handed <list>; consultants <named or none>
- mode <time> <A address> <A transcript path>: handover <time> <log>: handed <remaining list>; consultants <surviving>; signposts <path or none>; instructions <verbatim with provenance and scope, or none>
- mode <time> <A address> <A transcript path>: handover <time> <log>: no autopilot next <chart>; consultants <surviving>; signposts <path or none>; instructions <verbatim with provenance and scope, or none>
- mode <time> <A address> <A transcript path>: continue semi-autopilot (handover <time>)
- mode <time> <A address> <A transcript path>: continue no autopilot (handover <time>)

Every mode entry's address is A's hc terminal and its transcript path is the one `bun <skill-folder>/scripts/transcript.ts <A address>` prints; a fresh A reads it before appending and never invents one, and an unknown path is written `-` and never matches another entry.

## Autopilot

<under autopilot only; its lines are in autopilot.md>

## Direct attempt

<only on the direct route; its lines are in handoff.md>

## Left open

<its lines are in handoff.md>
```

The `Checked:` line (one `<repo>@<sha>` per repository the chart's work lands in, sha the remote head fetched when the map or check began) stands under `Route:`; without a `Route:` line yet it stands last under `## Destination`. Charting writes it after the opening map and after each complete check; an incomplete check does not move it.

Owed work is later work a fork's Taken or the operator's words commit someone to act on or observe; the test is the agreed action or observation, never the trigger's likelihood. Everything else is an exclusion, which may name unwatched reopen evidence, and Off route holds exclusions only. Same-repo code consuming another leaf's merged output is a leaf with `blocked-by`, not a waiting step. Everything else owed is one bullet under `## Waiting steps`, opening `- Owner:` and naming origin (the fork path or the operator's words), action, a free read-only due check and a done check; a count in a step carries its baseline, population and evidence source. No owner, no step: the fork goes back. A waiting step never waives prerequisites, approvals or required proofs, and never replaces the withheld-source closure rule. Plain `akrogon status` names each chart holding a waiting step, and `akrogon prune` leaves such a chart untouched.

A step leaves `## Waiting steps` (or an older chart's `## Pending steps`) when done, moot (its target no longer exists or already holds the result, with the observed fact's path or command), superseded (record path) or withdrawn (operator words): the door deletes it and writes one dated line under `## Done steps`, the one record, as `- <date> <ground>: ...` carrying origin and the proof, observed fact, superseding record path or operator words, so no line parses as a chart marker. A numbered reply in `revisit-issues`, or its settle offer, moves a still-present bullet the same way per that skill's holder rules. A trigger that can no longer fire is not a drop ground by itself. Before repeating an action the door rechecks the target.

The CHART.md carries `## Mode record` for every chart, empty until a mode or handover entry lands — under autopilot one `- mode` line is appended per mode change (on, off, changed list, "continue <mode value>") with its time, A's hc address and A's transcript path, the latest entry governing — and, under autopilot, `## Autopilot`, written as the pass goes with every line a `- ` list item so no line parses as a chart marker; it records observed states only, never "started" or "merged" without evidence. Preserve useful territory-map findings under the relevant chart section or fork. The markers are `Handed off <YYYY-MM-DD>`, `Closed <YYYY-MM-DD>`, and `Held <YYYY-MM-DD>`, each beginning its own line, with the last marker in the file authoritative. A later change to a handed-off chart's contracts becomes new intake, not an edit to emitted contracts. A CHART.md created for a next chart with no folder holds `pending map by fresh A (<seed path, legacy path or operator note reference>)` under Destination plus the Mode record, plus a verbatim copy of the session's `forks/signposts.md` naming the chart that holds the original, and no INTAKE.md, until fresh A writes the Destination after its map. The `handover` and `continue <mode> (handover <time>)` entries are appended on a chart switch per `handover.md`, so a fresh session resumes where the switch left off — the same handed list under Semi-autopilot or Full autopilot, the named chart under No autopilot.

`forks/signposts.md` is a fork file in fork shape — `## Question`, `## Findings`, `## Taken` when answered, then `## Needs` — holding the session's signposts: the ranked priorities, hard limits and the order or drop of the session's charts, plus the session's dropped charts or seeds listed in the original. `## Question` keeps the round as printed, from the opening paragraph through the last question, the reply key and the challenge check, drawings included, with no needs rows; under Full autopilot it keeps A's decision record instead ([autopilot.md](autopilot.md)): each question with its research line (tier, source with path or URL and the date read, a one-sentence finding, and what it changed in the question) and each option with its reason and cost, with no drawing, plain-words rewrite or challenge check. `## Findings` keeps the research returns, and under Full autopilot also the evidence lines and any standing consultant dissent. `## Taken` holds the reply verbatim, or under Full autopilot A's picks labelled as A's with their reasons and the rejected options, plus one short account naming, per answer that chose a printed route, the traps the taken route was shown to avoid. `## Needs` is its own section after `## Taken` and the only place the needs rows live: the session's needs sheet, one line per row with status (pending, supplied, late). The original lives in the chart where the round ran and names it; every other chart of the session gets a verbatim copy at folder creation, naming the chart that holds the original, and a correction or a changed row status is appended to the original with its date and re-copied verbatim to the session's open charts, so a copy cannot drift from the original. In `revisit-issues` a numbered needs reply appends its dated status line (`supplied` when the need is reported obtained, no value) to the original and re-copies the original byte for byte to every open chart holding a copy; a grant or approval row is never marked supplied that way, and when the original or any open copy cannot be written the row stays unchanged everywhere. The reply sits under `## Taken` so `akrogon status --charts` counts it taken; the block below is that answered form, and while a material signpost answer is still open the file has no `## Taken` heading and `## Needs` follows `## Findings`:

```markdown
# Signposts: <chart-slug>

## Question

<the round as printed: the opening paragraph, every question in full with its drawings, the reply key and the challenge check, no needs rows; under Full autopilot, each question with its research line (tier, source with path or URL and the date read, a one-sentence finding, and what it changed in the question) and each option with its reason and cost, no drawings>

## Findings

<the research returns; under Full autopilot also the evidence lines and any standing consultant dissent>

## Taken

<the operator's answers verbatim, or A's picks labelled as A's with their reasons and the rejected options; a short account naming, per answer that chose a printed route, the traps the taken route was shown to avoid>

## Needs

<one line per needs-sheet row with status pending, supplied or late, or "none">
```

```markdown
# Intake: <chart-slug>

## Scope

<destination and proposed grouping, separate from source text>

## Provenance

- GitHub: owner/repo#12
- Legacy path: issues/open/older-report.md
- Operator: <date or message reference>

## Source: owner/repo#12

<entire mirrored report copied verbatim>

## Source: issues/open/older-report.md

<entire legacy report copied verbatim>

## Source: operator <reference>

<operator notes verbatim>

## Agent findings

<inspected evidence and interpretation, not attributed to the reporter>
```

GitHub identity comes from the mirror's `Source: owner/repo#n` line. Compare legacy repo-relative paths against legacy provenance entries, not substrings in report bodies. Deduplicate repeated identities in the current intake too. A local path never enters leaf `sources`. Keep source files unchanged and preserve copied report bytes beneath the source headings. An unsuccessful GitHub refresh supplies no permission to drain a stale mirror.

An INTAKE.md has one `## Provenance` field, never a second one. Every `- GitHub:` line under it, from the first import on, holds one whole identity (`owner/repo#n`) right after `- GitHub: `, with nothing joined to it: no second identity, no `#n` shorthand, and no note joined to the identity (no comma list, no "moved to" note, and no "filed by" note). A later source's line carries only a dated parenthetical after a space, such as `- GitHub: owner/repo#13 (<date>)`. Each distinct report gets one such line and, at its first import, its `## Source` block; a later copy of the same report, such as a decision section read at a later open, adds a dated `## Source` block and no second line. The legacy dated heading forms `## Provenance <date>` and `## Provenance (imported <date>)` are read for older records only and are never written.

Each identity compared during intake resolves to one outcome. A confirmed full match with no existing owner copies verbatim into INTAKE.md under its own `Source` heading with a GitHub provenance line, and its identity goes into `sources` of every leaf under the delivering completion owner so existing completion closes it. A partial match stays open and is shown with its uncovered part. An identity already in an open or parked leaf's `sources` or another open chart's intake is shown to the operator as a conflict and is never silently reassigned. A failed or non-GitHub destination pull holds the handoff to that destination only and is reported; checking a destination never imports unrelated seeds.

```markdown
# <fork title>

## Question

<one or more Q blocks, each holding the precise question, its research line (tier, source with path or URL and the date read, a one-sentence finding, and what it changed in the question) and each option with its reason and cost, in every mode; under autopilot these are recorded with no drawing>

### Carries

<existing locks, related fork paths and verbatim operator corrections>

## Findings

<grounded evidence; who raised each point named by chart, batch and label, or by seat letter for a skipped batch, pointing at the batch's merged file in slots/merged/; and remaining disagreements>

## Charting proofs

<present when the fork ran a charting proof: each observation and each paid probe's budget and reason, per SKILL.md `## Take`>

## Taken

<operator answer verbatim, reason and foreclosed alternatives; under autopilot, A's own pick with its reason and the rejected options, labelled as A's, with any standing consultant dissent under `## Findings`>
```

One fork file holds one or more questions that are always presented together on one screen. A fork is taken when every material question in it is taken. The block above is the taken fork: it has one plain `## Taken`, written once and only when every material question is taken. An open fork is the same block with no `## Taken` heading at all. Dates, rounds and corrections inside `## Taken` are dated lines or ### subheadings, never a decorated heading. A partial reply goes dated and verbatim under `## Findings`. Append each explicit operator correction with its date, preserve earlier answers, and treat the last appended correction as binding only for the answer it changes. Unresolved questions have no invented Taken. Write no placeholder in any section of a fork file: no line standing in for content not yet written, such as `pending` or `TBD`. A needs row's status word, `- none` where a shape asks for it, `not stated` in a seed-decision fork, and the `pending map by fresh A (<seed path, legacy path or operator note reference>)` line where a shape asks for it are not placeholders. The reader still reads the dated headings in older records — legacy `## Taken (<date>)` and legacy `## Taken, [round N[ and M], ]<date>[ (operator, verbatim)]` — read for older records only and never written. A question sharp enough to travel alone gets its own fork file even while blocked. Work whose question is not sharp stays in Fog. Ruling work out records the reason in Off route instead of pretending a fork was taken. Reshape the remaining questions after each answer. A fork file with no operator answer — or, under autopilot, no pick recorded as A's — has no `## Taken` heading and is open, and appears in CHART.md's Open forks list in the order it will be taken, next first.

A counting decision section in an imported seed ([Open](../SKILL.md#open)) is written as its own taken fork at import:

```markdown
# <fork title>

## Question

<the seed's GitHub identity and the decision section's heading line>

## Findings

<check record: each login with its `permission`, `lastEditedAt`, the pull time and the commands run>

## Taken

<the decision section verbatim, from its heading line to the end of its lock>

seed decision from <owner/repo#n>, taken at import on <date>, not asked, decided by <login>
```

A reason or alternative the section does not state is written "not stated". An operator objection is a dated correction appended under `## Taken`, earlier text kept. CHART.md `## Forks taken` points to the fork file without restating the answer. Each `Not in scope:` item goes to `## Off route` with the decision as the reason and into each affected design as an exclusion; nothing is filed for it unless the operator asks.

### seats.yaml

The door writes one `seats.yaml` per chart at Open, holding the open time and one entry per seat session:

```yaml
opened: '2026-10-06T16:34:47Z'
seats:
  - seat: A
    address: t15
    name: null
    recipe:
      harness: claude
    session: /home/ivan/.claude/projects/-home-ivan-Work-infra-akrogon/1ce71920-4c64-414b-ac1c-af56890a1c4b.jsonl
  - seat: B
    address: t6c
    name: ak-slot-b-t15
    recipe:
      harness: codex
      model: gpt-6.1-sol
      effort: high
    session: /home/ivan/.codex/sessions/2026/10/06/rollout-2026-10-06T16-40-02-0199b3c2.jsonl
spans:
  - from: '2026-10-06T16:34:47Z'
    to: '2026-10-06T17:20:05Z'
  - from: '2026-10-07T09:02:11Z'
```

`opened` is the time the door began its first pass on the chart and is never reset by a later folder or a session replacement. `address` is the seat's hc terminal and `name` its hc name, null for A and supplied consultants. `recipe` is the launch recipe a restart reuses: `harness` for every seat, plus `model` and `effort` for door-created consultants. `session` is the transcript path `bun <skill-folder>/scripts/transcript.ts <address>` prints, for every kind. A changed address or path is a new entry with the same seat letter, and an unknown path is never recorded. Outside hc `seats` is empty.

`spans` is an optional list of `{from: ISO, to?: ISO}` entries, each a half-open window `[from, to)` in which the door worked the chart; only the last entry may omit `to`, and a record without `spans` reads as a legacy window from `opened`. The door opens a span when it begins work on a chart and closes it on handoff, close or hold, when the chart waits on an approval, need or prerequisite, or before switching to another chart, keeping it open while it waits on this chart's consultants.
