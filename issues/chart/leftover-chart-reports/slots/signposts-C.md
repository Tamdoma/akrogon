# Signposts review (slot C)

## Missed signposts

1. **GitHub disposal and close authority (close vs delete; automatic vs operator-confirmed):**
   The operator said redundant GitHub issues "have to be deleted" (`INTAKE.md` `## Source: operator 2026-12-01`), whereas `src/pull.ts` (`closeSource`/`closeCommand`) only runs `gh issue close --comment`, and the uncommitted interim edit in `skills/chart-issues/SKILL.md` (`## Open`) and `skills/chart-issues/assets/autopilot.md` switched from "offer close" (recorded-only under autopilot) to auto-running `akrogon close` at every open without asking.
   - Ask: (a) close with provenance comment vs `gh issue delete`, and (b) auto-dispose at open vs require operator confirmation (and whether autopilot differs).
   - Steers `SKILL.md` (`## Open`), `assets/autopilot.md`, `src/pull.ts`, and whether `akrogon close` needs a delete mode.

2. **Enforcement surface (skill prose only vs mechanical check in `src/`):**
   No code in `src/` reads chart intakes today (`INTAKE.md` `## Agent findings`), and the failure included both silent skipping and an LLM door answering "Yes" when 19 intake issues had no owner.
   - Ask: keep the rules in skill text only, or add a mechanical check in `akrogon` (`src/` — e.g. open/handoff accounting of unowned intake)?
   - Steers Draft Q1's "fewer moving parts" tradeoff, whether `src/` and tests are in scope, and Direct-route eligibility.

3. **Policy for intentionally non-delivered open intake (ruled out, cut on need, waiting on Needs):**
   Several of the 19 skipped issues are not half-delivered or forgotten drafts: `#855`/`#893` were ruled out, `#682`/`#848`/`#858` were cut on a missing need, and `#650`/`#896` wait on Needs rows (`INTAKE.md` `## Agent findings`).
   - Removing the chart-intake skip without a disposal policy makes those issues re-import on every door open forever.
   - Ask: should ruled-out/parked/waiting intake be closed on GitHub (with reason), kept open under an explicit owner/marker, or re-imported until closed? Steers skip, close, and `Handed off` rules together.

## Draft signpost objections

- **Drop Draft Q2 (single fork, not a signpost):** "Remove the cause or add a sweep" (`2a` vs `2b`) is one mechanism fork (`fix-shape`), already steered toward `2a` by Draft Q1 `1a` ("less skill text and fewer moving parts"). Demote it to a fork and use the signpost slot for the missed signposts above.
- **Draft Q4 recommendation (`4a rec`) overlooks explicit operator words:** The operator already asked to "delete the redundant issues then" (`INTAKE.md` `## Source: operator 2026-12-01`). Deferring all 19 to a later framework open ignores the confirmed-redundant subset; add a middle option (dispose confirmed-redundant issues once the fix lands, leave genuinely unowned/open ones for the next framework open) instead of recommending `4a` as-is.
- **Draft Q5 & Needs sheet omit route/reviewer and dirty-tree constraints:**
  - The operator asked for the manual route with **slot D as implementation reviewer** (`INTAKE.md` `## Source: operator 2026-12-01`), whereas `skills/chart-issues/SKILL.md` (`## Direct route`) binds Direct review to **slot B** and forbids Direct when more than one outcome exists. Clarify slot D's reviewer role up front rather than listing it only as a consultant seat.
  - Uncommitted interim edits already sit in `skills/chart-issues/SKILL.md` (`## Open`) and `skills/chart-issues/assets/autopilot.md`; clarify under Q5 that they stay local/reconciled by this fix rather than left half-landed.
