# Merged: opening map, 2026-12-17

Returns: slots/map-d4.md, map-f4.md, map-t3.md. Labels say who raised a point, nothing more.

## Shape

- M1. The skill reads and reports. Nothing is written before the operator replies (d4, f4, t3).
- M2. One check text, used by the skill and by charting (d4, f4, t3). No command change, no script, no stored verdict, no age limit, no score (d4, f4, t3).
- M3. One chart gets a verdict. The others are evidence (f4, t3, d4).

## Forks and positions

**F1. Who writes after the reply?**
- a. Charting's own rules do the writing in the same conversation: `close` follows the end-marker steps of chart-issues' handoff.md, `continue` records fixes and broken decisions, then charts on (d4, t3). Reason: one writer and one copy of the end-marker rule. Cost: a fresh session reads the charting skill before it writes. The text must say this is not an Open, so no door-open run, signposts or consultants for a close (t3, f4).
- b. The skill writes by itself (nobody).
- Extra word `fix`, records fixes and stops (t3). Door's leaning: leave out.
- Before writing, recheck that the chart and remote head are the ones the yes was about (f4).
- A close leaves linked GitHub reports open and names them (f4).

**F2. Which chart is this tab's?**
- a. The chart this conversation works on, else the chart whose newest A seat in `seats.yaml` is this tab, newest span `from` first, ended charts included (d4, corrected by t3's finding).
- b. Match only the session path (t3): exact, but finds nothing after `/clear` or a restart.
- Checked by the door 2026-12-17: the address rule with ended charts included gives `chart-catchup` for t65r, `orphan-copy` for t4vv and `cold-outreach` for t6h0. All three match the live tab. With ended charts skipped it gave a wrong chart for t4vv.
- When the newest is ended: one line on whether it shipped, then the other charts of this tab still open, by name (t3). Live example: boulevard-automation t16t has `boulevard-signin` ended and `multi-location` open.
- No match or a real conflict: list the open charts with their goals and ask (d4, f4, t3).
- The first line of the report names the chart, so a wrong match shows (d4).
- Mode record addresses and an open span alone are not usable (d4, f4, t3).

**F3. What is read?**
- a. This chart in full without old Mode record lines. Of other open charts: Destination, Forks taken, Waiting steps. Of charts that ended since the last check: Destination and what they handed off. Unfinished handed-off leaves and owed steps from `akrogon status`. Landed work on fetched remote main that touches what the chart names, plus new callers of it (t3, d4).
- b. The Destination of every open and handed-off chart (f4): 143 KB in framework.
- Other charts are compared by goal, not by name or file (f4, t3).
- Old `## Pending steps` count like `## Waiting steps` in the chart being checked (f4, t3).

**F4. What proves a chart is not needed?**
- a. Every wanted outcome, open fork and owed step is accounted for: true in the code on fetched remote main with the commit beside it, or dropped by the operator's words (d4, f4, t3). Anything left means still needed, with less left. Never age, a title or a commit alone.
- Owned by another open chart or leaf counts as accounted for (t3). Against: the other owner can stall, so it is overlap, not done (d4, f4).
- Every wait or blocker line is checked at its source before it is repeated (d4, f4, t3).
- What could not be checked is named (f4, t3).

**F5. Where does the check live, and what is the starting point?**
- a. A shared file at `skills/` root, linked into both skill folders like lesson-rule.md (f4, t3). b. Owned by the new skill and linked (d4).
- Starting point: one line `- checked: <time> <remote sha>` in CHART.md, written by charting (t3). Or nothing stored, reuse only inside one conversation (f4). Or the last span in `seats.yaml` (d4).
- Skip the code part when nothing outside `issues/` landed since that sha and no other chart opened or ended (t3). Waits and dependencies are still checked (f4).
- Charting runs it when it enters an existing chart it was not already working on, `pending map` charts included, before the first paid step or question (d4, t3). f4 adds compaction recovery.

**F6. How is a broken decision marked?**
- a. A new open fork that points at the old answer, listed first. The new answer becomes a dated correction under the old `## Taken` (t3). chart-issues already does this for seed decisions: "its own open fork asked as keep or change".
- b. A dated finding in the old fork, listed again under Open forks (d4, f4). The old `## Taken` keeps counting as answered.
- A fork that replaces an operator's answer is asked of the operator in every mode and waits under autopilot (f4, t3).
- Broken means it cannot be built as written or building it does harm, never that something nicer exists (t3).

**F7. Charting's own check finds a dead chart under autopilot.** It waits for the operator's yes with one `akrogon notice --attention` and moves on (t3).

**F8. How is the waiting fork printed in full?**
- a. From the fork file, which must hold the round as printed, refreshed with what landed, answered parts left out (f4, d4). Needs one sentence in shapes.md, as signposts already have.
- b. Rebuilt from the fork file in the round shape, nothing new stored (t3).
- A fork that is not researched yet is named in one line. The skill never researches a round (t3).

**F9. Leaves.**
- a. Two issues under one epic: the skill, then the docs with slot A agy gemini-4-neon high (t3, d4). b. One leaf with the docs inside (f4). implement-issue lets only slot A write, so an agy subagent cannot write docs inside another model's leaf.

## Report

What this is, what is done, what changed, what is left, one next step with the exact word to say, then the waiting fork in full. `elid` is named with a plain sentence on what it means, because agy has no copy of the alias (d4, f4, t3).

## Defects

- X1. When a wait ends, its `wait:` line stays (t3, f4). Needed here: the same stale line misled this chart.
- X2. The autopilot hold rule compares addresses (t3). Not needed here.
- X3. `lastStage` and `chartEnd` read end markers differently (d4, f4, t3). Not needed here.
- X4. `chartRow` counts an empty `## Taken` as answered when another heading follows (d4). Not needed here.
- X5. docs/reference-index.md says "twelve agent workflows" (t3). Goes with the docs.

## Door's leaning, one position among the rest

F1 a without `fix`. F2 a. F3 a. F4 a, with an open sibling as overlap, not done. F5 shared root file, the `checked:` line, skip of the code part only. F6 a. F7 as written. F8 a. F9 a.

## Not carried

- `fix` as a third word (t3): `continue` already records fixes, a third word is an extra choice.
- Compaction recovery as a trigger (f4): the same conversation already checked this chart, and the `checked:` line survives compaction.
- Reading every chart's Destination (f4): the operator asked for what still lingers, and ended charts older than the last check were visible then.
- No stored starting point (f4): every new session would pay a full check.
- Last span as starting point (d4): work landing inside a span is not covered.
- Session path as the only match (t3): finds nothing after `/clear`.
- Test fixtures for address reuse and interrupted closes (f4 P1, P2): each is one sentence of skill text, read by the reviewer.

## After rebuttals, 2026-12-17 (batch map-rebuttal: q8, t2)

- M1, q8: "nothing written" means no chart, leaf, worktree or GitHub change. Adopted.
- F1, q8: recheck holder and outstanding work before writing, and a direct attempt ends by its own route. Adopted.
- F1, t2 R2: an answer to the printed fork is `continue` with that answer. Adopted.
- F1 and F2, t2 R3: a resumed chart keeps its mode words and gets no second signposts round. Adopted.
- F2, q8: on a session mismatch, suggest the chart and ask. Dropped: the report is a read, its first line names the chart, and writes need a yes to that named chart. Standing dissent.
- F2, q8: no list of other charts after an ended match. Against t2 R1: name every other open chart of the repo. Decided for t2: the operator asked about what still lingers, and the tab-only list misses 7 of 11 in framework.
- F2, t2 R4: a chart another live tab is working on gets no offer to write. Adopted.
- F3, q8: read every Destination, old handoffs included. Dropped: the operator defined the context as "all of the open stuff that's still lingering", and framework has 144 KB of Destinations. Old handoffs were there when the chart was mapped. Standing dissent. Its parked leaves and both waiting headings are adopted.
- F4, q8: use the four existing grounds per owed step. Adopted. t2 R9: overlap may end in a proposed close that names the unfinished owner. Adopted.
- F5, q8: other destinations, incomplete checks and mutable records. Adopted: one sha per repo the chart's work lands in, no update after an incomplete check, and only the landed-code read is ever skipped. Its point on `issues/config.yaml` is dropped: without the `issues/` exclusion the skip never fires, because chart records land on main all day. Standing dissent.
- F5, q8: a pause inside one conversation can span merges. Adopted: it is the operator's own case.
- F5, t2 R5 and R6: start for charts without the line, and the sha is the one fetched when the map or check began. Adopted.
- F6, q8: settle both the blocking fork and the original. Adopted.
- F7, t2: one clause in the existing waiting list. Adopted.
- F8, t2 R7 against q8 (keep the round as printed): decided for t2. It deletes a difference between modes instead of adding a stored copy. q8's "settled choices marked, numbers kept" and "invalid means say what needs refreshing" are adopted.
- F9, t2 R8: two plain issues, no epic. Adopted. q8 wants one leaf with docs inside. Dropped: the operator named agy for the docs and asked for them in the leaves, and only slot A may write in a leaf. Standing dissent. Its wording fix in docs/reference-index.md is adopted.
- X1, q8: do not rewrite old wait lines. Dropped: `## Autopilot` is a status list, and the stale line misled `lean-deliverable-record` and this chart's intake. The check still reads the source. Standing dissent.
