# Merged: lean optimization (opt-1, opt-2)

Returns: opt-1-{B,C,D}.md, opt-1-reset-{B,C,D}.md, opt-2-prices-{B,C,D}.md, opt-2-policy-{B,C,D}.md. Labels here are seat letters (unblinded: the operator asked the door to talk to the consultants directly).

## Agreed by all three
- Keep exchange-runner, rule-split, check-scripts, autopilot-record, consultant-launch, usage-subagents.
- The post-signposts reset (clean-start) caused most of p1's door overrun: $0.81 to $1.21 per chart against $0.14 to $0.25 of reads it removed. Prices: door Opus 5.5 cache write 1h $8/M, read $0.20/M (40:1); consultant Fable 5.2 $16/M write, $0.20/M read (80:1); GPT Astra $8/M input, $0.40/M read (20:1), whole request doubles above 272k; Gemini Neon $3/$0.15 (20:1), 512k cap.
- Keep the consultant restart before leaf review (blind fresh read; cost +$0.34 on Claude, level on the other routes).
- Within a chart, consultants already keep one session.
- Fixes: exchange restart self-interruption (B F3, C A1, D 5); exchange.ts interface stated so A does not read the script (B F5, C A2, D 6); handoff akrogon root from the skill folder (B F4, C A4); seats.yaml via writeYaml (B F6, D 7); round.md not read under Full autopilot (B F7, D 4).
- Benchmark: cost-weighted API-equivalent USD per seat as primary, raw beside it; whole transcripts incl. subagents and span gaps; alternate arm order (B M5: base-first gave lean $0.17 of shared prefix cache).
- usage-subagents: extend with a cost column, whole-transcript counting, and the agy harness (chart-usage.ts:122 refuses it).

## Disagreements and door's position
- Door reset: B and C revert to the baseline (reset only on chart switch); D gates it (idle > 55 min or context >= 200k). Door: revert. A planned reset costs $0.62 to $0.91, the same as the harness's own compaction at ~367k (B R3), and the fresh session re-researched what it had read (door reading cause 1, C A3); a gate adds an idle and context reader for cents.
- Consultant restart at chart entry: B keep (level on Claude, saves $0.5 to $0.7 on GPT); D keep Claude warm when idle <= 55 min and context < 200k, restart GPT and Gemini; C prefer the original chart session. Door: keep today's rule; the per-harness gate saves cents per chart.
- Report signal: B and D replace the consultant's hc send report with a done-marker file (removes the message that makes Claude background collect, $0.24 to $0.29 per chart, needs a live check per harness); C keeps the message and makes the door await the backgrounded collect. Door: marker, with any hc message from a consultant treated as a question or blocker.
- D's handoff-check.ts and handoff-finish.ts: wrong for now, operator lock chart-cost/forks/handoff-script.md ("No handoff script") stands.
- D's lifecycle-rules.md deferral: wrong, paid charting probes in Take read it (rule-split review, kept).
- C A3 (decision records carry substance for a fresh A) and A5 (grouped writes): moot with the reset reverted, or under $0.06.

## Operator decisions
- Q1 remove the post-signposts reset in every mode (reopens forks/no-autopilot-reach.md decision 1).
- Q2 consultant subagents forced to the seat's model (CLAUDE_CODE_SUBAGENT_MODEL_FORCE in the claude harness line) cost $12.47 in this chart; a cheaper subagent model is a quality question, measured first.
- Q3 switch the benchmark's deciding measure to cost (bench Taken fixed raw input).
