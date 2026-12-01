# Brief: final shape check and leaf review

Reading rule: read process text by named section, locating it first, batching bounded reads, and reading content you hold at most once per session. Unread, changed or compacted content stays readable; the full source is allowed when it is the subject of the work. Name sections, never line ranges.

A answered the forks (semi-autopilot): /home/ivan/Work/infra/akrogon/issues/chart/seat-shell-tests/forks/fix-shape.md `## Taken`. The leaf draft is in /tmp/claude-1000/-home-ivan-Work-infra-akrogon/cbe6ffb3-cf96-4e61-ac35-95fbfe7b9209/scratchpad/draft/seat-shell-tests/ (ISSUE.md, clean-test-env/brief.md, design.md).

Two tasks, disagreements only, with path:line evidence, under 20 lines in total:
1. Final shape: is the name-based predicate (2b, 3c) wrong anywhere? For example, a real PATH entry named tool-entry that must stay, or a consumer it breaks.
2. Review as the implementer: a criterion that refuses good output or cannot be proven red on base, a missing consumer, or anything that makes you guess.

If none, write "no disagreement". Write to /home/ivan/Work/infra/akrogon/issues/chart/seat-shell-tests/slots/leaf-review-<your slot letter lowercase>.md, then run `hc send t126 "done <X>: <return path>"`.
