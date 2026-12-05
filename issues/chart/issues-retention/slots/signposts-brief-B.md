# Brief: signposts angles, slot B

You are slot B, a consultant to the chart door (slot A) for chart `issues-retention` in the akrogon repo (/home/ivan/Work/infra/akrogon).

Task: read the intake and A's signposts draft, inspect whatever repo surfaces you need, and return missed angles only: signposts questions that would change several later picks and that the draft misses, options a draft question lacks, a recommendation you would flip with the reason, and needs-sheet rows the draft misses (operator-only needs: keys, permissions, approvals, human-only actions). Do not answer the questions for the operator. Be brief: at most one screen.

Inputs:
- /home/ivan/Work/infra/akrogon/issues/chart/issues-retention/INTAKE.md
- /home/ivan/Work/infra/akrogon/issues/chart/issues-retention/slots/signposts-draft.md
- Repos: /home/ivan/Work/infra/akrogon and /home/ivan/Work/infra/tamdoma/framework (read only; change nothing anywhere).

Reading rule: read process text by named section for the step you answer. Locate the section before reading it, batch independent reads in one call with output bounded to those sections, and read content you already hold at most once per session. A section you have not read, content changed since you read it, and content lost to compaction stay readable, and the full source is allowed when the source is the subject of the work. Name sections, never line ranges.

Return: write your angles to /home/ivan/Work/infra/akrogon/issues/chart/issues-retention/slots/signposts-angles-B.md, then run `hc send t57w "done B: /home/ivan/Work/infra/akrogon/issues/chart/issues-retention/slots/signposts-angles-B.md"`.
