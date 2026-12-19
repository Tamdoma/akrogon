# A charting session

Charting turns a rough idea or bug report into settled written decisions before anyone writes code, so your coding agents build what you asked for instead of guessing.

This chapter follows one example job across all five pages: **adding a weekly client report export to `client-portal`**, a made-up internal reporting app your agency uses for client accounts. Every session runs the same way whether you are adding a feature, fixing a bug, or working through a queue of reports.

## Where you chart: the `c-` tab

All charting happens in the `c-` tab (`c-client-portal`) inside your repository's herdr space, beside your terminal (`t-`) and watcher (`w-`) tabs. See [Your three tabs](03-your-three-tabs.md) for how to create the space and what runs in each tab.

## Opening a session

Open your charting agent in `c-client-portal` and start `/chart-issues` with a plain-English request, naming any **consultants** you want beside it:

```text
/chart-issues Add a weekly client report export to client-portal. Consultants: slot B claude, claude-fable-5-2, high effort; slot C agy, gemini-4-neon, xhigh effort.
```

![Opening a session in the c- tab: your request with its consultants, the start checks akrogon pull, akrogon flaky, akrogon status and waiting-step due checks, then a first reply that confirms the consultants, the Charting mode and who answers the signposts.](../pictures/opening-a-session.svg)

While charting, consultants sit in slots B, C, D, and a Lifecycle task later gets its own fresh slot B (the reviewer).

You can also start `/chart-issues` with no note to work through open GitHub issues. At the start of a session, the charting agent runs `akrogon pull` to mirror open GitHub issues locally into `issues/seeds/` as **seeds** (unverified reports before they are charted). It also runs `akrogon flaky` and `akrogon status` to show any flaky (intermittent) tests or tasks stopped in `failed` that you might want to bring in, and runs the due check of every waiting step across the repository's charts, showing due steps first.

In its first reply, the charting agent confirms three things:

1. Which consultants are active (or that it is working alone).
2. Which **Charting mode** is active (`No autopilot` by default).
3. Who will answer the session's **signposts**.

When a session's only intake is one note, with no operator decision section that counts, and the charting agent proves on the remote default branch that the whole note is false, it can end there with no consultants, signposts, needs sheet, or territory map. Under No autopilot it shows the proof and you answer `close` or `chart`; under autopilot it closes the chart itself. A linked GitHub report stays open for you to close.

### Coming back to a chart

After a few days away, go back to the `c-` tab and type `/revisit-issues`. It tells you where the chart stands and whether it still makes sense. Nothing in the chart changes until you reply.

It picks the chart this tab worked on last. Name another one with `/revisit-issues <chart>`. When it finds no chart for this tab, it first prints every live step only you can do and every still-open needs row in the repo in full, then lists the open charts and asks which to read. When another terminal holds a chart, replies touching its files are not written and the report names the blocked record and where the reply must go. One exception: for a handed-off or closed chart whose last tab is gone (`hc` answers for this tab and reports that tab `not_found`): only dated lines, settled-step retirements, a `- none` in an emptied field and a missing done-list heading can still be written in that chart, nothing else, and the report says the holder is gone.

For an unfinished chart the report has five short parts:

1. **What this is**: the chart and its goal.
2. **What is done**.
3. **What changed and what it means**: work that landed, other charts, and whether each wait is still real.
4. **What is left**, with anything that could not be checked.
5. **One next step**, with the exact words to reply.

If a question is waiting for your answer, it follows in full, with what landed worked in. A finished chart gets a shorter report: what happened to the work it handed off, and which other charts are open. Either way, the report then prints every live step only you can do and every still-open needs row in the whole repo in full, grouped by chart, ended charts included (approvals, names or keys to supply, and needs such as a login), each with its context, what it blocks, and a recommendation. Steps already settled are listed in one line each, and that list ends with one numbered offer to record them.

Every item has a unique number across all charts. Later or unresearched questions and one-line entries are numbered for reference only. For items you can answer, reply with the number and the printed word or code, such as `2 1a` for the current question or `4 approved` for a step; a bare `yes` or `continue` never answers a numbered item.

