# Lean review, merged (A, B, C, D), 2026-12-05

Side question from the operator; not a fork of this chart. Sources: lean-review-{A,B,C,D}.md.

- L1 framework still runs workers: `issues/config.yaml:9` implement: subagents; one-line flip to inline, largest token saving, no chart holds it (B,C).
- L2 path-gate heavy suites at merge, fail-closed: reuse the merged renderer-sweep gate (.claude/skills/dev-render-satellite/scripts/renderer-sweep-gate.ts, 0b723d6b34, 2026-12-04) for test:emdash-conversion (611 s), hooks:selftest (221 s), sb-hero-first-paint, variant-parity; full run on shared/config diffs. About 11 to 6.5 min on at least 47% of merges (B) or 1-2 min scoped (C). Conflicts with lean-tests Destination "Full verify at merge stays" (operator decision) (B,C).
- L3 case-by-case trims barely move time (292 of 3,294 cases cut, run time flat); cut whole files by the keep rule (B). Before deleting, scan git history for regression reproductions: satellite-render review-B F2 had to restore a real regression test; failure titles in verify-runs.jsonl start 2026-11-12, so "no catch" is unknown before that (B,C).
- L4 every Read spawns two hook processes; posttool-read.ts only refreshes a lease pre-read already refreshes (580/581 Reads finish within a minute) (B,C,D). Small per call.
- L5 hooks never run on the pi slot A path (A); keep only hard security, destructive and approval gates rather than rebuilding the walk-control hook state machine (C). Open: which hook checks need a home that pi also runs.
- L6 timeout tests wait real production deadlines: 14.5 s and 62.5 s in the last merge; probe with a short deadline and prove caller wiring separately (D).
- L7 one fresh Chromium per caller (browser-owner/index.mjs:97-103); lean-tests serializes survivors but does not pool browsers (C).
- D: the program already covers the main waste; no new general audit.
- Practitioners: Osmani (Anthropic) 2026-11-16 pick end-to-end, delete root-causeless flaky tests; Arize 2026-09 switch harness parts off one at a time on a new model; Aliabadi arXiv 2610.32578 2026-10-23 3 of 4 replayed failures did not recur; Wu et al. arXiv 2610.40753 effect/path guards 1.0% vs command-text 61.8% false blocks; Malhotra (Anthropic) 2026-09-14 fail-closed test impact analysis; Broadbent (DocSpring) 2026-11-16 snapshot changed 24 times, caught nothing.

Passed on 2026-12-05 to the framework chart door (t4vv) at the operator's word, verbatim: "pass everything to that agent and tell it to consult with consultants about your proposed changes and put it into a fork where it belongs." Sent: this file, lean-review-{A,B,C,D}.md, tests-{B,C,D}.md, and the note that framework's own `implement` key must flip for the lean-tests hold.
