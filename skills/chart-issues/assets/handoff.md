# Handoff step

Read at the handoff step: when the door first writes a leaf draft (a draft `readiness.yaml` included), prepares the handoff review or appends an end marker, whichever comes first.

## Handoff

Handoff relies on the required proof, and has no separate budget gate.

Prepare the complete contracts using this file and standing design, and present one handoff review (under autopilot, written in A's terminal and answered by A itself per [autopilot.md](autopilot.md)) with tree, scope, registered repo, relevant operator choices with every seed-decision fork, each leaf's recorded grant, paid model launches included, confirmed (`by: standing` entries are door-written and need no operator approval), and each leaf's effective seats; the review also shows the route question or the one-line refusal from `## Direct route`; the seat question is asked at this review only when the intake, map or a leaf design names model-sensitive work, defaults to writing no block, and an answer goes into a `slots:` front matter block (shape in [Handoff tree](#handoff-tree)) in the operator's chosen owner index (`ISSUE.md` or `EPIC.md`) before any leaf `state.yaml`; recognize concrete handoff authorization already supplied in the session instead of asking again. The review lists each waiting step the chart writes and each drop, with its ground and Done steps line. Right before the handoff review the door runs `bun <skill-folder>/scripts/chart-usage.ts <chart-folder> [<until>]` with `<skill-folder>` resolved to the loaded chart-issues skill directory, shows the printed lines in the review, reports the outcome word and continues on `outcome partial`, a failed measurement never holding a handoff. The door also writes its own review line for each leaf whose done-criteria need a live run, as door prose outside that script output: the session count, how many run at once with rounds counted, an estimated elapsed time and the worst case if every session hits its timeout, labelled an estimate, the existing machinery each live criterion uses, the timeout basis named as the destination's session timeout by file and value, a recorded measured case replacing that basis, or `unknown` with its reason when no basis exists; the line is information only, it never times out a leaf and never waives a criterion, and the operator approves the contract or narrows scope. One further line per leaf lists each pre-existing key part — a clause whose pass rests on something existing before the leaf builds — with the `proofs` entry that reached it and anything cut with its landing; like the live-run line it is information only, not a gate. When the chart changes the door's own skill, the review states the change reaches doors only at the next release link. A report the chart decides not to fix, finds already fixed or finds a duplicate of another is listed in the review and closed at it in every mode with `akrogon close <owner/repo#n> --by <reason>`, the reason being the whole comment; under autopilot A closes it and lists each close with its reason under `## Autopilot` `- closed:` and in the pass-end line. A done-criterion needing machinery absent on the destination's default branch is proposed as a prerequisite leaf that delivers it, proven by one known-good case passing and one deliberate break failing and listed in the product leaf's `blocked-by`, or the criterion is narrowed with the operator at this review.

Door-created consultants also restart before each leaf-review check in `## Handoff`, so each check reads in a fresh context.

When peers are named, leaf writing is a mandatory check of the exact files, after approval and before any handoff write. A writes every file it will hand off to the scratchpad, the owner index and each `state.yaml` the door writes included, and runs the audit, the collision and preflight checks and the presence check below on them. On the direct route step 1 writes the files in `issues/open/`, the peers check them there before `akrogon direct` runs, nothing is copied, and the leaf-review brief says what the command will put in `state.yaml`. Each peer still active then reads every file of each task under check, with the leaf-review brief in this file: a door-created peer in a fresh context, a supplied peer as given. A checks each returned finding against the whole task, not only the line it quotes, before changing a contract, and judges a finding only one peer reported like any other. A settles each disagreement fairly and with care, as a systems thinker weighing every side and where each choice leads down the line, within the chart's taken decisions: a finding against a seed decision or an operator answer follows the finding rule in `## Take`. A chart gets one consultant check, also when a refused handoff is approved again and returns here. A fixes every finding the task shows right, in the same files, reads from disk every passage the fix targeted in every leaf file of the task that states the same rule, a target where the edit showed no change included, and confirms the intended text is there and those passages agree before it records the finding fixed, then reruns its own audit, collision, preflight and presence checks on the changed files and sends nothing back to the consultants. A finding A does not fix goes under `## Held disagreements` in every leaf it touches: one A overrules, with A's reason, or one against a seed decision or operator answer under `## Take`'s finding rule. A finding an existing refusal covers (a missing grant or approval, a failed collision or preflight check, a decision that cannot be written or proven) or that needs a new grant, approval or seat answer still refuses the handoff. Fix rounds never go back to the operator: the handoff review's approval covers them, and A names each fix that changed the tree or scope, with the finding behind it, when it reports the handoff. Writing these entries is not a fix. Every finding gets one line with its outcome in the leaf-review batch's merged file at `slots/merged/leaf-review-<n>.md`: fixed, held with the design entry named, or wrong with its ground. A refused handoff, or a check that no peer is left to read, waits for the operator, under autopilot with one `akrogon notice --attention`. On the lifecycle route the checked files are copied unchanged into `issues/open/`, state last and prerequisites before dependents.

A leaf-review brief is written per peer and per check as `leaf-review-<n>-brief-<X>.md`, returning `leaf-review-<n>-<X>.md`, `<n>` counting the chart's checks. It holds the implementer reading from handoff.md `## Preflight and validation`, quoted whole, as its only review instruction; the absolute path of every file of each task under check; as context only, the absolute paths of the tasks those tasks name, of the reports in their sources and of the surfaces they change; whether the peer is fresh, a supplied peer counting as fresh only when the operator said so; the reading rule; and the one line that the body names no seat letter, model or harness of its writer. It asks for every finding on the tasks under check, each with its file and section, what is wrong, the evidence and what the builder would do wrong. It sets no cap on findings, no word limit and no role.

Leaf review writes one line per finding with its outcome in its merged file, `slots/merged/leaf-review-<n>.md`: fixed, held with the design entry named, or wrong with its ground.

Audit the proposed contracts as an implementer and the Take operation-proof rule, and run the preflight in this file before writing, refusing collisions by naming the conflicting destination and missing dependencies before any handoff write; the handoff.md audit also refuses a leaf owning a lesson-traced complete stop without a retirement criterion naming that history path.

Before any handoff write, run this presence check verbatim per draft leaf folder from the akrogon root two levels above `<skill-folder>`, the real path of the chart-issues skill folder as the exchange paragraph of [questions.md](questions.md) defines it, printing names only, never values:

```bash
bun -e "import {readGlobal} from './src/config.ts'; import {readReadiness, gaps} from './src/readiness.ts'; console.log(JSON.stringify(gaps(readGlobal(), readReadiness('<draft folder>')!)))"
```

`akrogon status` cannot see drafts without `state.yaml`, so this is the pre-handoff presence check; after valid writes `akrogon status` validates the emitted files.

On the direct route `Closed <YYYY-MM-DD>` follows the leaf's landing and `Held <YYYY-MM-DD>` follows abandon. After valid lifecycle handoff append `Handed off <YYYY-MM-DD>` on its own line to CHART.md, retaining the chart and source inputs in place; command dispatch remains the authority, so the handoff runs no `akrogon next` or chart phase transition and the door moves to the next chart as Drain states. The door makes and verifies a needed step on main during the pass when its precondition exists, and a waiting edit blocked on a leaf's merge or an unsourced chart is routed to `## Waiting steps` per shapes.md, never to Off route. The markers are `Handed off <YYYY-MM-DD>`, `Closed <YYYY-MM-DD>`, and `Held <YYYY-MM-DD>`, each beginning its own line, with the last marker in the file authoritative. The door runs the usage script again when it appends `Handed off`, `Held` or `Closed`. After appending any end marker, on either route, the door runs `akrogon status --reports` and writes each line naming this chart as a `- ` item into a CHART.md `## Left open` section placed above the marker, or `- none` when no line names it, so a missing section means the check did not run; any answer about whether the chart's work is handed off quotes that section.

After valid handoff, append `Handed off <YYYY-MM-DD>` on its own line to CHART.md without moving it.

```markdown
## Left open

<written after an end marker is appended and placed above it: each `akrogon status --reports` line naming this chart as a `- ` item, or `- none`>
```

## Direct route

The direct route is a second ending for the handoff: the door implements one small settled chart itself in a worktree, as seat A of a real leaf the command creates, B — the first named peer — reviews, and the merge queue lands it like any leaf. It needs no repo setting: the door offers it at its own discretion whenever the chart is eligible, and the operator can always decline.

Direct is not offered, and the review names the refusal in one line and the handoff goes to the lifecycle, when any of these holds:

- the draft needs `inputs`, `grants`, `produces` or `retained`;
- a done-criterion needs a live run or outside call during implementation (charting proofs do not count);
- more than one outcome or an unfinished dependency exists (door judgment);
- a human prerequisite is pending;
- B is not named;
- the door is not inside hc;
- the door is running under Semi-autopilot or Full autopilot (`## Autopilot`).

When eligible, the review asks one route question with the door's recommendation and a reply key: lifecycle or direct. The door may recommend lifecycle for a risky small job. Explicit direct authorization already given in the session is the answer. The chosen Build route, Direct or Lifecycle, is recorded in CHART.md as the `Route:` line. When direct is chosen:

1. Write `ISSUE.md` under `issues/open/<chart-slug>/` and `brief.md`, `design.md` and `readiness.yaml` under `issues/open/<chart-slug>/<slug>/`, the standalone-issue handoff shape with the chart slug as the owner. Create refuses if that owner holds another leaf or exists under `issues/closed` or `issues/parked`, or if the leaf slug is already taken by any open or closed leaf or holds a `to: merged` row in `issues/log.jsonl` (prune's cut leaves that row as the merged evidence, so a reused slug never inherits it). An existing folder of the slug itself still reruns.
2. Run `akrogon direct <slug> --reviewer <B address> [--source <owner/repo#n>]...`, one `--source` per delivered identity. The command probes the caller and reviewer live, creates the unlocked worktree and writes `state.yaml` with `phase: implement` and `direct: true`, seat A the caller and seat B the reviewer, no tab. Re-running it rewrites only the two seats.
3. Implement in the worktree with `implement-issue <slug> slot=A phase=implement leaf=issues/open/<chart-slug>/<slug>`, writing `<leaf>/plan.md` and `<leaf>/implementation/report.md` in the leaf folder, and finish each implement round with `akrogon phase <slug> check.review --slot A`.
4. Send `check-issue <slug> slot=B phase=check.review leaf=<absolute leaf folder> worktree=<absolute worktree> base=<ref>` with the door's hc report line. B records the sole verdict at every round. On `fix`, the door moves from `check.repair` with `akrogon phase <slug> check.fix --slot A`, repairs with the implement-issue `check.fix` form and returns the leaf to review. After a red land exit the door may run `akrogon phase <slug> merge --slot A` if HEAD still matches the recorded red top. Other land repairs go through `check.fix` and B's re-check.
5. When `merge` starts, stay in the turn and recheck at a bounded interval. Run `akrogon next <slug>` at each check so a dead land unit relaunches. The land run verifies, pushes the default branch, closes the leaf's sources and moves the owner to `issues/closed/`. On re-entry after a lost turn, read the leaf first and resume from its recorded phase.
6. On `merged`, the command sends the broadcast task to B when the repo has a configured target. Check `akrogon status <slug>` and wait for `broadcast pending` to clear and B's broadcast turn to end before reusing or restarting B. Run `akrogon next <slug>` during the wait. If the broadcast is pending and B is gone or stays busy, run `akrogon direct <slug> --reviewer <idle consultant address>` and then `akrogon next <slug>`. If B disappears after the prompt starts, its broadcast turn has ended. Write the landed SHA into the `Direct attempt` section and append `Closed`.
7. For abandon or growth stop, `akrogon direct-drop <slug> --chart <chart folder>` stops the leaf's runs, removes the worktree and branch and moves the owner folder to `<chart>/direct/<owner>`, preserving the chart's existing captures. Drop refuses for a leaf in `merge` or `merged`, if that owner destination already exists, or from inside a run-check capture of the owner. Then append `Held` for abandon. A growth stop to the lifecycle hands off a fresh slug. A task that outgrows the route mid-pass stops the leaf `failed` under implement-issue's stop rule, and the operator chooses between these continuations.

```markdown
## Direct attempt

<only on the direct route, written at attempt start and updated through landing; the leaf's `state.yaml` tracks phases, seats and work>

- slug: <the leaf slug, naming the worktree and the owner folder `issues/open/<chart-slug>/`>
- landed SHA: <sha pushed, after landing>
- trigger: <growth stop trigger, or none>
```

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

Container indexes hold no lifecycle state or global order; their optional `slots:` front matter is seat configuration. An index may open with a front matter block holding `slots:` and no other key. Detection is literal: the file's first line must be `---` and a later `---` must close the block, so the door places it at the very top. `slots:` accepts only keys `a`, `b`, `c` and `d`, each optional, and each present seat is exactly `{harness, model, effort}`. A `c` recipe enables the slot C attacker for the first review of Lifecycle leaves under that index. Omitting `c` inherits the next applicable setting. B reviews alone when no level supplies `c`. A `d` recipe enables slot D's one `harden` visit per issue under that index, for Lifecycle leaves only; omitting `d` inherits the next applicable setting, and no level supplying `d` means no harden visit runs. Every value must be nonblank after trim and its decoded value must contain no `'` or `"` character, so YAML delimiters are fine: `model: 'opus'` decodes to `opus`. The `harness` value names a template in the machine `config.yaml` `harnesses:` map. The nearest set seat wins per seat: `ISSUE.md`, then `EPIC.md`, then repo `issues/config.yaml`, then machine `config.yaml`. An issue inside an epic may carry its own block for its leaves. The door writes the block into the chosen owner's index before any leaf `state.yaml` is written, and `state.yaml` carries no seat field. Slugs are lowercase hyphenated words without ordering markers. Leaf slugs are unique across the proposed handoff and existing open/closed leaves in the destination repo. Independently checkable outcomes can run in parallel, even when files overlap; only actual prerequisites enter blocked-by.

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

<present only under autopilot, when a tie needs settling by a test in this leaf; its lines, builder steps, report evidence and reviewing seat checks are in autopilot.md `## Tie block`>

## Leaf architecture

<owned surfaces, literal interfaces, exclusions with their owners and necessary dependencies; for each state or precondition the change alters, the consumer (file and function) that relies on it and either the decision or an `Open for the plan:` question; existing code is called reusable only when its preconditions were checked against the changed state, otherwise it is an `Open for the plan:` question; functions are named without line numbers>
```

Each design is self-contained. Copy every binding decision into each affected leaf, with explicit exclusions for binding decisions that do not belong there. A seed-decision fork's `## Taken` is copied whole under `## Binding decisions, verbatim`. Each brief done-criterion that covers a `Done when:` clause names that clause, and a restatement keeps the same observable result; a clause the handoff.md audit refuses is a blocking finding ([Take](../SKILL.md#take)), never a silent rewrite. Door criteria for what the decision leaves open are labelled the door's, and a decision with no `Done when:` leaves the criteria an ordinary open fork. `## Held disagreements` holds each finding against a decision that the operator kept or left unanswered, and the leaf-review findings handoff.md `## Handoff` sends there. Cross-leaf claims name an owner whose own brief/design accepts that responsibility. Known human-only prerequisites have a named owner and recorded completion before handoff.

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

## Preflight and validation

Prepare the complete contracts and the handoff review before writing. Check all proposed destination folders and index files for occupancy, including partial leaf folders without state.yaml, and refuse the handoff on any collision. Before any handoff write, also refuse an existing `issues/closed/<top-level-owner-folder-name>` and name that conflicting destination, even if empty or missing state and indexes. The completion owner is the standalone issue or the epic, not a nested child issue. Never overwrite a sentinel brief or reuse an occupied leaf destination. Refuse a leaf whose What, done-criteria or owned surfaces touch any path under `issues/`, since a leaf branch carries code only and `akrogon phase` rejects `issues/` diffs; such work is a step on main, not a leaf: the door makes and verifies it during the pass when its precondition exists, otherwise the blocked `issues/` edit is routed to `## Waiting steps`, never an Off-route entry. Check slug uniqueness across open/closed, the slugs holding a `to: merged` row in `issues/log.jsonl` (prune's cut leaves that row as the merged evidence, so a reused slug never inherits it) and the proposal. Resolve every blocked-by slug to an existing leaf folder with valid state or a proposed prerequisite, and refuse missing targets and circular prerequisites before writes. Emit prerequisite leaves before dependents so no written state names a not-yet-created prerequisite. Refuse the handoff while any fork file lacks an operator answer — under autopilot, an answer recorded as A's per `autopilot.md` counts — or `## Fog` is not empty. An A answer under autopilot never covers an approval; a `by: standing` grant entry is the door's to write and claims no operator approval, while every other approval — live-change grants, fixture retention and secret-save — stays operator-only. Refuse the handoff when a brief names an external operation with no recorded proof under the Take operation-proof rule. Refuse a handoff to a destination whose check right before the handoff review did not succeed, and name that destination. Run `akrogon preflight` at the registered root before any handoff write and refuse the handoff on non-zero exit, handing the printed remediation to the operator.

Read the briefs as an implementer: each criterion can be fulfilled within ownership and dependencies, cross-leaf promises have a matching owner, all binding decisions have a home or explicit exclusion, and known human prerequisites are complete, and name what would make the builder guess, build something wrong, be unable to prove a criterion, or mix up a person, message or money. That sentence is the implementer reading, and it is the one review instruction every peer gets at leaf review ([handoff.md](#handoff)), quoted whole and alone; the rest of this paragraph is A's audit and is never sent to peers. A done-criterion states an observable result in the leaf's ownership, never a test file, assertion or test count; proof may come from a command in the destination's blocking `checks` or the own-test, real-outside-call, live-run and model-choice forms standing-design.md allows, taken in its proof-order line, the model-choice form being the record's function checks plus the reviewing seat's reading under standing-design's model-choice line; the audit refuses a criterion naming a test file, assertion or test count, citing a `merge_checks` command or claiming repo health outside leaf ownership, refuses a live-run done-criterion that runs sessions one after another without naming the shared resource that forces serial order, and refuses a live-run done-criterion that names a session count, which belongs in the handoff review line, refuses a live-run done-criterion requiring a fresh or full replay unless it names the fresh-start, order, live-interaction or whole-run property that recorded output with real consumers cannot prove. Apply the fresh paid call trigger in `## Grant reuse and paid sessions` in [lifecycle-rules.md](../lifecycle-rules.md). The audit allows a repo-wide `checks` criterion only when the chart names the property no smaller test proves, and such a criterion is proven by the leaf's own `akrogon verify` receipt; a criterion needing repeated or concurrent whole runs, or a merge-suite timing, is written as a door step after land as a land-run reading (before: the last green land on a matching base; after: the leaf's own land) or a charting measurement, never as a leaf done-criterion and never as a seat run. A cost criterion names the structural work removed, such as one browser launch per run, or less than a baseline measured on the same host with before and after recorded, and the audit refuses a guessed wall-second or CPU-second cap. The audit refuses a criterion or design line whose pass rests on a count, share, similarity score, keyword or text match standing in for a model's choice, unless the design cites the operator's words for this outcome, the outside standard or the literal contract that supplies the value, and refuses an operator stop that answers a quality call per item; each refusal names the rewrite under standing-design's model-choice line: who decides, on what evidence, and where the choice and reason are recorded. The audit refuses a product leaf whose done-criterion depends on machinery that does not exist on the destination's default branch, unless a prerequisite leaf in the same handoff delivers it and the product leaf lists that leaf in `blocked-by`, so the machinery exists at the product leaf's `AKROGON_BASE`. The audit also refuses a leaf that owns the complete stop (removal, loud refusal or running guard, per the lesson rule's Retire clause) for a lesson its `sources` trace to (a `sources` seed whose body names a `learnings/history` path) without a retirement done-criterion naming that history path; a leaf that only touches the lesson is not required to retire it. For every `blocked-by` entry the door writes into the dependent's brief, under What or Why, the output it consumes; when that output is a part the producer could merge with its own proof, the door proposes that part as a prerequisite leaf, with no count, size or duration trigger and no recorded reason for a kept bundle. Missing machinery that can be proven alone is proposed as that prerequisite leaf, with one known-good case passing and one deliberate break failing as its done-criterion; otherwise the door narrows the criterion with the operator at the handoff review. For each done-criterion the audit names the proof or charting observation that reached each pre-existing key part — a clause whose pass rests on something existing before the leaf builds — and refuses the handoff when one rests only on a proof's `limits` or on no proof. Obtain the operator's go-ahead for this concrete tree and contracts, honoring session authorization already given. The audit checks that operation-proof and key-part refusal.

A chart with a chain names the spine command and a stage table; each stage-owning leaf gets a done-criterion putting its stage in the spine and deleting obsolete stand-ins (blocked-by where it needs the spine first); the chart names the rule owner when writer and checker sit in different leaves; a slow-run leaf's brief states its repair scope and final-proof rule; and the audit refuses a stage-owning leaf without the spine criterion (rules live in standing-design.md, not restated here).

Copy the checked leaf files and immediate-child indexes to the registered root, or write them there when no peer is named or the route is direct. Write brief.md, design.md and readiness.yaml before state.yaml, and a prerequisite leaf's files before its dependents', because dispatch picks up any folder holding a state.yaml. Then run `akrogon status` there and inspect the actual result. It parses states with the command's schema, parses each leaf's readiness.yaml and checks repo/slug consistency; a readiness.yaml that does not parse fails validation. It does not prove source ownership, dependency existence or prose quality, which require the preceding audit. A failed validation is an unfinished handoff requiring repair, not permission to mark the chart handed off. A successful handoff retains the chart and original inputs, appends the handoff date and runs no dispatch; the door then moves to the next chart as SKILL.md's Drain states.