| Your reply                                                            | What happens                                                                                                                                                                                                                                                                                                                                                                                                          |
| --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `yes`, when it proposes to close                                      | The chart is marked closed, with a note of what stays open. No folder is deleted.                                                                                                                                                                                                                                                                                                                                     |
| `continue`                                                            | Charting goes on in this conversation from the next step, with the signposts you already gave. Other open questions of the chart are then taken one by one, in order.                                                                                                                                                                                                                                                 |
| `<number> <code>`, such as `2 1a`, for the current question           | The same as `continue`, with your answer to that question recorded. Other open questions are printed for reading and answered one by one through charting.                                                                                                                                                                                                                                                            |
| `<number> <word>` for a step, such as `4 approved` or `5 later`       | A step moves to the done list with your words only if you withdraw it or your reply meets its done check. If you defer or an outside result is still needed, the step stays open with your dated words under it.                                                                                                                                                                                                      |
| `<number> <word>` for the settle offer at the end of the settled list | Only the listed settled steps are recorded as done, each with the ground the check found. Needs rows are never settled this way.                                                                                                                                                                                                                                                                                      |
| `<number> <word>` for a needs row                                     | Your dated status (for example, that access was obtained) is recorded on the needs original, with no value written down, and copied to the session's open charts. A row that needs a grant or approval is never marked supplied this way; it goes through charting for that chart. If the original or an open copy cannot be written, the row stays unchanged everywhere and the report says where the reply must go. |
| Anything else, or an unclear item number                              | Nothing is written for that item.                                                                                                                                                                                                                                                                                                                                                                                     |

In a new conversation, plain `continue` or a numbered answer to the printed question goes on under **No autopilot**. To bring an autopilot mode back, reply with the words the report prints, such as `continue semi-autopilot`.

For example, you left the `weekly-client-report` chart of `client-portal` for four days:

```text
/revisit-issues weekly-client-report
```

The report says that a shared report query landed on `main`, that the chart is still needed, and that the question about the date window is still open. The question follows, numbered as item 2, along with every owed step in the repo. You reply `2 1a`, and charting goes on from there.

Charting runs the same [check](../../skills/chart-check.md) by itself when it picks up an existing chart, after compaction, and when you write on a later day. The full rules are in the [revisit-issues skill](../../skills/revisit-issues/SKILL.md).

## What consultants do during charting

**Consultants** are independent helper agents (`B`, `C`, `D`, and so on) that advise the charting agent while you plan. They are not the fresh **slot A (the builder)** and **slot B (the reviewer)** that later build a Lifecycle task.

![Consultants during charting: the charting agent and each consultant write blind notes, the charting agent merges them tagging each point with the labels of the notes that raised it, each consultant sends one short rebuttal, and the question comes to you with the remaining disagreements shown. Consultants are not slot A and slot B of a Lifecycle task.](../pictures/consultants.svg)

You can either point the charting agent at consultant terminals you already have open, or ask it to start consultants for you inside herdr. When the charting agent starts consultants itself, it asks once for each consultant's tool (harness), model, and effort, skipping anything you already named. It does not ask for consultant C's tool, which is `pi` unless you name another. It places them inside the charting tab in a column to the right of the charting agent, and restarts them with a clean conversation whenever you enter a new chart and before each check of the task files so earlier work does not bleed in. Consultants you opened yourself are never moved, restarted, or closed by the charting agent.

Here is what consultants do during charting: **consultants map the codebase and answer each open question independently, and the charting agent merges their views.**

Specifically, for both the opening map and every open decision:

1. The charting agent and each consultant inspect the code and research the question blind, without seeing the charting agent's draft or each other's notes.
2. With two or more consultant replies, each note gets a random label before the charting agent reads it. The agent merges the notes and tags each point with the labels of the notes that raised it, such as `(x3)` or `(x3,k7)`. With one consultant reply, the tags use seat letters. The agent presents its own view as one position among the rest.
3. Each consultant reads the merged notes and sends back one short rebuttal listing only where it still disagrees.
4. The charting agent presents the question to you with those remaining disagreements visible before you decide.

Consultants also check the exact task files once before hand-off, each with the same review instruction; fixes after that check are the charting agent's own, with no second consultant check.

## One session, step by step

Using `client-portal`'s weekly client report export, a complete charting session moves through six steps:

![One charting session in the c- tab: intake, signposts, a territory map drawn with consultants, one decision per round, Charting mode and Build route, then the hand-off.](../pictures/charting-session.svg)

### 1. Intake

The charting agent creates a chart folder under `issues/chart/<slug>/` (for example, `issues/chart/weekly-client-report/`) and saves your exact request in `INTAKE.md`, kept separate from the agent's own code findings.

If an imported GitHub seed already includes an `## Operator decision (<name>, <date>)` section authored and edited only by collaborators with write or admin permission on the repository, the charting agent verifies those permissions and locks that decision at import. Locked seed decisions are shown up front and are never re-asked.

### 2. Signposts and the needs sheet

