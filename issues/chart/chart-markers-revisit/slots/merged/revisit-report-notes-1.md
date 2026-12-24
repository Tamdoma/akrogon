# Merged: revisit-report-notes-1

Batch revisit-report-notes-1, returns a6, g7, h4 (relabelled 2026-12-19). The body names no seat letter, model or harness of its writer.

## Q1 Scope
- O2 [a6 h4]: the lock's "every ... ended charts too"; #220's items spread over ended charts; history judged at source and named in one line; door- or leaf-owned steps named with owner. Cost: source checks on every run, long reports.
- O3 [g7]: session = charts sharing one signposts original; needs rows already cross charts at session level; O2's load is unjudged legacy (operator-owned Pending bullets repo A 75, repo B 21, akrogon 18, repo C 8; 98 signposts with a pending first row). Only 323 of 536 charts have a signposts file [a6].
- O1 rejected by all: drops a sibling chart's owed step [a6 g7 h4].
- Refinements: group by chart, the picked chart keeps the verdict and the one next operation [a6]; unanswered forks beyond the current one print for reading and are answered fork by fork through `continue` (round.md one fork per round) [g7]; no chart selected keeps today's selection prompt [a6]; inventory regardless of the landed-code skip or end date [a6].
- g7: the scope of "every" is the operator's to read, not A's.

## Q2 Needs source
- O1 [a6 g7 h4]. Refinements: verify the original belongs to the same session (copies can point through other copies or at a reused slug) [a6]; an original in another repo: read only that need there [a6]; a pruned or missing original is "unverified, gap named", never "no needs" [a6 g7]; the reading agent resolves the original, no script parses the copy line [g7]; moot rows judged settled at source [g7].

## Q3 Action block
- O1, in round.md [a6 g7 h4]. Refinements: reply words always prefixed with the item number, never a bare `yes` or `continue` [g7]; no drawing for an action step, said explicitly [g7]; context from the step's own line and the record it names, untraceable origin said so [g7]; secret placement confirmed, never a value [a6 h4]; a read-only item shows the destination and exact words for the conversation that may write [a6]; "not researched, gap named" [a6 g7 h4].

## Q4 Reply route
- O1 [a6 g7 h4], narrower authority [a6].
- `done` on words alone breaks shapes.md:94: record "operator words, not checked" unless revisit observed the result [a6 g7].
- The holder rule blocks #220's own case: an ended chart whose newest A seat is a dead terminal gets no write today [g7]. g7: the operator's call.
- Writes to the signposts original and copies follow the holder rule per file; a file that cannot be written is reported not recorded, no partial or stale write [a6 g7].
- A settled Pending bullet leaves `- none` behind, which also releases the chart for prune [g7]; Done lines start with `- ` [g7].
- Bare `yes` never doubles as close and approval; grants and fork answers go through `continue`; nothing is deployed or run on a report [a6].
- A deferral stays open; no new step from free text; no sensitive material into chart records [a6].

## A's current leaning
Q1 O2 (A's reading of the lock, the session reading named); Q2 O1; Q3 O1; Q4 O1 plus: on an ended chart (last marker Handed off or Closed) a holder lookup that fails or answers `-` does not block recording replies; a live other holder still blocks. The holder rule was A's pick on 2026-12-17 (issues/closed/revisit-issues/revisit-skill/design.md:36-50), so A re-decides it.

## Not carried
- Q1 O3 [g7]: ground, operator's words ("every", "always give to me"); a session boundary the operator never sees; 213 charts have no signposts file.
- "Scope is the operator's call" [g7]: ground, autopilot.md: two readings of a seed decision are A's to take by the plain words, labelled A's with the other reading named.
- "Holder exception is the operator's call" [g7]: ground, the rule was A's own pick (design.md:36), which A re-decides under the current mode.

## Open questions and differences
- Q1 scope: O2 vs O3.

## Rebuttals: revisit-report-rebuttal-1 (2026-12-19), returns c1, t0

- c1 on Q1: #220 does not establish that its items spanned charts; 75 Pending bullets in repo A are not 75 operator obligations (two carry explicit operator prefixes, one done). Outcome: carried as wording. O2 is A's reading that avoids missing work, not a fact about the incident; owner and status are judged before anything is counted or printed.
- t0 on Q1: withdraws O3 and "operator's call". O2 re-judges the same legacy every run and cannot shrink it. Outcome: carried. The report ends its settled list with one numbered item offering to record those items as settled, each with the ground the check found.
- c1 on Q4 holder exception: a lookup returning nothing covers a live terminal with no identifiable transcript too (src/transcript.ts:423-436), so an outage would authorise a write. t0: keep the exception but bound it, since a handed-off chart is written again by its door (akrogon autopilot-lean holds three `Handed off` lines). Outcome: both carried. The exception needs positive evidence the holder is gone (its hc terminal is absent or finished per `hc get`), and then allows only appends (dated lines) and removal of the one settled bullet, right after the existing re-read; no section rewrite, no signposts re-copy, no outdated-line corrections there.
- c1 on Q4 done: the step's recorded done check decides; operator words count as proof only when that check is the operator's own statement or decision; a step needing an outside result stays open with the operator's words recorded under it. Outcome: carried.
- c1 on Q4 Pending: retire only the matched bullet; `- none` only when the field becomes empty; no promise of pruning. Outcome: carried.
- c1 on Q4 cross-chart: plain `continue` resumes the selected chart; another chart's grant or fork names its destination chart and exact words instead. Outcome: carried.
- No disagreement on Q2, Q3 from either.
