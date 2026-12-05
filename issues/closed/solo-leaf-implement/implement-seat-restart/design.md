# Design: implement-seat-restart

## Binding decisions, verbatim

### Wipe (chart solo-leaf-implement, forks/wipe.md, Taken)

A's pick (semi-autopilot), 2026-12-05: restart the seat. The `plan.synthesis` to `implement` move records that A's wipe is due on non-direct leaves; dispatch ends A only when it is idle or done, clears its seat ref, starts a fresh seat with the implement prompt through the existing start branch, clears the mark, and charges no attempt or lost seat. Always on, no config key (removing over adding; the wipe is proven by its own leaf). Not on check.fix, redelivery or direct leaves. Rejected: in-place /clear (four harness paths, two-step delivery race); a per-repo switch (a second path to keep). Dissent: C proposed a switch tied to `implement: inline`. Claude `session: null` rows stay a known limit (Off route), since they already happen on every fresh start.

Correction (A, 2026-12-05, after leaf review B V1): the wipe applies only in repos whose effective `implement` is `inline`, read from the existing key; no new config key. Reason: signpost 4a keeps the other repos on subagents this session, and no proof reaches a fresh A that writes sub-briefs. Also from the leaf reviews (B, C, D): a planned replacement is never charged as lost even when the planning terminal already finished; the mark records the retired address so both crash boundaries recover; the four-kind live check runs serially on the tier's shared engine session and config; a null transcript is not a pass.

Operator correction, 2026-12-05, verbatim: "no, this is for the lifecycle route, not the manual route. Right now we're strictly talking about the lifecycle route. You need to be testing it in real time with hc, and the normal spawn, not randomly with claude -p. Also, the terminal shouldn't be closing, it should just write the /clear message run through hc if that's possible. If not, then it should reopen in the same pane as slot A again, but it needs to work and it needs to be better than what it is now."

This supersedes A's restart pick: the wipe types the harness reset (`/clear` for claude and agy, `/new` for codex and pi) into A's terminal through `hc keys`, as door-reset.ts does, and confirms a new transcript before sending the implement prompt; only when that cannot be confirmed does A reopen in the same pane. Proofs run on lifecycle-spawned seats through hc in real time, not `claude -p`. Pending: a live per-harness proof in an isolated hc session (the tier engine), so no test seat lands in the door's tab.

Charting proof 2026-12-05, lifecycle trial repo tally-fresh (registered, own herdr space, leaf tab ak2416681b4fa05907d92f6d8800ffd8), slot A claude-opus-5-5 medium spawned by `akrogon next`: with dispatch paused after the leaf moved to `implement` and A `done`, `hc keys t56z / c l e a r enter` left the same terminal live (turn 1 to 2, status idle) and the transcript resolver moved from …/25494562-6f81-4373-9217-9d9a42088616.jsonl to …/9aefcf54-c8ec-4018-9058-a1e7fd4892cd.jsonl within 2 s. `akrogon unpause` then delivered the implement prompt into that same terminal; tally-fresh issues/timings.jsonl prompt row 2026-12-05T08:28:01.486Z names the 9aefcf54 session. Limits: claude only; the door typed the keys by hand while dispatch was paused; codex, pi and agy are not shown here.

Charting proof 2026-12-05, pi (slot A devin/swe-2-1-max high, lifecycle trial repo tally-fresh, seat t577 spawned by `akrogon next`): with dispatch paused at implement and A `done`, `hc keys t577 / n e w enter` kept the same terminal live; pi printed "✓ New session started" and its context bar read 0%. Pi wrote no new session file until the first message, so the transcript resolver still named the planning file …/2026-12-05T08-37-10-591Z_4d4da9c0….jsonl. After `akrogon unpause` the implement prompt landed in a new file …/2026-12-05T09-00-02-013Z_01a2456e….jsonl (its only user message is the implement prompt; the planning file holds only the plan prompt), so the reset worked. But akrogon's prompt row 2026-12-05T09:00:39.017Z recorded the old planning file as the session. Consequence for the build: on pi, "new transcript before the prompt" cannot be the confirmation (the file does not exist yet); the build needs another fresh-session proof for pi (the "New session started" line or a 0% context status) and a session lookup that follows the post-reset file, or usage and transcript records point at the planning session.

### Signposts (chart solo-leaf-implement, forks/signposts.md)

## Taken

Operator reply, 2026-12-05, verbatim:

1a | 2 - We need to taste it on a fake case that you can come up with. | 3a | 4a | 5a - Make sure to cut even Akrogon to max four leaves at the same time. There's an option for that. We did it in the framework repo, but we need to do it here as well. | 6a | 7a | There are two reasons for changing this. First of all, I think splitting into smaller sub agents is more expensive. And the second thing is, I'm hitting my limits with Devon subscription when I'm using it in Pi, when I have multiple, multiple, multiple sub agents working at the same time. But also, base all of your analysis not just on testing it out here, but also look at what the experts are saying in the last two or three months. They're moving away from so many sub agents, and we're already having leaves instead.

Account (A): the session puts fewer review Fixes first, with ties going to A alone. The proof is a trial on a synthetic leaf the door designs, run both ways, plus the past records and practitioner sources from roughly 2026-09 to 2026-12. The operator's reasons are cost, and hitting subscription usage limits when pi runs many subagents in parallel. A positive result changes leaf implement and check.fix only, on akrogon first, with workers kept as an opt-in until a later chart deletes them. Wide work is split at charting into leaves, and akrogon now runs at most 4 leaves at once. A's memory is wiped only between plan.synthesis and implement, proven separately, built in akrogon only on existing hc commands, and working on all four harnesses. Given up: speed on wide leaves, and client-repo rollout in this session.

