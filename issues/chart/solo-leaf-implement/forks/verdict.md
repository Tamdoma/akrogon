# Verdict: does akrogon stop splitting a leaf across implement workers?

## Question

Q1. Given signposts 1a and 2, do the records, the practitioner sources and the fake-case trial flip akrogon to A alone?

### Carries

Signposts 1a, 2, 3a, 4a. forks/trial.md pass line. slots/map-merged.md.

## Findings

- Records since 2026-10 (B, C, D, A): solo leaves needed equal or fewer repairs at matched size; delegated leaves used about 2x the tokens and 3x the requests and spawned a median 3 to 4 worker sessions; A compacted more often on delegated leaves. Not causal: mode was not assigned.
- Practitioners 2026-09 to 2026-12: Anthropic Applied AI (2026-10-22), UIUC arXiv 2611.33893 (2026-11-25), arXiv 2610.10263 (2026-10-07), arXiv 2609.19759 (2026-09-17) and VS Code docs (2026-12-02) all favour one writer, with subagents kept for reading, independent review or large from-scratch modular builds. Counter: Zechner (weak), OpenAI Agents API native subagents.
- Trial (forks/trial.md): all arms 17/17 hidden tests; Fixes D 4, W 4, F 5, inside the one-Fix allowance; tokens D 4.68M, W 0.65M, F 0.28M for implement. Pass line met by W and F.
- Remaining read-only helpers under 3a still use subscription tokens (B); not measured.

## Taken

A's pick (semi-autopilot), 2026-12-05: yes. Akrogon's `issues/config.yaml` changes `implement: subagents` to `implement: inline` now (signpost 4a), as a step on main; workers stay an opt-in for the other 11 repos and standalone runs. Reason: quality no worse in records and trial, cost 2x lower in records and 7x lower in the trial, and every recent practitioner source agrees (signpost 1a, ties to A alone). Rejected: waiting for more runs (2 was answered with a fake case, and the records already hold 1,200 leaves); deleting the worker path now (4a defers it). Standing dissent: D holds that the records are a direction, not a causal estimate. The deletion chart opens after the pilot named in CHART.md Off route.
