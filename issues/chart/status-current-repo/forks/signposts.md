# Signposts: status-current-repo

Original for this door session, answered by A under full autopilot (operator words: INTAKE.md `## Source: operator door message 2026-12-19T19:14Z`). One chart in the session: status-current-repo.

## Question

### 1 · What counts as "what's happening inside the current repo"?
Research: better-than-training · src/status.ts:853-995, src/admission.ts:183, read at origin/main 3e553a1a on 2026-12-19 · inside a repo the leaf table is already local, but the `waiting steps:` lines and the run line still cover every repo, and the run line is also the footer of `--charts` · widened the question from the pictured line to every line owned by another repo.
- 1a. Every line about another repo's work goes: its `waiting steps:` line and its run-line block, in plain status and `--charts`. Machine lines (`Listener:`, `deploy failed:`) stay. Reason: matches the operator's words, not only the screenshot. Cost: a running check in another repo is no longer visible from inside this one.
- 1b. Only the `waiting steps:` lines go. Reason: smallest change. Cost: other repos still appear whenever any run waits, so the request is half met.

### 2 · Where does the all-repo view stay?
Research: better-than-training · docs/guide/02-set-up-a-repo.md:112, docs/reference/commands.md:44, gh-repo-view(1) read 2026-12-19 by B · outside a registered repo status already lists every repo, `--json` covers every repo from any folder, and `gh` defaults to the current repo the same way · made "no new flag" an option.
- 2a. Outside a registered repo, and `--json`, as today. No new flag. Reason: the wider view already exists; removing over adding. Cost: seeing everything means changing folder.
- 2b. Add an `--all` flag. Reason: one-step wide view from anywhere. Cost: a new flag, docs and tests for a view that already exists.

### 3 · Ranked priorities for every later pick
Research: issues/chart/provenance-line-forms/forks/signposts.md `## Taken` (precedent, A, same day), slots/merged/signposts-research.md · B reworded the third priority · shaped the ranking.
- 3a. (1) the operator's words as stated; (2) the fewest moving parts that remove the cause (one selection of boards and runs by the current repo); (3) each consumer keeps the facts it needs, and the intended loss of other repos' lines inside a repo is documented. Reason: standing values function over form and removing over adding. Cost: none found.
- 3b. Put "no consumer loses any line" first. Cost: protects the behaviour being removed.

### 4 · Hard limits
Research: operator · issues/chart/provenance-line-forms/CHART.md mode record (operator 2026-12-19, "yes, absolutely / This should not happen.") and docs/reference/commands.md:44 (`--json` contract) · carried.
- 4a. Every record this chart writes to the public akrogon repo names no other registered repo, chart, file or report identity (counts only); `--json` output, `--reports` owner lookup, `status <slug>` and readiness reads stay as they are. Cost: none.

## Findings

Research returns: slots/signposts-research-A.md and slots/signposts-research-B.md, merged in slots/merged/signposts-research.md (skipped batch, one consultant return). No standing dissent: the return kept every proposed signpost, reworded priority 3 (taken) and widened question 1 to the run line (taken as 1a).

## Taken

A's picks, full autopilot, 2026-12-19:
- 1a. Rejected 1b (other repos still show whenever a run waits).
- 2a. Rejected 2b (a flag for a view that already exists).
- 3a. Rejected 3b (would keep the removed lines).
- 4a. Carried operator instruction and existing contracts.

Account: 1a avoids meeting only the screenshot and not the words; 2a avoids a second way to the same view; 3a avoids guarding the very lines being removed. The session gives up seeing other repos' activity from inside a repo.

## Needs

- none
