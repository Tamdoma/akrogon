# Merged: signposts-research (tier-runtime, shared with timings-reread, usage-agy, seat-isolation)

Returns: c6, e0, j2, w4 (relabelled; key slots/keys/signposts-research.b64).

## Points

- tier-runtime: one cause under #210, #211, #213: the tier hands harness processes a link folder as XDG_RUNTIME_DIR built at tests/e2e/tier.ts:133 under the leaf temp root, and the claude shim exists only to push that folder and AKROGON_HOME into harness processes. [c6 e0 j2 w4]
- #210 is tier-only: probe shows the live session names the caller; a link-folder XDG_RUNTIME_DIR with the core's HC_TERMINAL_SOCKET gives needs_target. The intake's stdin/file-capture hypothesis is disproven. [c6 e0 j2 w4]
- #210 routes: pass the door address as TERMINAL (c6), set HC_TERMINAL_SOCKET to the link (lesson), unset it (c6 e0). e0 and j2: an explicit TERMINAL argument does not establish the caller for message wakes (hc schema terminal.wait separates caller from terminal). [c6 e0 j2]
- exchange.ts:600 parses wait stdout without its exit code, masking any hc error as a SyntaxError; independent of the tier. [c6 e0 j2 w4]
- #211: hc charges 16 bytes past the visible socket path; the real bound on the visible link is 91 bytes. Three existing guards compare to 107 and pass refused paths (watch-tier.ts:182, watch-live.e2e.ts:778, hc-fixture.ts:322). [c6 j2]
- #211 removal by construction: place the runtime under the real runtime dir as hc-fixture.ts:317-319 and watch-tier.ts:47 already do; worst case 71 bytes. [c6 e0 j2]
- clean-start.e2e.ts (named in #211) was deleted in d01e7e20; the fault still applies to startTier. [c6 e0 j2]
- #213 no-shim route: brake.e2e.ts:65-71 passes AKROGON_HOME and XDG_RUNTIME_DIR through the harness line's --settings env; no harness-named file on PATH means no dispatcher loop. [c6 e0] brake.e2e.ts carries the same #210 mismatch (no HC_TERMINAL_SOCKET). [e0]
- #213 workarounds cost: exec'ing the vendor CLI skips account selection; a folder named .../omarchy/agent-accounts/bin/ depends on a third-party substring. A shim removing its own folder from PATH before exec lets the dispatcher find the real CLI. [c6 j2 w4]
- A different-mechanism tier fault exists: learnings/history/2026-12-13-live-tier-external-effects.md (the tier door's gh wrote to the real project). [c6 j2]
- Two tier builders duplicate setup: startTier and startWatchTier. [c6]
- timings-reread: wakeRows (src/timing.ts:217) covers the loop's fields; measured readTimings ~89-95 ms vs wakeRows ~20-26 ms cold, ~0 cached. One-word swap. [c6 e0 j2 w4]
- wakeRows semantics differ: reuses old rows on read errors and ignores an unterminated tail; readTimings parses the tail. Matters for the deletion guard, not speed. [j2] e0: production appends whole lines and prune renames, so compatible.
- The scratch-* sweep path is cold today: no scratch-* folder exists and nothing creates one (prune.ts:318 calls them legacy); removing the sweep may remove the loop. [c6]
- Other readTimings callers: none in a per-leaf loop. [c6 e0] e0: next.ts:868 and status.ts:118 could also move to wakeRows.
- Sweep builds rows before cheap short-circuits (unsafe, directLeaf, seatLive). [e0] Unconditional hoist across all repos loses the no-qualifying-leaf skip. [j2]
- usage-agy: CHECKPOINT is a separate compaction call with its own request id; count it once. [c6 e0 j2] Older (before 2026-11-05) CHECKPOINTs carry no tokens; older PLANNER_RESPONSE lacks model. [e0]
- agy created_at is the step's start, 1-second granularity; using t > t0 drops most single-call turns; turn timing is weaker than token evidence. [e0 j2]
- seats.yaml holds conversations/<id>.db; tokens are in brain/<id>/.system_generated/logs/transcript.jsonl, located relative to the recorded path. [c6 e0 j2]
- ERROR/CANCELED planner records carry real tokens; do not filter to DONE. [e0] input_tokens is uncached. [e0] j2: cache read often exceeds input, do not subtract.
- Subagents: return null like codex and pi; child links are not structured. [e0 j2]
- The usage table gates nothing (handoff.md:9). [c6]
- seat-isolation: only trial arms leaked; production cross-leaf reads are often legitimate and some are required (lifecycle-rules.md:7, closed brief test-keep-reason). [c6 e0 j2 w4]
- systemd scopes reject ProtectHome (probed: Unknown assignment); bwrap breaks delegated cgroup writes and is bypassed by run-check over D-Bus; shared .git exposes every branch. [e0 c6 j2]
- Fix belongs in trial setup, not seat launch. [c6 e0 j2] j2: hiding prior trials was not enough in run 4; concurrent arms also contaminated.

## A's leaning

Remove the tier faults at their shared cause in the tier builder, keep production code changes to the exchange.ts exit-code defect; swap to wakeRows; add an agy reader with counted CHECKPOINTs and null subagents; close #208 with the trial-setup finding. One position among the rest.

## Not carried

- Lint or test flagging readTimings in loops [c6 raises it as an invitation]: ground: no other caller in a loop; a guard adds machinery for no case.
- Moving next.ts:868 and status.ts:118 to wakeRows [e0]: ground: not reached by #209's trigger (not per-leaf loops); adjacent cleanup.
- Reordering reconcileHost short-circuits [e0]: ground: the swap makes the read ~0 ms cached; extra moving part.
- Scraping agy subagent conversations [e0 asks as a question]: ground: unstructured links, extra code; null matches codex and pi.
- Generalizing startTier and startWatchTier into one builder [c6]: ground: not reached by the reported triggers; adjacent refactor.
- Fixing the three 107-byte guards elsewhere [c6 j2]: ground: they guard their own runtime placements under realRuntime-short paths; to be confirmed at map whether the trigger reaches them.
- live-tier external effects [c6 j2]: ground: different mechanism; file per Drain if not already reported.

## Open questions

- Does removing the claude shim keep account selection for paid tier runs? (map)
- Is the scratch sweep legacy enough to delete instead of fix? (timings-reread map)

## Where positions differ

- #210 route: explicit TERMINAL argument (c6) against fixing the env in the tier (e0 j2 lesson).
