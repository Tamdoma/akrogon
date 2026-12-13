# Brief: consultant-launch

## What

Door-created Claude consultants start with `--strict-mcp-config --no-chrome`, plus `--mcp-config <registered repo root>/.mcp.json` when that file exists and names at least one server. Every other seat keeps today's launch.

## Why

A real Claude consultant carries 59,430 tokens at its second call with today's launch and 44,011 with these flags, 15,419 fewer on every call after the first, from global MCP connectors and Claude in Chrome that no measured consultant used; a project server passed this way still loads (forks/consultant-launch.md Charting proofs).

## Done-criteria

1. Every Claude consultant started through src/seat.ts startConsultant (the `akrogon seat --slot` path and any other caller) gets the added flags, with `--mcp-config <repo.root>/.mcp.json` placed before another option, never last, when the file names a server, and no `--mcp-config` when the file is absent, empty or names none; lifecycle seats, the watch consultant, other harnesses and the machine launch line give the same argv as before. Proof: the leaf's own tests of the launch argv.
2. Live run: a real Claude consultant started through startConsultant with the new launch, given a two-step task, carries at least 10,000 fewer tokens at its second call than the unflagged recipe given the same task, read from both transcripts (measured 15,419); in a scratch repo whose `.mcp.json` names a stub stdio server, the consultant calls that server's tool. Proof: one narrow live run per case under the isolation in the design.
