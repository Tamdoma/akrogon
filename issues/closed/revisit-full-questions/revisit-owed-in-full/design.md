# Design: revisit-owed-in-full

## Binding decisions, verbatim

### revisit-issues gives every owed question in full (forks/revisit-full-questions.md), seed decision


## Operator decision (Ivan Juras, 2026-12-19)

- Every `revisit-issues` run gives the operator every unanswered question and owed operator step in full, in `elid` style, with the context needed to make a good decision, as the chart-issues round does. One-line summaries are not enough.
- This holds for ended charts too, not only for an unfinished chart's current fork.

Operator's words: "give me the full questions and answers that haven't been answered. This is what you should always give to me when I'm running the skill (revisit-issues). You only gave me the summaries, which is not what the skill should do. It needs to provide the full context in elid mode so I can make a great decision, just like what the chart-issues skill does it."

seed decision from Tamdoma/akrogon#220, taken at import on 2026-12-19, not asked, decided by ivanjuras

### Signposts (forks/signposts.md), operator 2026-12-19


Operator, 2026-12-19, verbatim, after two `elid` reprints of the round:

> 1a | 2a | 3b - but consult with consultants about the fix first | 4a | 5a - I want it as close as how the fork element looks like with context

Account: 1a, 2a and 4a as printed. 3b with one condition: the three nearby bugs (Pending-steps prune protection, the fence-blind section reader, Held charts releasing their reports) join this chart, and their fixes go through the consultants (map, fork notes and rebuttals) before A picks them. 5a with one part added: an action-only owed step prints as close to a fork round's question block as possible (numbered heading as a question, plain context sentences, research line, recommendation, pitfalls avoided), with the reply words in place of options.

The session will prioritize: never deleting a live chart (1a), leaving other repos' records untouched (2a), fixing all six bugs in one chart after consultant review (3b), one shared check that sees pending needs (4a), and owed steps shown in fork-round shape (5a). It gives up: tidy-up of old dateless charts (1a), a strict record format (2a), a fast small chart (3b), and cheaper chart resumes (4a).

Traps the taken routes avoid: deleting a chart still in use (1a), 25 finished charts and 110 decisions showing as open (2a), nearby bugs forgotten (3b), a missed login or two checks drifting (4a), filler options (5a).

### Revisit report (forks/revisit-report.md), A under semi-autopilot


A's picks under semi-autopilot, 2026-12-19. Deciding: the #220 seed decision (every unanswered question and owed operator step in full, ended charts too), signposts 4a and 5a, and the standing values where they are silent.

