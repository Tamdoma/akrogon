# Signposts and the needs sheet

Setting direction once up front keeps a charting session aligned with your business priorities instead of debating trade-offs from scratch on every question.

## What signposts are and when they are asked

**Signposts are your ranked priorities, hard limits, and the order of the session's charts (including any chart you choose to drop). They are asked once per session, before any territory map (except when a single false note closes at [opening](04-a-charting-session.md#opening-a-session)).**

![One charting session in the c- tab: your first message, the signposts asked once, the territory map, then charts 1, 2 and 3. Waits, compaction and handovers stay inside the session. A new charting run starts a new session, and a chart continued from /revisit-issues keeps its signposts. Signposts hold ranked priorities, hard limits and the chart order, including drops.](../pictures/signposts-session.svg)

A single charting session covers everything from your first message in the `c-` tab until you start a new charting run. It survives waits, conversation compaction (summarizing a long chat), and automatic handovers between charts. A chart continued from a [`/revisit-issues`](04-a-charting-session.md#coming-back-to-a-chart) report stays in its own session and keeps its signposts without asking them again. If you resume an unfinished chart in a new `/chart-issues` run instead, it uses the new session's signposts rather than stale ones from days ago.

## How the signposts round works

Right after intake (and after starting or restarting any consultants), the charting agent runs one consultant exchange that returns missed angles and research sources, with no rebuttal pass, then presents the signposts round.

![One consultant exchange, then the signposts round card: 4 to 7 questions with research, options carrying their future direction, a diagram per question, pitfalls per route and the weight line, and same to reuse earlier answers. A short account follows, and forks/signposts.md is saved in the original chart with verbatim copies in the other charts.](../pictures/signposts-round.svg)

The signposts round uses the same full shape as a normal fork round on every question, because it is the round that steers everything after it:

- **4 to 7 questions** drawn from the work in front of you, covering only choices that steer several later decisions across the session's charts.
- **Research on every question**, the same tiered evidence as a fork round.
- **2 or 3 options** per question with one labelled recommendation. Each option says what happens if you pick it, where that route leads after this session, and what undoing it costs when reversing is expensive.
- **A diagram on every question** in a plain fenced text block, drawing what each option looks like in practice rather than repeating the words. Its first line shows the weight: how many decisions in how many charts the answer steers.
- **Pitfalls avoided per route**: one short clause per option naming the trap that route avoids, so you see what each direction protects you from before you pick it.
- **What it steers, the reply key and the challenge check** close each round, exactly as in a fork round.

The opening paragraph says what the round sets, how many charts it covers, what stays in force and how many rows the needs sheet holds, and the needs sheet prints after the last question. The same full shape holds wherever you answer the round: in No autopilot and Semi-autopilot. If an earlier session on the same repository already recorded signposts, every question still prints in the full shape, refreshed for the session's charts, with the earlier answers shown as the proposed picks so you can reply `"same"` or change only what shifted.

Once answered, the charting agent prints one short account stating what the session will prioritize and what it will give up, and saves the record in `forks/signposts.md`. The original lives in the chart where the round ran, and every other chart in the same session receives a verbatim copy naming the original. If you later correct a signpost, the charting agent appends your dated correction to the original and re-copies it to every open chart in the session.

## Who answers signposts in each Charting mode

Who answers the signposts round depends on your [Charting mode](06-charting-mode.md):

![Who answers in each Charting mode. No autopilot: you answer signposts and forks, and an unanswered signpost is asked again. Semi-autopilot: you answer signposts once, the charting agent answers forks, and standing values fill an unanswered signpost. Full autopilot: the charting agent answers both. In both autopilot modes a fork that replaces your answer is still yours.](../pictures/signposts-by-mode.svg)

| Charting mode | Who answers signposts | Who answers the forks after | If you leave a material signpost unanswered |
|---|---|---|---|
| **No autopilot** | You | You | Stays open and is asked again before the first fork |
| **Semi-autopilot** | You (once, for the whole session) | The charting agent | Recorded as unanswered; built-in standing values fill the gap and it is not asked again |
| **Full autopilot** | The charting agent | The charting agent | Answered by the charting agent and echoed in its first reply |

Under **Full autopilot**, the charting agent writes a short decision record in `forks/signposts.md` instead of the full round: each question with its research line (the evidence tier, the source with its path or URL and the date it was read, a one-sentence finding, and what that finding changed in the question) and each option with its reason and cost, the evidence and any consultant dissent, and its picks with their reasons and the rejected options, with no drawings, no plain-words rewrite and no challenge check. The needs sheet still comes to you. It records its signpost picks clearly as its own (never as your words). It may put your handed charts into a sensible order, but it can never drop a chart you asked it to work on. Any drop it would have chosen is recorded as a note for you instead.

If two of your own statements about signposts conflict, the charting agent shows the clash in one line and asks you under No autopilot and Semi-autopilot; only Full autopilot resolves signpost conflicts on its own. A conflict between two of your answers on a specific fork (for example, a GitHub seed decision clashing with a reply) always waits for you in every mode.

## The needs sheet

One **needs sheet** travels with the signposts round, asked once per session before the first territory map (except when a single false note closes at [opening](04-a-charting-session.md#opening-a-session)) and covering every chart in the session.

![The needs sheet lists four kinds of rows: keys, logins and files, accounts and permissions, approvals, and human-only actions, each with status pending, supplied or late. Only you answer rows, and pending rows let charting continue, waiting only at proofs and the hand-off.](../pictures/needs-sheet.svg)

The needs sheet lists every foreseeable item that only you can supply or approve:

- **Keys, logins, and files**: API keys or credentials that belong in a project's `.env` file (the local, unshared secrets file), or local files the work depends on.
- **Accounts, resources, and permissions**: access to a staging environment, test account, or external service.
- **Approvals**: permission for live changes on external accounts (a scoped grant), keeping a test resource alive after a check, or approving a narrow secret-saving step.
- **Human-only actions**: steps an agent physically cannot perform, such as adding a DNS record or clicking a vendor confirmation email.

Each row states its purpose, which tasks use it, exact permissions or resources, where it goes, and what done looks like. The rows live under `## Needs` in `forks/signposts.md` with status `pending`, `supplied`, or `late` (or `none` when the session needs nothing from you). When you come back with `/revisit-issues`, every still-pending or late row is printed in full and your numbered reply records a dated status on the original, with no value written down; a row that needs a grant or approval is never marked supplied that way.

Two rules keep the needs sheet practical:

1. **Only you answer needs-sheet rows, never the charting agent, even under Full autopilot.** The charting agent cannot grant itself live-account permissions or invent API keys.
2. **Pending rows do not pause charting.** You can supply keys or approvals at your own pace while charting continues. Only the real-world checks (proofs) that need a missing item and the final hand-off wait on it, and a pending row is never re-asked as a question mid-chart.

If charting later uncovers a new key or wider permission that was not on the opening sheet, the charting agent either keeps the work inside the authority you already approved or parks that chart, moves on to any other ready chart, and sends one attention alert (`akrogon notice --attention`) naming what is blocking it.

## Worked example: `client-portal`

Suppose you open `c-client-portal` on Monday morning with three items: the **weekly client report export**, a **CRM sync retry fix**, and an **agency logo header tweak**.

![The client-portal example: three charts, the weekly client report export, the CRM sync retry fix and the agency logo header tweak, your reply 1a 2a 3a 4a, the chart order, three needs rows with the key pending, the approval supplied and the human-only check pending, then the territory map starts.](../pictures/signposts-example.svg)

Before mapping any code, the charting agent presents the signposts round and needs sheet together. Question 1 prints in full:

````text
This round sets the session's direction for its 3 charts: the weekly client report export, the CRM sync retry fix and the agency logo header tweak. Nothing from an earlier session is in force on this repo yet. The needs sheet below holds 3 rows.

### 1 · Speed or format polish first for the weekly client report export?

Clients open the export every Monday. Today there is no export at all: staff copy rows out of the report table by hand. The choice is whether the branded PDF layout is part of the first version or its own later chart.

Research: better-than-training · report table and export query inspected in client-portal on 2026-12-01 · the export query already produces every column a PDF template would need · the CSV work and the layout work share no code, so they separate cleanly.

- **1a (recommended)** The first version ships clean CSV and the branded PDF layout becomes a later chart. After this session the export is out and in use while the layout work starts from a finished export instead of a moving target.
- **1b** CSV and branded PDF ship together in one pass. Cost: nothing reaches clients until both are done, and after this session the first client-ready export lands later than under 1a.

```
affects 3 decisions in 1 chart

1a  week 1   week 2   week 3   later
    [query]-->[CSV]-->|ship CSV|-->[PDF chart starts]

1b  week 1   week 2   week 3   later
    [query]-->[CSV]-->[PDF]-->|ship both|
```

How to choose: 1a unless clients would ignore a CSV and wait for the layout anyway.

Pitfalls avoided: 1a avoids the export slipping when layout work grows, because the CSV is already shipped; 1b avoids doing layout work twice, because the PDF is built on the finished export in the same pass; both routes avoid re-opening the export query, which already produces every column.

Steers: scope split (report export), dependencies (report export), delivery order (report export).

Questions 2 to 4 (the paid-services limit, the client timezone, the chart order) follow in the same shape and are left out of this page.

Needs sheet (answer at your own pace; pending rows wait only at proofs and hand-off):
- Row 1 (key): POSTMARK_API_KEY in client-portal/.env, needed to verify scheduled report emails.
- Row 2 (approval): Scoped grant to send 1 test report email to staging-reports@agency.example and verify delivery.
- Row 3 (human-only): Confirm SPF/DKIM sending domain is verified in Postmark before scheduled emails hand off.

Reply `1a 2a 3a 4a` (or answer in your own words), plus any needs rows you already want to approve.

Challenge check
One dissenting view prefers 1b: some clients read only the branded PDF, so a CSV-first version sits unused. 1a stays recommended because the sooner the export ships, the sooner real use shows what the layout must carry.
````

You reply:

```text
1a 2a 3a 4a. Approved row 2 for staging-reports@agency.example only. I'll add the Postmark key and verify DNS before hand-off.
```

The charting agent prints a two-sentence account: *"This session ships the weekly client report export as CSV first, with the branded PDF layout as a later chart, and the answers on the paid-services limit, the client timezone and the chart order apply as printed in the round. The CRM sync fix and the logo tweak follow in the order you picked."* It then records your answers and the three needs rows in `forks/signposts.md`, and moves straight into the territory map while rows 1 and 3 stay `pending`.

Previous: [A charting session](04-a-charting-session.md) · Next: [Charting mode](06-charting-mode.md)