Once per session, before any code map is drawn (unless a single false note closes at [opening](#opening-a-session)), the charting agent asks one round of **signposts** (your ranked priorities, hard limits, and the order of the session's charts) together with one **needs sheet** listing every API key, approval, or human-only step the session will need. See [Signposts](05-signposts.md) for the full walk-through.

### 3. Territory map

Before asking detailed questions, the charting agent and any consultants inspect the live `client-portal` codebase independently and present a **territory map**. The map shows:

- Which parts of the app the change touches (for instance, the existing report table view and the client metrics query).
- Which choices are still open and would change the outcome.
- Practical risks over the life of the feature (such as timeouts on large client accounts or broken date ranges across timezones).
- Where else a reported bug's cause breaks things, so one fix covers them all, and which separate bugs found along the way get their own report.

Because the map checks real code first, it often removes work you did not need or reveals that one request is actually two separate jobs.

### 4. One fork per round

An open choice sharp enough to decide is called a **fork**, such as *"Which columns and date window belong in the weekly client report export?"_ or _"Should the first version ship CSV only, or CSV and PDF together?"_

The charting agent works through one fork per round, starting with the answerable question that reshapes the most remaining decisions. Each round follows the same readable layout:

- **Plain context**: what the choice is and what changes based on your answer.
- **Research**: grounded evidence gathered before asking. Operator-provided notes come first, then named practitioner experience, then primary docs or live code, and model knowledge only alongside the searches that found nothing stronger.
- **Labelled options**: `1a`, `1b`, `2a`, `2b`, with one marked recommended and the trade-offs stated plainly. When options differ visually or structurally, a small text drawing sits below the options.
- **Pitfalls avoided**: the traps behind the choice and how each option prevents them.
- **Reply key and challenge check**: a short reply format (such as `1a 2b`, or any answer in your own words) plus any remaining consultant disagreements.

Not everything is clear right away. Unclear ground (such as *"reports are slow for clients with 50+ campaigns"_) stays in **Fog** inside `CHART.md` until investigation sharpens it into a fork. Work you decide not to build goes under **Off route**, exclusions only, with its reason so no agent brings it back later. Work owed later that a settled fork or your words commit someone to act on or observe goes under **Waiting steps** as one `- Owner:` bullet per step naming its origin, action, a free read-only due check and a done check; plain `akrogon status` names the charts holding a waiting step, and `akrogon prune` leaves such a chart untouched.

After every answer, the charting agent saves your words and reason in `forks/<fork-slug>.md`, moves newly clear items out of Fog, and reshapes the remaining forks before asking the next round.

### 5. Charting mode and Build route

Two separate choices shape how charting and building run:

- **[Charting mode](06-charting-mode.md)** decides who answers the questions while the work is charted (`No autopilot`, `Semi-autopilot`, or `Full autopilot`).
- **[Build route](07-build-route.md)** decides who builds the work once every question is answered (`Direct` or `Lifecycle`).

### 6. Hand-off review and moving on

Once every fork is answered and Fog is empty, the charting agent runs required real-world checks on any external APIs or assumptions the work depends on, presents the **hand-off review**, and either hands off written task contracts (Lifecycle) or builds the single small change itself with consultant B reviewing (Direct). See [Hand-off](08-hand-off.md).

If your session has more than one chart, the charting agent moves straight to the next ready chart in your signposts order once the current chart hands off, closes, holds, or waits on a need or approval. On supported agent tools inside herdr (Claude, agy, Codex, and pi), it resets its own conversation between charts so context stays small while carrying forward the session's signposts.

## Where chart records live

Every chart stays saved under `issues/chart/<slug>/` even after hand-off:

- `CHART.md`: destination, chosen Build route, the `Checked:` line (time and fetched remote commit from the map or last complete check), settled forks, open forks in order, Fog, Off route (exclusions only), Waiting steps, the older Pending steps on older charts, and Done steps, mode history, and final status marker (`Handed off`, `Closed`, or `Held`).
- `INTAKE.md`: your original notes and any mirrored GitHub issues, kept separate from agent findings.
- `forks/signposts.md`: the session's signposts and needs sheet.
- `forks/<fork-slug>.md`: each question, its evidence, and its settled answer when taken.
- `slots/`: blind notes and rebuttals. Git keeps the merged notes in `merged/` and the label keys in `keys/` for later grading. A batch with one consultant reply records the seat in the merged notes and has no key.
- `seats.yaml` and `USAGE.md`: recorded terminals and turn and token (AI usage) summary for the chart.

![The chart folder issues/chart/weekly-client-report/ holds CHART.md, INTAKE.md, forks/signposts.md, one forks file per question, slots/, seats.yaml and USAGE.md. From the t-client-portal tab, akrogon status --charts shows every chart.](../pictures/chart-records.svg)

From your `t-` tab (`t-client-portal`), run `akrogon status --charts` at any time to see every chart, how many fork files have a settled answer (including `signposts.md`), how many Fog items remain, and each chart's stage.

For the full agent procedure behind every step, see [chart-issues](../../skills/chart-issues/SKILL.md).

Previous: [Your three tabs](03-your-three-tabs.md) · Next: [Signposts](05-signposts.md)
