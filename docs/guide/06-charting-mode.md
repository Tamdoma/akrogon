# Charting mode

Separating how questions get answered from how code gets built lets you hand off routine planning overnight without losing control of risky changes.

**Charting mode decides who answers the questions while the work is charted. [Build route](07-build-route.md) decides who builds the work once every question is answered.**

They are two independent choices, with one firm rule linking them: **the Direct build route is offered only under No autopilot.** Under Semi-autopilot and Full autopilot, every chart that hands off work uses the Lifecycle build route.

![Charting mode (No autopilot, Semi-autopilot, Full autopilot) and Build route (Direct, Lifecycle) are two separate choices. Direct is available only with No autopilot. Every mode can use Lifecycle.](../pictures/mode-and-route.svg)

## The three Charting modes at a glance

| Charting mode | Who answers signposts | Who answers each fork | Direct route offered? | Best fit |
|---|---|---|---|---|
| **No autopilot** (default) | You | You | Yes (when eligible) | New features, client-facing decisions, small fast changes built today |
| **Semi-autopilot** | You (once per session) | Charting agent (except replacing your answer) | No (Lifecycle only) | Overnight batch where you want to set priorities and limits first |
| **Full autopilot** | Charting agent | Charting agent (except replacing your answer) | No (Lifecycle only) | Overnight batch of low-stakes, well-bounded work you will review in the morning |

