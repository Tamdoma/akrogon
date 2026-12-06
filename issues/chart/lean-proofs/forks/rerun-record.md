# Fork: rerun-record

## Question

Under 4a a build, boot or browser run is a one-time run-check proof with the log in the report, rerun only when a later leaf changes the build, boot or browser tool or the capability (proof-home Taken point 1). Two kinds of rerun now exist: the in-leaf rerun after a repair changes a proof's inputs (check-issue:97, implement-issue:64), and this later-leaf rerun. plan-issue:49 already gives each proof a "rerun trigger" (in-leaf meaning). The run-check log can be pruned (`akrogon prune`), so a path alone may not survive (D map R8). brief-template.md:47 asks for "a path to any required end-to-end artifact".

Sub-questions:
1. What the report keeps for a one-time run: the command, the log path, the observed result lines, the tool versions?
2. Who notices the later-leaf trigger, and how, when the later leaf's planner never reads earlier reports?
3. How the two rerun kinds are named apart in the text.

Options for 2:
- a. The later leaf's planner: when its criteria or diff change a build, boot or browser tool, its config or the capability, it plans a fresh one-time run. Earlier reports supply the command only when found. No index.
- b. A repo-level record listing each one-time proof's command and trigger, read by planners.
- c. The reviewer flags a missing fresh run when the diff touches those files.

Locks: proof-home Taken (one full home at standing-design.md:9-14, compact seat line, the trigger duty stays at plan-issue:49), regression-clause Taken, signposts 3a and 7a.

## Findings

Merged from slots/rerun-record-A/B/C/D.md (Part 2).

- RR1. The report quotes the full run-check command and the output lines that show the criterion, plus the `check <label>: <exit> <path>` line. A path alone does not last: completeOwner deletes untracked logs at close (src/AREA.md:22, docs/reference/checks.md:155) and prune removes closed owners (src/prune.ts:459) (A,B,C,D). Also the revision it ran on (C,D). An artifact is cited only if the criterion needs it, and no secrets go in (D).
- RR2. Tool versions: A and C keep the relevant versions. B keeps none, because the lockfile at the merge commit pins them. D pins a version only when the revision cannot recover it or when the version change is what the proof tests.
- RR3. Q2: a, the later leaf's planner from its own brief and planned diff. The reviewer catches an unplanned change in the final diff with no new run as a Fix (B, C), using the existing diff read, not a new scan (D). No index b: it rots, every proof-making leaf edits one shared file (6a, #40), and 3a has no harm to justify it (A,B,C,D).
- RR4. Trigger scope: the first build of a capability, then a change to the build, boot or browser tool, to its config where that changes how the tool builds, boots or drives a browser, or to its toolchain version. Not every later product edit, and not an incidental lockfile line (D). A later leaf that changes the behavior itself proves its own criterion anyway (A).
- RR5. Naming: "rerun trigger" keeps its in-leaf meaning (plan-issue:49, check-issue:97, implement-issue:64) (A,B,C,D). B: the later-leaf case is not called a rerun at all. It is a new run the changing leaf owes. C: call it a "later-leaf re-proof". D: "prove a later tool change". A: "fresh one-time run".
- RR6. Old reports are optional command references, never required. Pick the smallest current invocation rather than blindly replaying a stale command (C,D).
- RR7. Seat words: plan-issue:49 needs no new rule beyond naming the changed tool and planned command (B: no change; C, D: add the trigger line). brief-template.md:47 drops "path to any required end-to-end artifact" for the quoted command and result lines (B,C,D). check-issue:55 gains the net and :97 stays (B,C,D).

## A's proposed shape

standing-design.md:9 run clause: "a run that builds, boots or drives a browser is a recorded run through `akrogon run-check`, never a test file and never kept in the suite; the leaf report quotes its command, the revision and the output lines that show the criterion, with a tool version only when the revision cannot recover it or the version change is what is proven; inside the leaf it follows the plan's rerun trigger; a later leaf owes a new such run of its own only when it changes the tool that builds, boots or drives a browser, that tool's config in a way that changes how it does so, or its toolchain version."

- Versions per D (RR2). Naming per B: one meaning for "rerun trigger", and the later case is "a new run the leaf owes", no new term (RR5).
- plan-issue:49: no new rule. Its existing "command that observes it" is what the report quotes, and the later-leaf duty lives at the home and in the compact line.
- brief-template.md:47 and check-issue:55,97 as RR7.

## Taken (A's pick, semi-autopilot, 2026-12-06)

A's proposed shape, accepted by B, C and D in rebuttal, with their fixes (marked):

standing-design.md:9 run clause: "a run that builds, boots or drives a browser is a recorded run through `akrogon run-check`, made when a capability is first built, kept out of the suite and adding no new test file; the leaf report quotes its command, the revision, the `check` line and the output lines that show the criterion, cites an artifact only when the criterion needs one, and names a tool version only when the revision cannot recover it or the version change is what is proven; inside the leaf it follows the plan's rerun trigger; a later leaf repeats the run for an already-proven capability only when it changes the tool that builds, boots or drives a browser, that tool's config in a way that changes how it does so, or its toolchain version."

- First-build case explicit, and "repeats ... for an already-proven capability" (B, C, D). The `check` line and the artifact when needed are kept (D). "Kept out of the suite, adding no new test file" means an existing opt-in driver script may make the run (D).
- The compact seat line (proof-home point 2) carries the trigger in a few words, "on first build, or when a later leaf changes that tool, its config or toolchain", so a planner who skips the home still sees when a run is owed (C). This is the one qualifier the line holds.
- "Rerun trigger" keeps its in-leaf meaning. The later case is "a run the leaf owes", with no new term (B, RR5).
- plan-issue:49: no new rule. brief-template.md:47 replaces "a path to any required end-to-end artifact" with the quoted command, `check` line and result lines (B,C,D). check-issue:55 gains the net: a final diff that changes such a tool, its config or toolchain, or first builds such a capability, with no run quoted in the report is a Fix. B asks for no run when the diff touches none (B,C,D). :97 stays.
- Versions per D, which B adopted.

Rejected: b (index) and c alone (review as the only owner).

Standing dissent: none.

## Needs

none
