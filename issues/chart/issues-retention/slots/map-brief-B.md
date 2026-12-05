# Brief: opening map, slot B

You are slot B, consultant to the chart door (slot A, terminal t57w) for chart `issues-retention`. Work independently; do not read other slots' files in /home/ivan/Work/infra/akrogon/issues/chart/issues-retention/slots/ except the ones named here.

Inputs:
- Intake: /home/ivan/Work/infra/akrogon/issues/chart/issues-retention/INTAKE.md (operator words and findings, including corrections)
- Signposts, operator-answered and locked: /home/ivan/Work/infra/akrogon/issues/chart/issues-retention/forks/signposts.md (read `## Taken` closely: the operator's notes on 2a, 4a and 7a are binding)
- Live surfaces: /home/ivan/Work/infra/akrogon (src/, skills/, issues/, docs/reference/), /home/ivan/Work/infra/tamdoma/framework (release-build, run-factory-update, issues/), ~/.akrogon. Read only; change nothing; run no deletes, rewrites or pushes.

Task: write a proportional territory map of the work the signposts commit to. Cover:
1. The material forks still open, each as a question with 2-3 options, what each option breaks or invites later (not only now), and your pick with reason. Must include: how 2a is done (the operator asked: ".gitignore or something else?"); what decides keep vs drop for a closed record without an arbitrary fixed date (operator's 4a note), with about two months of agent-readable look-back (7a); how growth is stopped for good; where bulky evidence goes at close and what `flaky`, `mine-issues`, `evidence.ts`, `status` lose; the one-time rewrite's scope (which refs) and order relative to the other changes; what in ~/.akrogon is safe to delete and how "safe" is decided.
2. Practitioner questions: what someone who has run Git history rewrites, release branches or retention at scale would ask. Name sources (tier: practitioner, primary docs/code, or model knowledge with the searches that found nothing better).
3. Pitfalls over the work's lifetime and the step that removes each.
4. Proposed split into leaves by destination repo (akrogon, framework) and real dependencies only, plus steps that must happen on main or by the operator.
Cite file:line for every repo claim. Keep it compact: at most two screens.

Reading rule: read process text by named section for the step you answer. Locate the section before reading it, batch independent reads in one call with output bounded to those sections, and read content you already hold at most once per session. A section you have not read, content changed since you read it, and content lost to compaction stay readable, and the full source is allowed when the source is the subject of the work. Name sections, never line ranges.

Return: write your map to /home/ivan/Work/infra/akrogon/issues/chart/issues-retention/slots/map-B.md, then run `hc send t57w "done B: /home/ivan/Work/infra/akrogon/issues/chart/issues-retention/slots/map-B.md"`.
