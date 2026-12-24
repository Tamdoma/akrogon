# Revisit report

## Question

### Q1 · Which items does a revisit run print in full?

Research: operator · forks/revisit-full-questions.md `## Taken` ("Every `revisit-issues` run gives the operator every unanswered question and owed operator step in full ... This holds for ended charts too"), read 2026-12-19 · better-than-training · skills/revisit-issues/SKILL.md:37-51, skills/chart-check.md:9-16, step-bullet counts (repo A 99, repo B 21, repo C 8, mostly history) · the lock does not say whether "every" means the picked chart or the repo.

- O1 The picked chart's unanswered forks (all of them, not only the current one) and its live operator-owned steps and pending needs rows in full; other charts' operator-owned steps named in one line each with the words to revisit them. Cost: #220's case (items spread over several ended charts) is served only for the picked chart.
- O2 Every unanswered fork of the picked chart and every live operator-owned owed step and pending needs row in the repo, in full, each checked at its source first (chart-check.md "checked at its source before it is repeated"); history judged settled and steps owned by the door or a leaf are named in one line each. Cost: a long report in a repo with many live operator steps.
- O3 The picked chart plus every chart of the same signposts session in full; others in one line. Cost: a session boundary the operator never sees; old charts have no session record.

### Q2 · Where do pending needs rows come from?

Research: better-than-training · skills/chart-issues/assets/shapes.md:98 (one original per session, verbatim copies naming it, corrections only to open charts), issues/chart/land-light-runs/forks/signposts.md:1,59-64 (a copy naming an absent original), read 2026-12-19 · copies can be stale or orphaned.

- O1 From the signposts original, found through the copy's line naming it; each row once; a missing original shows the copy's pending rows marked unverified with the gap named, never inferring completion or permission. Cost: one extra read per session.
- O2 Every chart's `## Needs`, de-duplicated by text. Cost: a status appended only to the original is missed; duplicates when wording differs.

### Q3 · What does an action-only owed step look like, and where is the shape written?

Research: operator · forks/signposts.md `## Taken` 5a ("as close as how the fork element looks like with context"), read 2026-12-19 · better-than-training · skills/chart-issues/assets/round.md (question block parts) · #220's items include approvals and a list of names, which fixed `done/later/drop` words do not fit (map rebuttal w7).

- O1 The fork round question block with options replaced by reply words: numbered heading as a question, plain context sentences with the step's origin and what it blocks, research line (or "not researched" with the gap, never invented research), the exact action, what happens if skipped, a recommendation, pitfalls avoided, and reply words taken from the step's action (for example `2 approved` / `2 not yet`, `2 done`, or free text for names). Written once as a paragraph in round.md; revisit SKILL.md points at it. Cost: one paragraph every round reader sees.
- O2 Same block, written in revisit SKILL.md only. Cost: a second home for a round shape.

### Q4 · What does a reply to an owed step write?

Research: better-than-training · skills/revisit-issues/SKILL.md:53-62 (`yes` close, `continue`, fork answer, "Anything else: nothing is written"), shapes.md:92-94 (a step leaves `## Waiting steps` when done, moot, superseded or withdrawn, with one dated `## Done steps` line), chart-issues SKILL.md:51,81 (pending rows are never re-asked during charting), read 2026-12-19 · today a reply to an owed step is dropped.

- O1 Revisit records it directly, inside the existing holder and recheck-before-write rules: a reply that settles a step (done, withdrawn) moves it to `## Done steps` with the operator's words as the ground; a needs-row reply appends a dated status line (supplied, or the operator's words) to the signposts original and re-copies it to the session's open charts; any other answer is appended verbatim under the step, dated; an approval that needs a grant record or a fork answer routes through `continue`. Each numbered item is applied on its own; an unclear item writes nothing for that item; silence approves or closes nothing. Cost: revisit gains a write route.
- O2 Every reply is `continue` (door-open run, seat entry, charting). Cost: reopens an ended chart to record one word.
- O3 Revisit prints and writes nothing, and says so. Cost: the full question cannot be answered where it is asked.

### Carries

- Locks: forks/revisit-full-questions.md `## Taken`; forks/signposts.md `## Taken` (4a the shared check reads owed steps and pending needs rows once from the original, revisit prints them in full; 5a action steps in fork-block shape).
- Related: forks/chart-readers.md (Pending steps stay protected by prune), forks/split.md; slots/merged/map.md P17-P24 and its rebuttal section.

## Findings

- Notes batch revisit-report-notes-1 (returns a6, g7, h4) and rebuttal batch revisit-report-rebuttal-1 (c1, t0): [slots/merged/revisit-report-notes-1.md](../slots/merged/revisit-report-notes-1.md).
- The revisit holder rule (`## Who holds it`, no write when the lookup fails) was A's pick on 2026-12-17 (issues/closed/revisit-issues/revisit-skill/design.md:36-50), not an operator answer, so A re-decides it here.
- Two readings of the lock's "every": the picked chart (and its session) or the repo. A takes the repo reading (plain words "every", "always give to me", "ended charts too"); the session reading is named in the pass-end line.
- Load: operator-owned bullets under `## Pending steps`: repo A 75, repo B 21, akrogon 18, repo C 8 (mostly history); live owner bullets under `## Waiting steps`: one in all repos.
- Final-shape checks: revisit-report-final-check-1 (a4, u4) and -2 (b7, i4); their gaps (settle write rule, done-check satisfaction, per-file holder test, needs-row propagation, hc evidence, continuation lines) are closed in `## Taken`. `hc get <unknown>` answers `not_found` and `hc get $HC_TERMINAL_ID` answers for this terminal (i4).
- Standing dissent: none (g7/t0 withdrew O3 and the operator's-call point in rebuttal).

## Charting proofs

- 2026-12-19 · `hc get tzzzz` (no such terminal) · identity: door terminal t65r, hc 0.1.23 · result: exit 3, stdout `{"error":{"hint":"see `hc ls --all`","kind":"not_found","message":"no terminal \"tzzzz\""}}` · cleanup: none · limits: shows the absent case in the caller's hc server only; a finished terminal's state was not observed here.
- 2026-12-19 · `hc get t6vb` (live consultant) · result: exit 0 with the terminal record · limits: live case only.
- 2026-12-19 · `hc get $HC_TERMINAL_ID` from the door answers (opening check, `## Open`) · limits: inside hc only.

- 2026-12-19 · paid probe, budget 1 session of at most 120 s, reason: confirm a headless claude session still starts under run-check on this release before the leaf's scenario runs rely on it · `akrogon run-check --holder <chart>/direct --name headless-probe -- sh -c 'cd /tmp && timeout 120 claude -p "Reply with the single word ok." --model claude-haiku-5-5'` · identity: logged-in claude account (standing grant 3b, 2026-11-23), Claude Code 2.1.347, akrogon e4a87d1e · result: `check headless-probe: 0`, output `ok` · cleanup: nothing written outside the capture folder · limits: one turn, no skill text, no writes; the write-in-a-small-registered-repo, two-turn resume and in-run transcript lookup properties rest on the 2026-12-17 proofs in issues/closed/revisit-issues/revisit-skill/readiness.yaml (release 581b400a).

## Taken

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
