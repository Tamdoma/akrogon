# Design: exchange-fixes

## Binding decisions, verbatim

## Taken

Operator, 2026-12-13, verbatim: "Let's go with recommendations. Start the entire process and notify that other test charting agent that is running the tests. Communicate with each other."

Taken: Q1 yes, Q2 yes, Q3 yes, with the door's positions in slots/merged/opt-1.md: consultant restarts stay as today (chart entry, leaf review); keep the other six merged changes; the fixes in its agreed list plus the done-marker report; no handoff script (chart-cost/forks/handoff-script.md lock); no price or rate in a skill script (chart-cost/forks/proof-of-saving.md Taken Q2 = 2a), so prices live in the bench runner. Seats: the door's report said it would hand off the fixes "for the same seats as before (Claude builds, Astra reviews)", the autopilot-lean slots block; taken with this answer.

## Taken
Operator, 2026-12-12, verbatim: "1a | Yeah, so when it comes to rules for building, it needs to be very flexible in the context that I can always stop you, tell you something, and tell you to go back somewhere, etc. The script has to be flexible to account for all of that, and you can always restart it."

Taken: 1a, with the operator's flexibility requirement (round reprinted in plain words on "elid").

Binding decisions:
- Home: skills/chart-issues/scripts/exchange.ts, run by the door's pinned skill-folder path, importing src helpers (src/hc.ts, src/seat.ts startConsultant, src/transcript.ts); no akrogon verb.
- Flexibility (operator's words): the operator can stop the door at any moment, say something and send it back to any earlier step. So:
  - any operator message during send or collect returns control to A at once, with a receipt naming what was sent, collected, nudged or dropped so far; nothing pending is lost;
  - every form can be rerun at any point and resumes from the state on disk (briefs, return files, seats.yaml, batch state, relabel key) without repeating a send or nudge whose delivery is recorded, and stops, never guesses, when a delivery is unknown;
  - A can restart an exchange or one seat's part of it (a new brief, a resend, a fresh batch), or finish any step by hand; the script's state never blocks a hand step, and a later run reads what the hand step left;
  - the helper holds no state only in memory: killing it at any moment leaves files a rerun or A can continue from.
- Wait design (the leaf's, decided by the charting probe): branch on the wait JSON's `reason` and `from`; the hc no-loop rule's exception is stated in chart-issues text with its reason, or one `hc wait --children all` without report messages is used. Relabel resumable from an existing key; briefs complete before any send; machine receipt apart from launcher output; a `run` form (send then collect) for exchanges with no note of A's.

Reason: one caller, chart-owned files, identical delivery, and a script by path keeps each bench arm on its own tree. Foreclosed: an akrogon verb, a split home.

Door positions taken with the answer (slots/merged/opt-1.md): consultant restarts stay as today (chart entry, leaf review); keep the six other merged changes; no handoff script (chart-cost/forks/handoff-script.md Taken, "No handoff script", 2026-10-06); no price or rate in a skill script (chart-cost/forks/proof-of-saving.md Taken, operator 2026-10-06, Q2 = 2a: "Tokens by class and minutes only. No model name, price or rate in the script or skill."); both pruned in 622d3302 and readable with `git show 622d3302^:<path>`.

Standing design: /home/ivan/.akrogon/current/skills/chart-issues/assets/standing-design.md applies to this leaf.

Proof order: fixture hc core tests (the door-exchange test form) for the mechanics; the reviewing seat's reading for the interface text; one narrow live run for criterion 5, the one property only a running harness shows (whether collect is moved to the background).

Isolation for the live run: a throwaway driver under the leaf folder, run through `akrogon run-check` with its budget in the argv, in a tier session from tests/e2e/tier.ts (`startTier`, `stopTier`, `reservedSessions`), never the operator's registered repos or hc sessions. The tier's repo and space name differ from `akre2e` and from every other tier (exchange-runner's report, attempt 2, records the collision that shared name caused and its repair), and every process the driver starts, core, door and both consultants, gets the tier's environment (`AKROGON_HOME`, `XDG_RUNTIME_DIR`), proven by a free probe before the paid run as exchange-runner did. The door has no GitHub reach (no working `gh`, no remote it can push to), per learnings/history/2026-12-13-live-tier-external-effects.md, where a live tier door filed a real issue. The driver does not copy tests/e2e/clean-start.e2e.ts's sandbox or bun shim: its tmpfs HOME hides the pi install, and a shim that sets `XDG_RUNTIME_DIR` to the tier's runtime broke collect's `hc wait --children` on bench p1 (forks/bench.md). The door runs the machine's `claude` template with `claude-opus-5-5` effort `high` and loads chart-issues from this leaf's worktree by absolute path; one consultant is `claude` `claude-haiku-5-5` effort `high`, the other `pi` `openai/gpt-6.3-astra` effort `high`, two harness kinds following the marker step; the door calls the worktree's `src/akrogon.ts`, never a bare `akrogon`.

## Leaf architecture

Owned: skills/chart-issues/scripts/exchange.ts and its tests and fixtures; in src/, the door-created consultant launch (src/seat.ts slot start, the parent spec in src/hc.ts) and their tests; the exchange paragraphs of skills/chart-issues/assets/questions.md (Exchange runner, Asking, Waiting, Collecting, Relabelling); the report-step mention in SKILL.md `## Open`; the silent-stop sentence in assets/autopilot.md; the report-line comment in tests/e2e/door-reads.e2e.ts; the slots/ file list in assets/shapes.md (marker files); the door-exchange line of tests/AREA.md where its description changes; the throwaway live driver under the leaf folder.

Reused, preconditions checked: writeYaml in src/shell.ts; the batch state file under slots/ (exchange-runner); relabel.ts unchanged.

Exclusions: when consultants restart (unchanged: chart entry and leaf review); lifecycle seat launches (src/seat.ts `outlive: true` path, already `--no-notify`); supplied consultants (not children of the door); other skill text (door-text).
