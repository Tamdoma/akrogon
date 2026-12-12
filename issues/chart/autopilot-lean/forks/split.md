# Split

## Question

How is the work split into leaves? 1a six leaves in this chart (exchange-runner, rule-split, check-scripts, clean-start, autopilot-record, consultant-launch); 1b five, consultant-launch to a later chart; 1c seven, with the lifecycle re-read as its own fork.

### Carries

- slots/merged/map.md, signposts 5a amended (one leaf per cut).

## Findings

- The lifecycle re-read rule (S6) was added by commit 6490a86c (2026-10-14, "Seats kept acting on rules edited after their first read"), kept by shared-rules/forks/shape.md:22 ("Stays", 2026-11-10) and factory-wins/forks/contracts.md:57 ("not a broad exemption from fresh phase reads"), and its skip form rejected in akrogon-speed/forks/read-batching.md (2026-12-06).

## Taken

Operator, 2026-12-12, verbatim: "1a". Then: "remve that s6 completely, we're not doing it".

Six leaves in one issue: exchange-runner, rule-split, check-scripts, clean-start, autopilot-record, consultant-launch (the last after its free probe and fork). The lifecycle re-read is not part of this work.

## Charting proofs

Free observation, 2026-12-12, by A at the registered root /home/ivan/Work/infra/akrogon (HEAD 6ffd8fba, installed release dd0cafc9): `akrogon config`, `akrogon flaky`, `akrogon status`, `akrogon status --reports` and `akrogon preflight` each exit 0; `akrogon pull` ran at this session's open. Claude subagent transcripts live in `<session folder>/subagents/agent-*.jsonl` beside the session file (observed for this door, 8e37947e); the session file itself holds no `isSidechain` record, so scripts/chart-usage.ts, which filters `isSidechain`, counts none of them. Limits: exit codes only, no failing case observed; codex, pi and agy subagent storage not observed.
