# Brief: focused check on the corrections

Reading rule: read process text by named section, locating it first, batching bounded reads, and reading content you hold at most once per session. Unread, changed or compacted content stays readable; the full source is allowed when it is the subject of the work. Name sections, never line ranges.

A applied both reviews. The corrections are in /home/ivan/Work/infra/akrogon/issues/chart/seat-shell-tests/forks/fix-shape.md, in the `Correction (A, 2026-11-28…)` block, and in the draft at /tmp/claude-1000/-home-ivan-Work-infra-akrogon/cbe6ffb3-cf96-4e61-ac35-95fbfe7b9209/scratchpad/draft/seat-shell-tests/clean-test-env/ (brief.md, design.md). Check only the corrections: is any wrong, or does any leave the implementer guessing? Disagreements only, under 10 lines, with path:line. If none, write "no disagreement".

Write to /home/ivan/Work/infra/akrogon/issues/chart/seat-shell-tests/slots/final-check-<your slot letter lowercase>.md, then run `hc send t126 "done <X>: <return path>"`.
