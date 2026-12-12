# Chart and handoff shapes

Read before creating a chart or handing off. Paths below are relative to the authoritative registered root from `akrogon config` (`repo` identifies the key in `repos`), not an issues copy in a worktree. When effective config reports `repo: none` (the literal string `none` from `effectiveConfig`), chart locally and stop before leaf handoff until a registered destination is available.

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

- breach: <each observed boundary breach, first in the section>
- switch-on: <INTAKE.md reference carrying the operator's verbatim words>
- consultant: <each named consultant; each loss with its reason, the charts run without it and ignored late returns>
- signposts: <operator | A> — who answered the session's signposts, and the path of the chart holding the original
- route: <lifecycle | direct>
- handed off: <each leaf handed off>
- main step: <each completed step on main or lesson write for handed work, excluding Waiting-step completions, which are recorded under Done steps>
- dropped: <each dropped waiting step, pointing at its Done steps line>
- wait: <the needs-sheet row or prerequisite the chart waits on, with its status — pending rows stay pending, a late find's row shows the notice result> — next: <next step>
- proposal: <the proposed destination, its goal, the criterion that cannot pass without it, the waiting chart and the fixed question>; one line per proposed destination, written beside that chart's wait: line
- pick against recommendation: <the round, the pick and its reason>
- recorded only: <each seed match, flaky test or failed leaf outside the handed list>
- closed: <each report A closed at the handoff review, with its reason>
- friction: <observed friction>
- usage: <the linked usage lines>

## Direct attempt

<only on the direct route, written at attempt start and updated through landing; the leaf's `state.yaml` tracks phases, seats and work>

- slug: <the leaf slug, naming the worktree and the owner folder `issues/open/<chart-slug>/`>
- landed SHA: <sha pushed, after landing>
- trigger: <growth stop trigger, or none>

## Left open

<written after an end marker is appended and placed above it: each `akrogon status --reports` line naming this chart as a `- ` item, or `- none`>
```

Owed work is later work a fork's Taken or the operator's words commit someone to act on or observe; the test is the agreed action or observation, never the trigger's likelihood. Everything else is an exclusion, which may name unwatched reopen evidence, and Off route holds exclusions only. Same-repo code consuming another leaf's merged output is a leaf with `blocked-by`, not a waiting step. Everything else owed is one bullet under `## Waiting steps`, opening `- Owner:` and naming origin (the fork path or the operator's words), action, a free read-only due check and a done check; a count in a step carries its baseline, population and evidence source. No owner, no step: the fork goes back. A waiting step never waives prerequisites, approvals or required proofs, and never replaces the withheld-source closure rule. Plain `akrogon status` names each chart holding a waiting step, and `akrogon prune` leaves such a chart untouched.