Step on main done 2026-12-05: `max_active: 4` added to issues/config.yaml; `akrogon config` at the registered root prints `repo_max_active: 4`.

### Handoff split and seats (chart solo-leaf-implement, forks/lifecycle-speed.md)

## Handoff split (2026-12-05)

Operator, verbatim: "Yes, just use Opus 5.5 high for slot A for the implementation lifecycle for this epic, ok?" (reply to Q17: O1, five leaves L1 implement-seat-restart, L2 test-step, L3 b-only-review, L4 added-test-gate, L5 test-brake-e2e blocked by L2 and L4). Slot A for this issue's leaves: harness claude, model claude-opus-5-5, effort high, set in the issue's ISSUE.md front matter (`slots: a:`, read by src/config.ts indexSlots/seats); slot B and other repos keep their configured seats.

Operator, 2026-12-05, verbatim: "Tell the watcher to pause everything inside of Akrogon until we merge this. We are changing the infrastructure here with the lifecycle, and this is the most important change. So let's do it. In fact, if you want to, you can do it here with the manual route yourself and then use GPT 6.1 Soul as the sub agent to check your work. If you think the implementation is going to be faster."

- Sent to the akrogon watcher's session (t346, ak-watch t5bq): stop every other akrogon leaf and start none outside issues/open/solo-leaf-implement until its leaves merge; repo stays unpaused.
- Route: lifecycle (A's call, offered by the operator). Direct is refused by chart-issues `## Direct route` on four counts: five outcomes, live-run criteria (L1, L5), grants in readiness.yaml, and this door runs semi-autopilot. It would also run the five leaves one after another in this door's long session, while the lifecycle runs four at once on fresh Opus 5.5 seats.

Exclusions: the planning text (leaf test-step), check.review routing (leaf b-only-review), the added-test-file gate (leaf added-test-gate) and the brake test (leaf test-brake-e2e) are not this leaf's. The `implement: inline` config step is already on main.

### Standing design

/home/ivan/.akrogon/releases/080fa0ff7e2979015a8e9c8fc05d33c120f0a839/skills/chart-issues/assets/standing-design.md. For this leaf: criteria 1 to 7 are proven on the real hc core fixture (`tests/hc-fixture.ts`, stand-in seats), the smallest real boundary for dispatch, in the `test` check; no mocked hc. Each criterion's new behavior shows one deliberate break turning its test red. Criterion 8 is a live run because only real harness processes show that each kind's reset starts a new conversation; it uses the existing paid kinds tier machinery (`tests/e2e/tier.ts`: `startTier`, `engine`, `answerTrust`, `stopTier`) and adds a case in `tests/e2e/`, never new tier machinery, run by its own test name (`bun test -t`), so the existing kinds case's stale agy transcript expectation does not decide it.

## Leaf architecture

Owned: `src/phase.ts` (`transition`, the `plan.synthesis` to `implement` branch), `src/state.ts` (one state field recording the reset as due and its progress), `src/next.ts` (`dispatchSlot`: before delivering the implement prompt to a live A, a due reset runs), `src/seat.ts` or `src/hc.ts` only where the reset keys and the same-pane start need a call, `src/transcript.ts` only where the session lookup must follow the post-reset session, tests on `tests/hc-fixture.ts`, one case using `tests/e2e/tier.ts`, and `src/AREA.md` / `tests/AREA.md` lines.

Reset per harness, as door-reset.ts does it for the chart door (`~/.claude/skills/chart-issues/scripts/door-reset.ts`): `hc keys <addr> / c l e a r enter` for claude and agy, `hc keys <addr> / n e w enter` for codex and pi. Charting proofs (forks/wipe.md): claude, the transcript resolver moved to a new file within 2 s; pi, the screen printed "New session started" and the context bar read 0%, but no new session file existed until the first message. codex and agy are unproven in place.

State the change alters and who relies on it:
- The reset mark: set by the `plan.synthesis` to `implement` move in an `inline` repo on a non-direct leaf, holding A's terminal address and the planning session it retires. Dispatch acts on it only while `state.seat.A` still names that address; a mark whose address no longer matches is cleared with no action. Both crash boundaries (after keys sent, after the fallback start) resolve to one A terminal and one delivery (criterion 6).
- `state.seat.A` and its recorded session: read by `leafSeats` (`src/reconcile.ts`), `dispatchSlot` and the prompt timing row. The lost and silent-end branches of `dispatchSlot` consult the mark before charging, so a reset or fallback is never counted as lost.
- `state.prompted.A`: the silent-stop count compares turns within one session; the reset starts a new count.
- `state.lost.A`, `state.attempts.A`: unchanged by the reset and the fallback.
- `direct: true` leaves: `src/direct.ts` creates them in `implement`; the mark is never set for them.
- Open for the plan: the confirmation each harness gives, read through `hc` (screen line, transcript path change, context reset) and its bound; a harness with no reliable confirmation takes the fallback every time, which criterion 8 records.
- Open for the plan: how the session lookup names pi's post-reset session before its file exists (for example, recording it after the first message lands), so criterion 7 holds.
- Open for the plan: whether the same-pane start reuses `startSeat`'s place path, and that `hc rm` finishes before the seat name is reused.

Accepted limit: `stateSchema` is a strict object (`src/state.ts`), so rolling back to a release older than this leaf while a leaf carries the mark makes that state unreadable until the mark is removed.

Exclusions: no change to hc itself or to the chart door's door-reset.ts. No config key. No change to check.fix.

Known red on main, found at charting 2026-12-05 (direct/check-charting-kinds-2-1796458231680-1127523.log): the existing kinds tier case fails its agy transcript expectation. Criterion 8's case runs and passes on its own, by test name.