- Q1 · O2. Every revisit run prints in full: every unanswered fork of the picked chart (the current one first; the others printed for reading and answered fork by fork through `continue`), and every live operator-owned owed step and pending needs row in the repo, grouped by chart. Each item is judged at its source first (owner, route, prerequisites, done check, landed facts) before it is counted or printed; items judged settled, moot or history are listed in one line each with their ground; steps owned by the door or a leaf are named in one line with owner. The settled list ends with one numbered item offering to record the listed items that are not yet recorded as settled; history already under `## Done steps` is never offered again. The picked chart keeps the verdict and the one next operation; with no chart picked, today's selection prompt stays. The shared check (skills/chart-check.md) reads these sources for all charts, ended ones and older ones included, regardless of the landed-code skip. Reason: the lock's plain words; A's reading, the session reading named. Rejected: O1 (drops other charts' owed steps), O3 (a session boundary the operator never sees; 213 charts have no signposts file).
- Q2 · O1. Pending needs rows come from the signposts original, found by the reading agent through the copy's line naming it and checked to belong to the same session; each row once; an original in another registered repo is read for that row only; a missing, pruned or mismatched original shows the copy's pending rows marked unverified with the gap named, never as "no needs" or as supplied. Rejected: O2 (stale copies, text duplicates).
- Q3 · O1. round.md gets one paragraph defining the action-step block: the fork question block with options replaced by reply words. Parts: numbered heading as a question; plain context from the step's own line and the record it names (an untraceable origin said so) with what it blocks and who acts; research line or "not researched" with the gap; the exact action and where any value goes (never asking for a secret value); what happens if skipped; a recommendation; pitfalls avoided; reply words taken from the action, always prefixed by the item number, never a bare `yes` or `continue`; no drawing, stated. revisit SKILL.md points at it; real choices keep the full round shape with option numbers. Rejected: O2 (second home of a round shape).
- Q4 · O1, bounded. Each numbered reply is bound to its item's source chart and record and applied on its own; an unclear item writes nothing for that item; silence approves or closes nothing; nothing is deployed, granted or run on a report; free text never becomes a new bullet and no secret value is written to a record. Every write happens right after the existing re-read of that record, its holder and the remote head.
  - Steps: a step moves to `## Done steps` (a `- ` line with its ground) only when the reply satisfies its recorded done check (the check is the operator's own statement or decision and the reply gives it) or withdraws it, with the operator's words as ground; a deferral (`later`, `not yet`) or a step needing an outside result stays open with the operator's dated words added as an indented continuation line of that bullet (not a new `- ` bullet), removed together with the bullet when it is retired. The settle offer moves only listed, still-present `## Waiting steps` and `## Pending steps` bullets, each rechecked one by one, with the ground the check found (done with the observed fact, moot or superseded, shapes.md:94); needs rows are never moved by it and keep the route below. Only the matched bullets are retired; `- none` is written only when the field becomes empty; a missing `## Done steps` heading is created.
  - Needs rows: the reply appends a dated status line to the signposts original and re-copies it verbatim to the session's open charts (shapes.md:98); when the original or any open copy cannot be written, the row is left unchanged everywhere and the report says where the reply must go.
  - Grants and fork answers: for the picked chart through `continue`; for another chart the report names that chart and the exact words to use there.
  - Holder: the existing rule is applied per file written. One exception, for a chart whose last marker is Handed off or Closed: when hc answers for this terminal and `hc get` on the chart's newest A seat address reports no such terminal or a finished one, revisit may append dated lines, retire settled bullets, write `- none` into an emptied field and create a missing `## Done steps` heading in that chart, and nothing else (no section rewrite, no outdated-line corrections); the report says the holder is gone. For a chart another terminal holds, a lookup that fails without that evidence, an address that now shows a live terminal, or hc not answering for this terminal blocks the write (a chart whose newest A seat is this terminal keeps today's rule), and the report names the blocked record and where the reply must go. Limit: absence is judged in the caller's hc server only.
  - Rejected: O2 (reopens an ended chart for one word), O3 (the question cannot be answered where asked).

Correction after leaf review, A, 2026-12-19, binding over the lines above (slots/merged/leaf-review-1.md):

- Q1: with no chart picked, the report prints the repo's owed items in full, then today's selection prompt. A fork with no researched round on file prints its question and source with "not researched yet; charting researches it on `continue`", never invented options or research.
- Q1/Q4 reply keys: every printed item gets one report-wide number, counted across the whole report; a fork item keeps its original question and option codes, answered as `<item> <code>` (for example `2 1a`); an action item is answered as `<item> <word>`. A reply binds to the item by that number only.
- Q2: unresolved needs rows are those whose latest dated status is `pending` or `late`. The original is the file the copy names whose own header says it is the original and that holds the row; anything else makes the row unverified. "Checked to belong to the same session" is replaced by this.
- Q4 needs rows: the status line holds the date, the status and the operator's words with any value left out; a row carrying a grant or approval takes the grant route (through `continue` for the picked chart, else the named chart and words) and is never marked supplied by a reply; the settle offer never covers needs rows.
- Q4 continuation line: the dated words are an indented line that does not start with `-` or `*` after its indent, so readers do not count it as a bullet.
- Q4 holder exception: only `hc get` reporting `not_found` for the newest A seat address counts as the holder being gone; "or a finished one" is dropped (not observed).
- The shared check's new reads feed its verdict only (a "not needed" verdict needs proof for each owed step and unresolved row); chart-issues prints nothing new on entry beyond its existing check report, and a pending row is still never re-asked during charting.
- Revisit text names no prune rule.

