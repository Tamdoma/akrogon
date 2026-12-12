# Intake: phase-log-eacces

## Scope

a committed phase move always writes its log row (Tamdoma/akrogon#203)

## Provenance

- GitHub: Tamdoma/akrogon#203
- Operator: 2026-12-12 message 1

## Source: Tamdoma/akrogon#203

# Phase moves lose their log row when a seat's /proc environ is unreadable (EACCES)

Source: Tamdoma/akrogon#203
URL: https://github.com/Tamdoma/akrogon/issues/203

Origin repo: withheld (private consumer repository)

Unverified intake.

## Observation

`akrogon phase <leaf> check.repair --slot B --verdict fix` printed `moved check.repair`, then exited 1 with `Move to check.repair is committed, but log append failed: EACCES: permission denied, open '/proc/70284/environ'`. state.yaml showed the new phase. In the same repo, three leaves that merged on 2026-12-12 have no `check.review -> merge` row in `issues/log.jsonl`. Their log goes straight from `implement -> check.review` to `merge -> merged`.

## Location

`akrogon phase` log append (src/phase.ts:300-315 → src/log.ts `logMove` → src/transcript.ts `proc`), release 93d774e.

## Reproduction

Seen once with the error printed (a codex B seat in check.review). The missing rows on the other two leaves suggest it repeats. Exact trigger not reproduced.

## Expected behavior

A committed move always appends its log row. An unreadable process environment lacks transcript data, but it should not cost the row.

## Urgency

The log is the record that `status`, timing and pruning read. Lost rows make a leaf's history look as if it skipped check. Workaround: none known. Phases still move.

## Suspected cause

Agent's view. `proc()` in src/transcript.ts reads `/proc/<pid>/{cmdline,environ,fd}`, and its `gone()` treats only ENOENT and ESRCH as "no transcript". `environ` needs ptrace access to the process, so it gives EACCES when the seat runs as a different user, in a sandbox, or under a stricter Yama ptrace scope. `cmdline` stays readable in those cases. The EACCES propagates out of `logMove`, and phase.ts:311 turns it into "log append failed" after the move is committed, so the row and the visit_start timing are skipped.

Files read: src/transcript.ts:11-42, src/phase.ts:290-315, src/log.ts:45 (signature only). These are installed release copies, not checked against the destination source. Not inspected: which process 70284 was, or whether the two silent missing rows took the same path. Disproved if `logMove` has no route into `transcript.ts`.

Related reports: none found (searched Tamdoma/akrogon, all states, "log append failed environ" and "transcript EACCES", limit 10, plus own reports since 2026-12-10).

## Source: operator 2026-12-12 message 1

Look at the latest issues that I've pulled. We need to resolve all of them. The most important one is the latest one that the framework just posted. All the other ones I want to do semi-autopilot, but this one I want to do manually. These are the following consultants that we use. Slot B will be GPT 6.3 Astra High, slot C will be Claude Fable 5.2 Medium Effort, and slot D will be Muse wonderful with pie as harness, high effort. We need to come to the best conclusion by thinking like systems thinkers. Simplicity, clarity, and elegance above all, function over form. Less code is better than more code. Removing code is better than cramming if there's a defect that's causing the problem in the first place.

## Agent findings

pending map
