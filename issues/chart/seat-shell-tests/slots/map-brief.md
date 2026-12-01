# Brief: opening map for chart seat-shell-tests

You map independently. Do not read any other slot's map (`/home/ivan/Work/infra/akrogon/issues/chart/seat-shell-tests/slots/map-*.md` other than your own).

Reading rule: read process text by named section, locating the section before reading it, batching independent reads with bounded output, and reading content you already hold at most once per session. Sections you have not read, content that changed, and content lost to compaction stay readable; the full source is allowed when it is the subject of the work. Name sections, never line ranges.

Intake: /home/ivan/Work/infra/akrogon/issues/chart/seat-shell-tests/INTAKE.md (GitHub Tamdoma/akrogon#165 verbatim plus agent findings).

Locks (operator signposts, /home/ivan/Work/infra/akrogon/issues/chart/seat-shell-tests/forks/signposts.md `## Taken`): 1a less code first; 2a reuse tests/isolation.ts and src/tool-cgroup.ts isToolEntryDir, add nothing new unless nothing existing can carry it; 3a fix the whole bug class (direct test runs and the realBash-rendered test wrapper); 4a fewest leaves, likely one.

Live surfaces: /home/ivan/Work/infra/akrogon/tests/isolation.ts, tests/tool-entry.test.ts, tests/tool-entry-tracing.test.ts, src/tool-cgroup.ts, src/seat.ts (startSeat wiring per harness), src/run-check.ts (constructedEnv, the #164 fix 5d425ea8), bunfig.toml (preload), learnings/LESSONS.md and the history file the agy tool-entry line names.

Task: a proportional territory map. Cover the material forks with options and what each could break or invite later, practitioner questions, pitfalls over the work's lifetime and what removes each, the done-criteria you would write with their cheapest sufficient proof, and anything in scope that is still fog. Cite path:line for each claim. Under 60 lines.

Write to /home/ivan/Work/infra/akrogon/issues/chart/seat-shell-tests/slots/map-<your slot letter lowercase>.md, then run `hc send t126 "done <X>: <return path>"`.
