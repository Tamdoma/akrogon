# Implementation report: noop-close

Base: 7806575024bbf5a91ea91bccdd28a4ef7fc29067 (origin/main, unchanged at both refreshes). Committed head: 11ef3972442a0a185ae34344ccf31fd6666987d4. No refresh moved the branch.

## Changed files

- skills/chart-issues/SKILL.md `## Open`, Open-first paragraph: new sentences after "never with a chat answer alone." hold the noop-close rule. They cover eligibility (one note, no counting seed decision) and the proof bar: fetch after `akrogon pull`, then inspect code at the remote default-branch head (G1). The trigger is traced through callers and copies as Drain's trace requires. A commit never counts alone. The proof, with paths, lines and the head SHA, goes under `## Agent findings`. The rest of the rule: no consultant start, restart or exchange, no map, no signposts round or needs sheet. Under No autopilot the door asks close or chart with reply keys `close` and `chart` (G2, no heading, so G3 is not touched). Under autopilot A closes. On close: `Closed <YYYY-MM-DD>` with the usage line and `## Left open`, and a GitHub report stays open and is named there. Any doubt means the full process. The other sentences are unchanged and the new text has no link.
- skills/chart-issues/assets/autopilot.md: the first-reply paragraph (:7) has one added sentence: a session closed at Open states "none, closed at Open" for the signposts round and needs sheet, and keeps its other contents. The `- signposts:` line (:33) now allows `none, closed at Open`. Nothing else changed.
- docs/guide/06-charting-mode.md :71: one added sentence noting the exception, with no em dash (G4).

## Commands and results

| Command | Commit | Result | Log |
|---|---|---|---|
| `akrogon run-check --name targeted -- bun test ./tests/docs-links.test.ts ./tests/docs-em-dash.test.ts ./tests/chart-shapes.test.ts` | 11ef3972 | 0, 25 pass 0 fail | implementation/check-targeted-1797260670489-1719410.log |
| same, with an em dash injected into the new guide sentence (deliberate break, reverted, not committed) | 11ef3972 + break | 1, 24 pass 1 fail | implementation/check-targeted-break-1797260849539-2085691.log |
| `akrogon verify` (setup, format, typecheck, test) | 11ef3972 | `verify leaf 11ef3972…: green`, wall time 2m45s | implementation/check-{setup,format,typecheck,test}-*.log |

## Proof-command correction (criteria 1 to 3)

- Old: `bun test tests/docs-links.test.ts tests/docs-em-dash.test.ts tests/chart-shapes.test.ts` (brief and plan).
- New: `bun test ./tests/docs-links.test.ts ./tests/docs-em-dash.test.ts ./tests/chart-shapes.test.ts`.
- Reason: `akrogon run-check` refuses the bare form because bun silently drops positional paths that lack `./`. The bare form does not match the repo's configured runner rules.
- Guard: the same three files and 25 tests ran. The deliberate break above turned docs-em-dash red.

## Criteria

1. SKILL.md Open-first paragraph: the reviewing seat reads it. Targeted checks are green.
2. autopilot.md :7 and :33: the reviewing seat reads them. Targeted checks are green.
3. Guide :71: the reviewing seat reads it. Targeted checks are green, and the break run shows the em-dash check covers it.

## Known limitations

- No test checks the rule's meaning (plan: a wording match on model-facing prose is forbidden). Whether a real door follows it stays unverified until the door-owned bench rerun of p3 and p8 after merge.
- No paid run, no test changes, no removals.