### Leaf split (forks/split.md), A under semi-autopilot


A's pick under semi-autopilot, 2026-12-19: O1. Reason: two independently checkable outcomes; each report closes when its own work lands; the one real ordering need lives inside one leaf. Rejected: O2 (holds #218 and #219 on unrelated work), O3 (extra moving parts and a build order for one module).

### Exclusions

- forks/chart-readers.md belongs to leaf one-chart-reader; this leaf changes no code. Revisit text names no prune rule, so this leaf does not depend on one-chart-reader's merge.
- Signposts 1a, 2a and the chart-readers half of 3b belong to one-chart-reader.

/home/ivan/.akrogon/releases/e4a87d1efc3fc89763cbde21d5485540f4d1f4c8/skills/chart-issues/assets/standing-design.md

Interpretation for this leaf: what the skill text makes an agent print is a model's behaviour, so it is read, not matched: each scenario is a recorded run of a headless claude session following the leaf's text, and slot B records its judgment and reason in review-B.md. No test asserts skill wording (LESSONS 2026-10-01). The fixture repos and their charts are test input the leaf builds, kept outside the worktree, never machinery. Paid sessions run under the standing grant through `akrogon run-check` with a budget in the argv; run scenario 1 alone first and the rest side by side only after it passes (lifecycle-rules `## Grant reuse and paid sessions`). Working flags and repo setup from the earlier revisit leaf apply: issues/closed/revisit-issues/revisit-skill/design.md (separate `AKROGON_HOME`, a small repo with its own bare origin and `grounding: none`, registered under the name `akrogon`; `--permission-mode acceptEdits` with a narrow `--allowedTools` list; `claude -p --resume <session id>` for a second turn). Each scenario prompt names the leaf worktree's skills/revisit-issues/SKILL.md, skills/chart-check.md and skills/chart-issues/assets/round.md by absolute path, since the installed links serve the released text; revisit-issues names round.md in prose by skill name, never a relative link out of its folder (tests/docs-links.test.ts). Scenario sessions use claude-haiku-5-5, the model the proofs ran on. Session records the harness writes for these runs are deleted after the runs (lifecycle-rules: local writes cleaned after). The change reaches doors and revisit runs only at the next release link.

## Leaf architecture

- Owned surfaces: skills/revisit-issues/SKILL.md (frontmatter description, `## Which chart`, `## Who holds it`, `## The check and the report`, `## The reply`), skills/chart-check.md (`## Fetch, then read`), skills/chart-issues/assets/round.md (one new paragraph after the round shape), docs/guide/04-a-charting-session.md, docs/reference/skills.md. docs/pictures stay unchanged.
- Consumers relying on changed text: chart-issues reads skills/chart-check.md on every chart entry (chart-issues SKILL.md top and `## Open`), so its entry check now reads owed steps and needs rows too; every fork round reads round.md; chart-issues' no-re-ask rule for pending needs rows (chart-issues SKILL.md `## Open` and `## Take`) stays: revisit shows rows, it does not re-ask them in charting.
- Interfaces: reply words are prefixed by the item number and never a bare `yes` or `continue`, so they cannot collide with revisit's close (`yes`) and hand-over (`continue`) routes.
- Exclusions: no code, no script, no change to akrogon status output, no change to chart-issues' charting rules beyond round.md's paragraph and the shared check's reads, no edits to records in other repos.
- Open for the plan: where in revisit SKILL.md the repo-wide owed list sits relative to the five parts and the ended-chart report.
