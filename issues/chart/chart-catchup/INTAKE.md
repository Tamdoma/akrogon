# Intake: chart-catchup

## Scope

One destination in the akrogon repo: a way for the operator to return to a chart after time away, learn what is done and what is left, and find out whether the chart is still valid or has been made obsolete by other work that landed.

## Provenance

- Operator: door message 2026-12-17, door t65r
- Reference the operator linked: https://github.com/t3dotgg/tstack/blob/main/skills/catch-up/SKILL.md, read 2026-12-17

## Source: operator note 2026-12-17

https://github.com/t3dotgg/tstack/blob/main/skills/catch-up/SKILL.md <- I need something similar in the Akrogon stack of skills. We need a name for it, something that makes it different than catch-up but still catches the essence of it. Also, we need to make sure that this skill fits the entire Acrobat process. We're not just blindly putting it in, but we need to make it fit the process itself and where it makes sense. The intent behind this will be that if sometimes I forget about the charting process and go away for a day, a few days, or so, I need to be caught up. But also, it needs to find whether the current state is still valid because sometimes we'll have multiple charting processes done at the same time, if you understand what I mean. I don't think Akrogon prohibits using multiple charting processes at the same time. The whole point of this skill is to catch up and know what's done, and if nothing else needs to be done, then we just discard it. Or if the merges from different work trees have made the charting process obsolete, then this also has to be accounted for. Slot b consultant: Fable 5.2 high. Slot c consultant: GPT 6.3 Astra high effort. Semi-autopilot mode, I want to determine the way the journey goes.

## Source: the linked catch-up skill, verbatim

````markdown
---
name: catch-up
description: Trigger this if the user says 'catch up' or 'catch me up'.
---

# Catch Up

Get the user back into flow on an old thread with minimal cognitive load, or
clear it out if the work is no longer needed.

A "catch up" request authorizes closing this thread's own PRs/issues, posting
the teammate handoff comment, rebasing with `--force-with-lease`, cleaning up
task-started resources, and settling on Drop. Never merge or close a teammate's
PR. Use `leaving-pr-comments` for every GitHub comment.

## 1. Check if the work is still needed

Fetch latest `origin` and verify against live GitHub and the current default
branch:

- Was our PR already merged or closed?
- Does the problem still exist on the default branch (not fixed, removed, or
  obsoleted by newer architecture)?
- Is a core teammate already further along (merged fix or further-along open
  PR)?
- Is it still significant enough to deserve the user's attention?

Choose **DROP** only when the evidence is clear. Choose **CONTINUE** when the
work is still needed or when dropping is a borderline call.

## 2A. DROP — close, notify, clean up, settle

1. **Close:** Close this thread's open PR(s) and obsolete issues we opened,
   with a one-line reason. If closing in favor of a teammate's *open* PR, leave
   the shared bug/feature issue open for their PR to close.
2. **Notify:** If closed in favor of a teammate's open PR, comment on their PR
   saying ours (link it) was closed in favor of theirs and asking them to let
   the user know directly if theirs won't merge.
3. **Clean up:** Stop task-started processes and resources (dev servers,
   watchers, tunnels, preview processes, temp databases/branches) strictly by
   recorded handle (task ID, PID after checking its command line, DB/branch
   name) — never by port, process name, or pattern. Leave shared data,
   unhandled items, and user-owned dirty worktree files untouched and note
   them. In T3 Code, call `unwatch_pull_request` if watching.
4. **Settle:** If every close and comment succeeded, call `t3_thread_organize`
   with `settle` as your last tool call when in T3 Code, then post a brief
   receipt. On any failure, report the blocker and leave the thread unsettled.

## 2B. CONTINUE — modernize and ELI5

1. **Modernize:**
   - Check base-branch changes since divergence for conceptual conflicts
     (changed APIs, invariants, or deleted/moved paths) — a clean rebase does
     not prove the implementation still fits.
   - If the goal still holds but the implementation no longer fits, stop before
     pushing and note the smallest credible rewrite in the ELI5.
   - Otherwise rebase onto the freshly fetched base (use a disposable worktree
     if the active one has uncommitted user edits), verify intent with
     `git range-diff`, run focused checks for the touched area, and push with
     `--force-with-lease` against the pre-rebase head SHA.
   - With no PR yet, rebase a clean local branch onto latest base and leave
     dirty edits untouched.
2. **ELI5:** Leave the thread unsettled and summarize in plain English so the
   user can scan it in 15 seconds (no commit logs or diff play-by-play):
   - **What this is:** one sentence on the problem and why it still matters.
   - **Where it's at:** PR/issue link, what's built, rebase/rework status, and
     live CI/review state.
   - **What's left:** 1–3 bullets on actual blockers or remaining work.
   - **Next step:** one concrete action or single decision, recommendation
     first.
````

## Source: operator messages 2026-12-17, sent while the signposts research ran

Also, inside of the handoff, we need to update the documentation (agy neon high subagent can do it), so make sure this is accounted for in the leaves.

Simplicity, clarity, elegance, adherance to the akrogon factor.y

Also, the new skill must mention "elid" inside: look at what elid and eli do inside of your system prompt. They tie into each other. All output needs to be elid style output.

(The aliases as they stand in the operator's global instructions, read 2026-12-17: eli = "Explain this like I'm 18. Simplify your language. Shorten your response." elid = "Same as eli, but keep the previous response structure. Dumb it down even more and give context to make it easy to make a good and informed decision.")

## Agent findings

- Several charts can be open at once. The door works one at a time and only holds handed work whose folder, report identity or Destination another door's open chart already holds (skills/chart-issues/assets/autopilot.md, "Handed work is held when another door's open chart").
- `akrogon status --charts` (src/status.ts `chartRows`) shows forks taken, fog, stage and age per chart. It does not say whether a chart is still valid, what it waits on or what to do next.
- Resume today is one line in skills/chart-issues/SKILL.md ("After compaction on an unfinished chart, resume from CHART.md and the selected fork's linked context") plus the mode-record rules for `continue <mode value>`. Nothing rechecks a chart's findings against what landed since.
- Live cases, read 2026-12-17 in /home/ivan/Work/infra/tamdoma/framework with `akrogon status --charts`: 13 charts in stage `charting`, 12 of them 10 to 11 days old. Examples: `lean-walk-control` has every fork taken and waits on the operator's word that an akrogon change merged. `lean-removals` is still `pending map by fresh A`. `emdash-start-flakes` has no map and a handover entry. `hooks-test-isolation` says "Closed at intake 2026-09-18" in prose, which is not an end marker.
- The akrogon repo itself has 32 charts, all handed off or closed.
- The door reads "akrogon factor.y" as "Akrogon factory", the existing process. These two messages arrived after the research briefs were sent, so the consultants get them with the next brief.
- Correction 2026-12-17, read in the files after the research (slots/merged/signposts-research.md): `lean-walk-control` does not wait on an akrogon change any more. Its CHART.md line 35 records that the operator's word came on 2026-12-05, while its `wait:` line 53 still says it waits. The first reading above took the stale line.
- Correction 2026-12-17: `hooks-test-isolation` counts as closed in `akrogon status --charts`, because `lastStage` (src/status.ts:413) accepts any line that starts with `Closed`.
- `elid` is in the global instructions of claude, codex and pi (read 2026-12-17). No copy was found for agy under ~/.gemini.
