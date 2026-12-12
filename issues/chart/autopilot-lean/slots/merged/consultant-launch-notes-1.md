# Merged: consultant-launch-notes-1

Batch relabelled (keys/consultant-launch-notes-1.b64). Returns: -b4, -i3, -q6, -x7. Merged 2026-12-12 by A.

## Measured use

- Claude consultant sessions in five charts: 12 sessions, 297 calls; 0 skill invocations, 0 MCP calls, 0 slash commands; Bash 243, Write 42, Read 46, WebSearch 15, Agent 11 [b4]. A second count over 10 sessions, 230 calls: Skill 0, mcp 0 [x7]; same for four charts [q6].
- The probe logs in direct/ match the fork's figures [b4].
- Saving per chart, strict MCP only: 41,140 to 192,610 tokens, 0.9 to 1.8% of the consultant's context [b4], 0.21 to 0.37% of all-seat chart context [x7 q6]. Strict MCP plus no skills: 133,144 to 623,356, 0.69 to 1.20% of all seats [x7 q6].
- The remaining base is Claude Code's own prompt, built-in tool schemas, ~/.claude/CLAUDE.md (11,024 B) and ~/.claude/rules/haiku.md (3,155 B), which no flag here removes; hooks rule out `--bare` [x7]. The 15k gap between the print-mode probe (33,897) and a real consultant (48,887) is untouched by every probed flag and not explained [x7 b4].

## Q1

- None, drop the leaf [i3 q6 x7]. Reasons: 0.2 to 0.4% of a chart; one leaf repays only after about 200 charts [b4 estimate]; `harnessArgv` is shared by lifecycle seats and the watch consultant, so a consultant-only flag needs a new branch [q6 x7]; the operator can add the flag to their own launch line in ~/.akrogon/config.yaml with no code [i3 x7].
- Strict MCP only, on the consultant start path alone [b4]. Removes text no consultant used; one argv element; proven by a live check that WebSearch still loads and the first-call context drops.
- Strict MCP plus no skills: rejected by all four. It breaks the direct route (step 4 `check-issue`, step 6 `broadcast-issue`) and strips domain skills a consultant charting another of the 13 registered repos may need [x7 q6 b4 i3].
- Pitfalls if a flag is taken: project `.mcp.json` servers in other registered repos are lost unseen [x7 q6]; WebSearch after `--strict-mcp-config` unverified [b4]; a user `--mcp-config` in the machine line can clash [x7].

## A's current leaning

None; drop the leaf. Record the optional machine-setting edit under Off route.

## Not carried

- Strict MCP in code [b4]: 0.2 to 0.4% of a chart against a new branch in shared launch code and a leaf.

## Open (not this fork)

- A fresh consultant session per fork [b4]: this session's Claude consultant averages 215,297 context over 81 calls. Not in the taken split or signposts levers; unmeasured.

## Rebuttal: consultant-launch-rebuttal-1 (2026-12-12)

Batch relabelled (keys/consultant-launch-rebuttal-1.b64): -c8, -u4, -w7.

- Probe missed the main cost [w7 u4]: real fable consultants add about 11k at call 2 when the claude.ai and plugin connectors join (8 of 8 sessions; B here 48,887 then 60,509). Outcome: re-probed interactively (forks/consultant-launch.md `## Charting proofs`, second set): flags `--strict-mcp-config --no-chrome` cut 15,419 per call after the first (59,430 to 44,011). The leaning changes.
- Consultant loss [c8 u4 w7]: one consultant in tamdoma/framework used Context7 (2 calls), a project `.mcp.json` server; three registered repos carry `.mcp.json`; a passing WebSearch proves nothing about MCP (WebSearch is built in) [w7 u4]. Outcome: carried: the lean launch passes the chart repo's own `.mcp.json` with `--mcp-config` when it exists, so project servers stay and user-level connectors go.
- Machine-line edit [c8 u4 w7]: reaches lifecycle seats and watch consultants in every repo. Outcome: withdrawn as an option; a consultant-only change sits in `startConsultant`, not shared `harnessArgv` [u4].
- Skills [u4]: loss of a supported invocation, untested as a failure. Outcome: no-skills flag stays rejected.
- Bench [u4]: if dropped, both arms keep the same recipe. Outcome: not dropped; the lean arm uses the new recipe.
- Fresh consultant per fork [c8 w7]: c8 measures 55% gross on this session's 89 calls; w7: atypical session, each restart writes about 95k to 110k at the double rate, and token-spend parked fresh-session rebuttals behind a paired quality trial. Outcome: outside this chart's split; named to the operator only.
