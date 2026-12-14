# Fork: optimize the lean door after bench p1

## Question

The first valid pair (p1) put the lean door above base on raw all-seat input (+15.6%) and level on cost, with fewer review losses. The door asked the consultants for the causes and fixes, priced at real vendor rates. Question, findings, disagreements and the door's positions: slots/merged/opt-1.md (returns opt-1-*, opt-1-reset-*, opt-2-prices-*, opt-2-policy-*).

- Q1 Remove the post-signposts reset in every mode (reopens forks/no-autopilot-reach.md decision 1); keep the chart-switch handover.
- Q2 Measure, in one paired bench run, consultant subagents on a cheaper model against the forced seat model, before any change.
- Q3 Switch the bench's deciding measure to all-seat API-equivalent cost, raw tokens beside it.

## Findings

slots/merged/opt-1.md. Operator inputs during the exchange, verbatim: "Ask the consultants why we even need to reset so much? If anything, we should be resetting even less than before, right? Challenge me freely." | "Yes, cache reads are incredibly cheap, so as long as the cache read is active, I have no problem with a little bit bigger context. Optimize around that: but still find out if the token spend can be less" | "Even less resets on consultants if it means linger reading from the cache. Look at the prices, they are much much smaller than reading from the cache." | "Even if it reads much more tokens. Challenge me and tell the consultants to check this fact." | "Let them do research from actual prices and how caching works for all harnesses and vendors were using. We need an optimal solution, while also keeping the good parts from the new update."

## Taken

Operator, 2026-12-13, verbatim: "Let's go with recommendations. Start the entire process and notify that other test charting agent that is running the tests. Communicate with each other."

Taken: Q1 yes, Q2 yes, Q3 yes, with the door's positions in slots/merged/opt-1.md: consultant restarts stay as today (chart entry, leaf review); keep the other six merged changes; the fixes in its agreed list plus the done-marker report; no handoff script (chart-cost/forks/handoff-script.md lock); no price or rate in a skill script (chart-cost/forks/proof-of-saving.md Taken Q2 = 2a), so prices live in the bench runner. Seats: the door's report said it would hand off the fixes "for the same seats as before (Claude builds, Astra reviews)", the autopilot-lean slots block; taken with this answer.

## Charting proofs

Budget: n 0, m 0. Every observation below is free.

### Operation proof: hc child exit seen without a note
- Operation: `hc run --bg --no-notify <cmd>` from a parent terminal, then `hc wait --children any --timeout 30 --json` in that parent.
- Command and inputs: a throwaway parent `hc run --bg --no-parent --name lf-probe bash -c "hc run --bg --no-notify sleep 3; hc wait --children any --timeout 30 --json"`.
- Identity: the operator's local user, hc session infra.
- Version and date: hc on this machine, 2026-12-13.
- Observed result: the wait returned `{"children":[{"ended":true,"exit_code":0,"reason":"exit","terminal":"t67y",...}],"ended":true,"reason":"children",...}`: the parent's child wait reports a no-notify child's exit.
- Cleanup: `hc rm t67y`, `hc rm t67x`.
- Limits: the parent was a shell, not a harness, so whether a harness parent receives typed text was not observed (with `--no-notify` hc types none, per `hc --help`: "--no-notify Don't type notes about it into its parent"); an exit after `hc kill` not observed, only a normal exit.

### Operation proof: claude moves a running call to the background on a message
- Source: issues/closed/autopilot-lean/exchange-runner/implementation/report.md, Known limitations ("Claude moves a running tool call to the background roughly 20 s after a message reaches A during it"), and the p1 lean door transcript `b581f63b-7550-44eb-8581-58b9d29809ee.jsonl:223` ("Command was moved to the background ... so that a message that arrived while it was running can reach you"); the restart exit notice `<hc>t3 ab-slot-c-t1 exited (exit 0). Read: hc read t3</hc>` enters the same queue at :479.
- Limits: observed on Claude Code doors only.

### Operation proof: presence check root from the skill folder's real path
- Command: `cd $(realpath ~/.claude/skills/chart-issues)/../.. && bun -e "<the handoff.md presence check>"` on a draft leaf folder; then `cd ~/.claude/skills/chart-issues/../.. && ls src`.
- Identity: the operator's local user. Date 2026-12-13, release 29d8ed94.
- Observed result: the real-path root is `~/.akrogon/releases/29d8ed94...` and the check printed `[]`; the logical path resolves to `~/.claude`, which has no `src/`.
- Cleanup: none, read only. Limits: one installed link; a worktree checkout has no link and resolves either way.

### Operation proof: agy transcript token fields
- Command: python read of `~/.gemini/antigravity-cli/brain/0580d87f-.../.system_generated/logs/transcript.jsonl` collecting keys containing "token"; `ls brain/964c6902-.../.system_generated/logs/`.
- Observed result: 292 records; fields `input_tokens`, `cache_read_tokens`, `output_tokens`; a `conversations/<id>.db` session has `brain/<id>/.system_generated/logs/transcript.jsonl`. Limits: whether checkpoint records repeat earlier usage was not established (leaf review 2), so the agy reader is not handed off.