A step leaves `## Waiting steps` when done, moot (its target no longer exists or already holds the result, with the observed fact's path or command), superseded (record path) or withdrawn (operator words): the door deletes it and writes one dated line under `## Done steps`, the one record, as `- <date> <ground>: ...` carrying origin and the proof, observed fact, superseding record path or operator words, so no line parses as a chart marker. A trigger that can no longer fire is not a drop ground by itself. Before repeating an action the door rechecks the target.

The CHART.md carries `## Mode record` for every chart, empty until a mode or handover entry lands — under autopilot one `- mode` line is appended per mode change (on, off, changed list, "continue <mode value>") with its time, A's hc address and A's transcript path, the latest entry governing — and, under autopilot, `## Autopilot`, written as the pass goes with every line a `- ` list item so no line parses as a chart marker; it records observed states only, never "started" or "merged" without evidence. Preserve useful territory-map findings under the relevant chart section or fork. After valid handoff, append `Handed off <YYYY-MM-DD>` on its own line to CHART.md without moving it. The markers are `Handed off <YYYY-MM-DD>`, `Closed <YYYY-MM-DD>`, and `Held <YYYY-MM-DD>`, each beginning its own line, with the last marker in the file authoritative. A later change to a handed-off chart's contracts becomes new intake, not an edit to emitted contracts. A CHART.md created for a next chart with no folder holds `pending map by fresh A (<seed path, legacy path or operator note reference>)` under Destination plus the Mode record, plus a verbatim copy of the session's `forks/signposts.md` naming the chart that holds the original, and no INTAKE.md, until fresh A writes the Destination after its map. The `handover` and `continue <mode> (handover <time>)` entries are appended on a chart switch per `handover.md`, so a fresh session resumes where the switch left off — the same handed list under Semi-autopilot or Full autopilot, the named chart under No autopilot.

`forks/signposts.md` is a fork file in fork shape — `## Question`, `## Findings`, `## Taken`, then `## Needs` — holding the session's signposts: the ranked priorities, hard limits and the order or drop of the session's charts, plus the session's dropped charts or seeds listed in the original. `## Question` keeps the round as printed, from the opening paragraph through the last question, the reply key and the challenge check, drawings included, with no needs rows. `## Findings` keeps the research returns. `## Taken` holds the reply verbatim, or under Full autopilot A's picks labelled as A's, plus one short account naming, per answer that chose a printed route, the traps the taken route was shown to avoid. `## Needs` is its own section after `## Taken` and the only place the needs rows live: the session's needs sheet, one line per row with status (pending, supplied, late). The original lives in the chart where the round ran and names it; every other chart of the session gets a verbatim copy at folder creation, naming the chart that holds the original, and a correction or a changed row status is appended to the original with its date and re-copied verbatim to the session's open charts, so a copy cannot drift from the original. The reply sits under `## Taken` so `akrogon status --charts` counts it taken:

```markdown
# Signposts: <chart-slug>

## Question

<the round as printed: the opening paragraph, every question in full with its drawings, the reply key and the challenge check, no needs rows>

## Findings

<the research returns>

## Taken

<the operator's answers verbatim, or A's picks labelled as A's; a short account naming, per answer that chose a printed route, the traps the taken route was shown to avoid>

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

```markdown
# <fork title>

## Question

<one or more Q blocks, each holding the precise question>

### Carries

<existing locks, related fork paths and verbatim operator corrections>

## Findings

<grounded evidence; who raised each point named by chart, batch and label, or by seat letter for a skipped batch, pointing at the batch's merged file in slots/merged/; and remaining disagreements>

## Taken

<operator answer verbatim, reason and foreclosed alternatives; under autopilot, A's own pick with its reason, rejected options and standing consultant dissent, labelled as A's>
```

One fork file holds one or more questions that are always presented together on one screen. A fork is taken when every material question in it is taken; partial answers stay under `## Findings` and `## Taken` is written only then. Append each explicit operator correction with its date, preserve earlier answers, and treat the last appended correction as binding only for the answer it changes. Unresolved questions have no invented Taken. A question sharp enough to travel alone gets its own fork file even while blocked. Work whose question is not sharp stays in Fog. Ruling work out records the reason in Off route instead of pretending a fork was taken. Reshape the remaining questions after each answer. A fork file with no operator answer — or, under autopilot, no pick recorded as A's — under `## Taken` is open and appears in CHART.md's Open forks list in the order it will be taken, next first.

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

## Handoff tree

One issue uses `issues/open/<issue>/<leaf>/`. Two or more grouped issues use:

```text
issues/open/<epic>/
  EPIC.md
  <issue>/
    ISSUE.md
    <leaf>/
      brief.md
      design.md
      readiness.yaml
      state.yaml
  <other-issue>/
    ISSUE.md
    <other-leaf>/
      brief.md
      design.md
      readiness.yaml
      state.yaml
```

EPIC.md lists immediate issues, ISSUE.md lists immediate leaves, each one line per child with purpose:

```markdown
---
slots:
  a: { harness: claude, model: opus, effort: high }
  b: { harness: codex, model: gpt-6.1-sol, effort: medium }
---

# Epic: <epic>

- [<issue>](<issue>/ISSUE.md): <purpose>
- [<other-issue>](<other-issue>/ISSUE.md): <purpose>
```

```markdown
---
slots:
  a: { harness: claude, model: opus, effort: high }
  b: { harness: codex, model: gpt-6.1-sol, effort: medium }
---

# Issue: <issue>

- [<leaf>](<leaf>/brief.md): <purpose>
```

Container indexes hold no lifecycle state or global order; their optional `slots:` front matter is seat configuration. An index may open with a front matter block holding `slots:` and no other key. Detection is literal: the file's first line must be `---` and a later `---` must close the block, so the door places it at the very top. `slots:` accepts only keys `a` and `b`, each optional, and each present seat is exactly `{harness, model, effort}`. Every value must be nonblank after trim and its decoded value must contain no `'` or `"` character, so YAML delimiters are fine: `model: 'opus'` decodes to `opus`. The `harness` value names a template in the machine `config.yaml` `harnesses:` map. The nearest set seat wins per seat: `ISSUE.md`, then `EPIC.md`, then repo `issues/config.yaml`, then machine `config.yaml`. An issue inside an epic may carry its own block for its leaves. The door writes the block into the chosen owner's index before any leaf `state.yaml` is written, and `state.yaml` carries no seat field. Slugs are lowercase hyphenated words without ordering markers. Leaf slugs are unique across the proposed handoff and existing open/closed leaves in the destination repo. Independently checkable outcomes can run in parallel, even when files overlap; only actual prerequisites enter blocked-by.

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

## Leaf files

```markdown
# Brief: <leaf>

## What

<bounded change and observable outcome>

## Why

<problem this solves>

## Done-criteria

1. <an observable result in this leaf's ownership, never a test file, assertion or test count; proof may be a command the destination's `checks` already run (never a `merge_checks` command, and never one the leaf adds to `checks`, which holds only repo-wide invariants) or the own-test, real-outside-call, live-run and model-choice forms standing-design.md allows, taken in its proof-order line, the model-choice form being the record's function checks plus the reviewing seat's reading under standing-design's model-choice line; no repo-health claim outside leaf ownership>
```

```markdown
# Design: <leaf>

## Binding decisions, verbatim

<each applicable binding decision, retaining heading, answer, reason and
foreclosed alternatives>

<installed path of standing-design.md, then the current interpretation: how its rules apply to this leaf>

## Held disagreements

<present only when needed; each entry opens "not a decision, the decision stands" and names what it is against, the fact, evidence, consequence, who raised it named by chart, batch and label or by seat letter for a skipped batch, and its state: kept by the operator on <date>, unanswered, overruled by A at leaf review on <date> with A's reason, dropped or decided by A under autopilot on <date> with A's ground, or set to the tie test in this leaf (the report resolves it)>

## Tie block

<present only when a tie needs settling by a test in this leaf. The defended option gets a `## Held disagreements` entry in the state "set to the tie test in this leaf", which the report resolves, and the design is not edited. The door judges eligibility at charting: one small differing part behind a named shared boundary, the differing part in one leaf, and an existing quick local check that is not paid or live>

- Options: <the two options by defining mechanism>
- Shared boundary: <where they diverge and the one small part that differs>
- Outcome both owe: <the outcome both options owe>
- Deciding property: <the property with its one-right-answer source, a realistic input plus the contract or priority that fixes the right answer>
- Deciding check: <the existing quick local check that measures it, not paid or live. Timing only as a bound with a named source>
- Preferred option: <the one the standing values favour>
- Build order: <written out for this tie by "build the other option's slice only when its result can still change the winner". For a pass-or-fail check, preferred first and the other only if it fails. For an amount comparison, both slices>
- Winner rule: <complete, written out for this tie. A sole passing option wins, equal or non-separating results keep the preferred option, and both failing ends the pass under the existing `failed` stop. For an amount comparison it names its direction (more or fewer wins), passing means meeting the outcome both owe, and equal means the same exact count or, for a timing bound, inside its named margin>
- Brief criterion: <write one done-criterion in the brief. The final diff keeps only the option the rule picks. `implementation/report.md` quotes the decisive result lines for each built slice and identifies the kept slice by commit subject and any dropped slice by hash.>
- Freeze: <the planner froze an option-neutral deciding check before any variant exists, a committed test or the recorded-run script's content hash in `plan.md`, in the normal proof order. No option-specific test is planned>

Builder steps:

- Commit the common work and run the frozen check there as baseline evidence only. The winner rule reads the built slices only.
- Build each slice as its own commit on the common commit and repair only inside the slice's named mechanism. Once the slice's targeted checks pass, run the frozen deciding check on it using the same inputs for every slice.
- Apply the winner rule to the built slices only and keep the winner on the common commit. For a pass-or-fail check, build the other slice only when the preferred one fails with a wrong product result, and switch only then, writing one line in the report on why no repair inside the mechanism turns it green. For an amount comparison, build both slices and the better passing amount in the named direction wins, with equal results keeping the preferred option.
- If a later change to the common work or the check's inputs voids the comparison, the seat that made the change reruns the rule before its next phase move, except a `check.repair` change by B goes to A under `check.fix` for the rerun. A land-time rebase changes inputs with no seat present and is a stated limit, not a rerun trigger, so the evidence stays bound to the last seat-reviewed inputs.

Report evidence, for each built slice only:

- The dropped slice's hash, the kept slice's commit subject and decisive lines, and one line on any switch. A skipped slice is recorded as not built and not disproved and never given a hash. The report resolves the held disagreement.

Reviewing seat checks:

- Read each built slice, the dropped by hash and the kept by subject, and check the same frozen check and inputs ran on every built slice, each slice implements its named mechanism, the rule yields the kept option, and the final diff holds the winner only. A wrong switch is a Fix.

## Leaf architecture

<owned surfaces, literal interfaces, exclusions with their owners and necessary dependencies; for each state or precondition the change alters, the consumer (file and function) that relies on it and either the decision or an `Open for the plan:` question; existing code is called reusable only when its preconditions were checked against the changed state, otherwise it is an `Open for the plan:` question; functions are named without line numbers>
```

Each design is self-contained. Copy every binding decision into each affected leaf, with explicit exclusions for binding decisions that do not belong there. A seed-decision fork's `## Taken` is copied whole under `## Binding decisions, verbatim`. Each brief done-criterion that covers a `Done when:` clause names that clause, and a restatement keeps the same observable result; a clause the shapes audit refuses is a blocking finding ([Take](../SKILL.md#take)), never a silent rewrite. Door criteria for what the decision leaves open are labelled the door's, and a decision with no `Done when:` leaves the criteria an ordinary open fork. `## Held disagreements` holds each finding against a decision that the operator kept or left unanswered, and the leaf-review findings SKILL.md `## Handoff` sends there. Cross-leaf claims name an owner whose own brief/design accepts that responsibility. Known human-only prerequisites have a named owner and recorded completion before handoff.

### readiness.yaml

The door writes one `<leaf>/readiness.yaml` per leaf with all five sections, leaving unused arrays empty:

```yaml
inputs:
  - kind: env
    name: EXAMPLE_API_TOKEN
    holder: repo
    purpose: <what this input unlocks>
    consumers: [dependent-leaf-slug]
    steps: <how the operator supplies it>
    source: <where the value lives>
    done: <observable presence check>
  - kind: file
    name: ca-chain.pem
    holder: repo
    purpose: <what this input unlocks>
    consumers: [dependent-leaf-slug]
    steps: <how the operator supplies it>
    source: <where the file lives>
    done: <observable presence check>
produces:
  - name: <artifact the leaf emits>
    holder: repo
    consumers: [dependent-leaf-slug]
    save:
      entry: <store entry>
      revision: <revision tag>
      args: [<selection arg>]
      value_source: <where the saved value is read>
grants:
  - approved:
      by: <approver>
      date: <YYYY-MM-DD>
      answer: <recorded operator answer>
    principal: <agent identity>
    account: <service account>
    credential:
      name: <credential name>
      holder: repo
    targets: [<external system>]
    fixtures:
      - account: <service account>
        purpose: <why the fixture exists>
        marker: <fixture marker>
        naming: <name pattern>
        count: 1
        cleanup:
          - step: <removal step>
            identity: <who removes it>
        absence_check: <how absence is confirmed>
    operations: [<allowed operation>]
    effects: <what the operations touch>
    bounds: <non-count limits on use, or "none" for a standing entry with no such limit>
    stop_line: <never-cross condition>
  - approved:
      by: standing
      date: '2026-11-23'
      answer: '3b: every money or usage limit (paid runs, paid launches, nested runs), no operator approval'
    principal: <agent identity>
    account: <logged-in harness account>
    credential:
      name: <harness login>
      holder: <holder>
    targets: [<harness sessions>]
    fixtures: []
    operations: [<paid launch operations>]
    effects: <paid model sessions on the logged-in account>
    bounds: none
    stop_line: <never-cross condition>
retained:
  - resources: [<kept resource>]
    purpose: <why it is kept>
    owner: <responsible party>
    remove_by: <YYYY-MM-DD>
    cost: <ongoing cost>
    exposure: <who can reach it>
    cleanup:
      identity: <who removes it>
      route: <how removal runs>
    reason: <why removal waits>
proofs:
  - operation: <external operation>
    command: <command executed>
    identity: <identity used>
    target: <system exercised>
    version: <version under proof>
    date: <YYYY-MM-DD>
    result: <observed outcome>
    cleanup: <post-proof cleanup>
    limits: <what the proof does not cover>
    record: issues/chart/<chart>/forks/<fork>.md
```

```yaml
slug: sample-change
phase: plan.synthesis
created: '2026-09-11'
repo: registered-key
blocked-by: []
sources: []
```

Replace sample values with the chosen slug, creation date and registered repo key. On the direct route the door writes `ISSUE.md` under `issues/open/<chart-slug>/` and `brief.md`, `design.md` and `readiness.yaml` in its `<slug>/` folder. `akrogon direct` writes `state.yaml`, never the door. Every leaf gets `sources`, empty when unsourced. Attempts, done, fix_rounds, frozen, frozen_cited, verdict, pane, tab, prompted and worktree belong to the command and are not door-authored.

A GitHub report has exactly one completion owner, an issue or an epic: every leaf beneath that owner carries its exact identity in sources. For an epic owner, that includes leaves of every child issue. Do not distribute one identity across unrelated completion owners. Legacy source paths stay in intake provenance, not sources. One stated exception: a report whose close depends on a step on main that can only follow a leaf's merge is withheld from `sources` of every leaf whose completion could close it; the identity stays open, mirrored by `akrogon pull`, and the door makes and verifies the edit, then runs `akrogon close <id> --by <text>`, the text being the whole comment and naming what delivered it.

Each identity compared during intake resolves to one outcome. A confirmed full match with no existing owner copies verbatim into INTAKE.md under its own `Source` heading with a GitHub provenance line, and its identity goes into `sources` of every leaf under the delivering completion owner so existing completion closes it. A partial match stays open and is shown with its uncovered part. An identity already in an open or parked leaf's `sources` or another open chart's intake is shown to the operator as a conflict and is never silently reassigned. A failed or non-GitHub destination pull holds the handoff to that destination only and is reported; checking a destination never imports unrelated seeds.

## Preflight and validation

Prepare the complete contracts and the handoff review before writing. Check all proposed destination folders and index files for occupancy, including partial leaf folders without state.yaml, and refuse the handoff on any collision. Before any handoff write, also refuse an existing `issues/closed/<top-level-owner-folder-name>` and name that conflicting destination, even if empty or missing state and indexes. The completion owner is the standalone issue or the epic, not a nested child issue. Never overwrite a sentinel brief or reuse an occupied leaf destination. Refuse a leaf whose What, done-criteria or owned surfaces touch any path under `issues/`, since a leaf branch carries code only and `akrogon phase` rejects `issues/` diffs; such work is a step on main, not a leaf: the door makes and verifies it during the pass when its precondition exists, otherwise the blocked `issues/` edit is routed to `## Waiting steps`, never an Off-route entry. Check slug uniqueness across open/closed, the slugs holding a `to: merged` row in `issues/log.jsonl` (prune's cut leaves that row as the merged evidence, so a reused slug never inherits it) and the proposal. Resolve every blocked-by slug to an existing leaf folder with valid state or a proposed prerequisite, and refuse missing targets and circular prerequisites before writes. Emit prerequisite leaves before dependents so no written state names a not-yet-created prerequisite. Refuse the handoff while any fork file lacks an operator answer — under autopilot, an answer recorded as A's per `autopilot.md` counts — or `## Fog` is not empty. An A answer under autopilot never covers an approval; a `by: standing` grant entry is the door's to write and claims no operator approval, while every other approval — live-change grants, fixture retention and secret-save — stays operator-only. Refuse the handoff when a brief names an external operation with no recorded proof under the Take operation-proof rule. Refuse a handoff to a destination whose check right before the handoff review did not succeed, and name that destination. Run `akrogon preflight` at the registered root before any handoff write and refuse the handoff on non-zero exit, handing the printed remediation to the operator.

Read the briefs as an implementer: each criterion can be fulfilled within ownership and dependencies, cross-leaf promises have a matching owner, all binding decisions have a home or explicit exclusion, and known human prerequisites are complete, and name what would make the builder guess, build something wrong, be unable to prove a criterion, or mix up a person, message or money. That sentence is the implementer reading, and it is the one review instruction every peer gets at leaf review ([SKILL.md](../SKILL.md#handoff)), quoted whole and alone; the rest of this paragraph is A's audit and is never sent to peers. A done-criterion states an observable result in the leaf's ownership, never a test file, assertion or test count; proof may come from a command in the destination's blocking `checks` or the own-test, real-outside-call, live-run and model-choice forms standing-design.md allows, taken in its proof-order line, the model-choice form being the record's function checks plus the reviewing seat's reading under standing-design's model-choice line; the audit refuses a criterion naming a test file, assertion or test count, citing a `merge_checks` command or claiming repo health outside leaf ownership, refuses a live-run done-criterion that runs sessions one after another without naming the shared resource that forces serial order, and refuses a live-run done-criterion that names a session count, which belongs in the handoff review line, refuses a live-run done-criterion requiring a fresh or full replay unless it names the fresh-start, order, live-interaction or whole-run property that recorded output with real consumers cannot prove. Apply the fresh paid call trigger in `## Grant reuse and paid sessions` in [lifecycle-rules.md](../lifecycle-rules.md). The audit allows a repo-wide `checks` criterion only when the chart names the property no smaller test proves, and such a criterion is proven by the leaf's own `akrogon verify` receipt; a criterion needing repeated or concurrent whole runs, or a merge-suite timing, is written as a door step after land as a land-run reading (before: the last green land on a matching base; after: the leaf's own land) or a charting measurement, never as a leaf done-criterion and never as a seat run. A cost criterion names the structural work removed, such as one browser launch per run, or less than a baseline measured on the same host with before and after recorded, and the audit refuses a guessed wall-second or CPU-second cap. The audit refuses a criterion or design line whose pass rests on a count, share, similarity score, keyword or text match standing in for a model's choice, unless the design cites the operator's words for this outcome, the outside standard or the literal contract that supplies the value, and refuses an operator stop that answers a quality call per item; each refusal names the rewrite under standing-design's model-choice line: who decides, on what evidence, and where the choice and reason are recorded. The audit refuses a product leaf whose done-criterion depends on machinery that does not exist on the destination's default branch, unless a prerequisite leaf in the same handoff delivers it and the product leaf lists that leaf in `blocked-by`, so the machinery exists at the product leaf's `AKROGON_BASE`. The audit also refuses a leaf that owns the complete stop (removal, loud refusal or running guard, per the lesson rule's Retire clause) for a lesson its `sources` trace to (a `sources` seed whose body names a `learnings/history` path) without a retirement done-criterion naming that history path; a leaf that only touches the lesson is not required to retire it. For every `blocked-by` entry the door writes into the dependent's brief, under What or Why, the output it consumes; when that output is a part the producer could merge with its own proof, the door proposes that part as a prerequisite leaf, with no count, size or duration trigger and no recorded reason for a kept bundle. Missing machinery that can be proven alone is proposed as that prerequisite leaf, with one known-good case passing and one deliberate break failing as its done-criterion; otherwise the door narrows the criterion with the operator at the handoff review. For each done-criterion the audit names the proof or charting observation that reached each pre-existing key part — a clause whose pass rests on something existing before the leaf builds — and refuses the handoff when one rests only on a proof's `limits` or on no proof. Obtain the operator's go-ahead for this concrete tree and contracts, honoring session authorization already given. The audit checks that operation-proof and key-part refusal.

A chart with a chain names the spine command and a stage table; each stage-owning leaf gets a done-criterion putting its stage in the spine and deleting obsolete stand-ins (blocked-by where it needs the spine first); the chart names the rule owner when writer and checker sit in different leaves; a slow-run leaf's brief states its repair scope and final-proof rule; and the audit refuses a stage-owning leaf without the spine criterion (rules live in standing-design.md, not restated here).

Copy the checked leaf files and immediate-child indexes to the registered root, or write them there when no peer is named or the route is direct. Write brief.md, design.md and readiness.yaml before state.yaml, and a prerequisite leaf's files before its dependents', because dispatch picks up any folder holding a state.yaml. Then run `akrogon status` there and inspect the actual result. It parses states with the command's schema, parses each leaf's readiness.yaml and checks repo/slug consistency; a readiness.yaml that does not parse fails validation. It does not prove source ownership, dependency existence or prose quality, which require the preceding audit. A failed validation is an unfinished handoff requiring repair, not permission to mark the chart handed off. A successful handoff retains the chart and original inputs, appends the handoff date and runs no dispatch; the door then moves to the next chart as SKILL.md's Drain states.