You turn on a Charting mode in your own words inside your `c-` tab, with no fixed command syntax required. The charting agent reads your intent and the scope of work you hand it. Both Semi-autopilot and Full autopilot require running inside herdr (`hc`, herdr's background controller); outside herdr, the charting agent tells you autopilot cannot start.

![A table of the three Charting modes. Under No autopilot you answer signposts and every fork and Direct can be offered. Under Semi-autopilot you answer signposts once and the charting agent answers each fork. Under Full autopilot the charting agent answers both. In both autopilot modes a fork that replaces an answer you gave is still yours, and only Lifecycle is used.](../pictures/modes-at-a-glance.svg)

## No autopilot

**No autopilot** is the default mode. You answer the [signposts](05-signposts.md) round and every fork question yourself, and you review and approve the hand-off before contracts are written.

![The Charting modes table with No autopilot highlighted. You answer the signposts and every fork, you approve the hand-off before contracts are written, and Direct can be offered.](../pictures/mode-no-autopilot.svg)

**Example jobs that fit No autopilot:**

- Designing the **weekly client report export** in `client-portal`, where client-facing columns, date windows, and delivery options are business decisions only you should make.
- Building **a small, clear new CSV export button fast today** on an existing report table, where No autopilot lets you settle the single open question in one turn and take the [Direct](07-build-route.md) build route.

**How to use it in your own words:**

Just open `/chart-issues` in `c-client-portal` without asking for autopilot:

```text
/chart-issues Add a weekly client report export to client-portal. Consultants: slot B claude, claude-fable-5-2, high effort; slot C agy, gemini-4-neon, xhigh effort.
```

## Semi-autopilot

Under **Semi-autopilot**, you answer the signposts round once for the whole session, and the charting agent answers every fork (except a fork that replaces an answer you gave), split proposal, and hand-off review after that.

![The Charting modes table with Semi-autopilot highlighted. You answer the signposts once, then the charting agent answers each fork, except a fork that replaces an answer you gave, and records it as its own pick with a reason. Every chart that hands off work uses Lifecycle.](../pictures/mode-semi-autopilot.svg)

At each decision point, the charting agent answers the question itself using inspected evidence and your signposts, falling back where your signposts are silent to standing engineering values (simplicity, function over form, removing over adding, systems thinking, speed, and price). Each pick names the signpost that decided it: the signpost option code when a printed option settled it, the signpost number with your words or the standing value when a signpost settled it without a printed option, or the evidence or standing value alone when no signpost speaks to it. Instead of printing the full round for itself, it writes a short decision record in the fork file: each question with its research line (the evidence tier, the source with its path or URL and the date it was read, a one-sentence finding, and what that finding changed in the question) and each option with its reason and cost, the evidence and any standing consultant dissent, and its pick with the reason and the rejected options, marked as its own choice (never as your words). The record has no drawings, no plain-words rewrite and no challenge check. Any round you answer keeps the full shape, and the hand-off review keeps its usual contents. When two options stay tied after the checks, a small difference that a quick free local check can decide is settled by a test inside the task. Otherwise the standing values decide, and the losing view stays recorded.

**Example jobs that fit Semi-autopilot:**

- You are going to bed and want **three `client-portal` report bug reports** charted and handed off by morning, after you set the priorities and hard limits in the signposts round.
- A batch of five follow-up cleanup issues for `client-portal` where you want to set one hard rule ("no database structure changes") and let the charting agent settle the implementation forks.

**How to turn it on in your own words:**

In `c-client-portal`, say you want autopilot while you answer the signposts, naming the work to chart and which consultants to use (or none):

```text
/chart-issues Chart these three client-portal report issues on autopilot, I'll answer the signposts. Consultants: slot B claude, claude-fable-5-2, high effort; slot C agy, gemini-4-neon, xhigh effort.
```

You can also switch Semi-autopilot on mid-chart by naming the chart in `c-client-portal`. Any answers you already gave stay recorded as yours, and if the session has no signposts yet, the charting agent asks the signposts round before answering anything itself.

## Full autopilot

Under **Full autopilot**, the charting agent answers **both** the signposts and every fork after them, except a fork that replaces an answer you gave.

![The Charting modes table with Full autopilot highlighted. The charting agent answers the signposts and every fork, except a fork that replaces an answer you gave. It may order the handed charts but never drops one, and every chart that hands off work uses Lifecycle.](../pictures/mode-full-autopilot.svg)

In its first reply, the charting agent echoes the mode, your handed list of work, the consultants, its signpost picks (recorded clearly as its own), and a preview of the session's needs sheet. A session whose one note it closes at Open, with proof that the note's whole premise is false, has no signposts or needs sheet, so that reply says "none, closed at Open" for them. It may order the charts you handed it, but it can never drop one. Any drop it would make is noted for you instead.

**Example jobs that fit Full autopilot:**

- You are going to bed and want **three low-stakes internal `client-portal` report cleanup issues** charted and handed off without even answering signposts first.
- A batch of routine audit findings where the written contracts will be easy to scan in the morning before you run them.

**How to turn it on in your own words:**

In `c-client-portal`, tell the charting agent to run full autopilot and answer the signposts as well, naming the work and consultants (or none):

```text
/chart-issues Run full autopilot on these three client-portal cleanup reports, answering the signposts and all forks yourself. Consultants: slot B claude, claude-fable-5-2, high effort.
```

If your message asks the charting agent to answer only the signposts while you keep answering the forks, that does not match any of the three modes, so the charting agent asks which mode you meant before proceeding.

## Direct is offered only under No autopilot

**Direct is offered only under No autopilot. Semi-autopilot and Full autopilot use the Lifecycle build route for every chart that hands off work; Direct is never offered under either autopilot mode.**

![An autopilot chart becomes task contracts in issues/open/ for a fresh slot A, the builder, and slot B, the reviewer. Direct is not offered under autopilot, and the charting agent never starts building. Slot C attacks beside slot B in the first review when a slots.c recipe is configured, and slot D hardens the finished issue before its last leaf lands when a slots.d recipe is configured.](../pictures/autopilot-hands-off.svg)

Because autopilot makes design picks while you are away, every autopilot chart that hands off work produces written task contracts under `issues/open/` for a fresh **slot A (the builder)** and **slot B (the reviewer)** (with slot C beside B in the first review when `slots.c` is configured, and slot D running one whole-issue `harden` pass before an issue's last leaf lands when `slots.d` is configured) instead of letting the charting agent edit code straight away. A chart can also close without any task, for example because its note was wrong, already fixed, or a duplicate. And remember: autopilot charts and hands off only; it never starts building the handed-off work.

## What still waits for you under Semi-autopilot and Full autopilot

Autopilot never crosses human-only boundaries. If a chart hits any of the following, the charting agent parks that chart, moves on to the next runnable chart in your handed list, and alerts you when needed:

- **A pending needs-sheet row**: a missing API key or file, a live-account grant approval, permission to keep a test fixture alive, or a secret-saving approval.
- **A real-world check that changes external data** and needs your grant, or a **human-only prerequisite** (like updating a DNS record).
- **A late-found need or wider authority** discovered after the opening needs sheet that cannot stay inside what you already approved (parks the chart and sends one `akrogon notice --attention`).
- **A new-chart proposal**: when charting uncovers required work that needs its own separate destination, the charting agent parks the waiting chart, sends one attention alert, and asks one fixed question: `"chart <X> on its own (yes) or bring it into <waiting chart> (no)?"`.
- **A blocking finding on a GitHub seed's operator decision**, where the pre-decided requirement cannot be built or verified as written (sends one attention alert).
- **A conflict between your own answers** (such as two seed decisions contradicting each other, or a seed decision clashing with your reply).
- **Closing a chart the check finds not needed any more**: waits for your `yes` before closing, sending one attention alert (`akrogon notice --attention`).
- **A fork that replaces one of your own answers**: when landed code breaks a decision you made (it can no longer be built or proven as written, or clashes with another taken decision), the charting agent prints that fork in full for you, parks the chart, and sends one attention alert.
- **A refused hand-off or no consultant left**: when a hand-off check refuses the hand-off, or no consultant is left to check the written task files (sends one attention alert).

![A handed list of charts under autopilot. Chart 2 hits a human-only boundary such as a needs-sheet row, a grant, a late need, a new-chart proposal, a seed finding, conflicting answers, closing a chart no longer needed, a fork that replaces your answer, a refused hand-off, or no consultant left to check the task files. It parks, the charting agent moves on to the next chart and alerts you, and your next message resumes it.](../pictures/autopilot-waits.svg)

Your next message in `c-client-portal` (such as adding a key or answering `"yes"`) resumes the waiting chart while keeping autopilot active.

## Boundaries, records, and turning autopilot off

- **Fixed list only**: Semi-autopilot and Full autopilot chart only the work you handed them. They do not import extra GitHub seeds on their own, and they hold off on any item already covered by another open charting session.
- **Lost consultants**: Autopilot drops a consultant for the rest of the session and keeps going with the rest, logging the drop, when it stops a second time without both its return file and its finish marker, when it blocks, errors, or exits, or when its start, restart, or a message to it fails.
- **Clear audit trail**: Every mode change goes into `CHART.md` under `## Mode record`, and every autopilot run writes an `## Autopilot` summary listing any boundary breaches first, your switch-on words, consultants, who answered signposts, handed-off tasks, waits, proposals, and any picks that went against a recommendation. At the end of a pass, the charting agent prints one summary line per chart, naming any pick that brought back a trap the signpost route you took was shown to avoid.
- **Ending the mode**: Autopilot ends automatically once every handed chart is marked `Handed off` or `Closed`. To stop earlier, tell the charting agent in `c-client-portal` to turn autopilot off; once any in-flight consultant turn finishes, the next question comes back to you.

![CHART.md records every mode change under Mode record and each autopilot run under Autopilot. Autopilot charts only the handed list, drops a consultant on two missed returns, a block, error or exit, or a failed start, restart or send, and ends when every chart is Handed off or Closed, or when you turn it off.](../pictures/autopilot-records.svg)

Read the `## Autopilot` record before starting handed-off work so you can catch any pick you disagree with before code reaches your default branch (your main live code).

Previous: [Signposts](05-signposts.md) · Next: [Build route](07-build-route.md)
