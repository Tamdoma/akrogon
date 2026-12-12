Verbatim copy; the original is issues/chart/codex-transcript/forks/signposts.md.

# Signposts: codex-transcript

Original for the door session opened 2026-12-12T16:13:51Z (charts codex-transcript, pair-repair-cleanup, deferred-triggers). Full autopilot: A answers.

## Question

This round sets the direction for the 3 charts in this session: the order, how much to delete when a trial is over, whether a fix may lean on another tool's undocumented files, where future-dated work is kept, what proof each chart owes, and whether other repos get touched. The charts are codex-transcript (#205), pair-repair-cleanup (cancel #198 and remove what only served it) and deferred-triggers (#206). What stays in force: your values (simplest wins, removing beats adding), the cause-first rule now in the skill (fix the shared cause, file a different mechanism), and your earlier word that GitHub issues hold only actual issues. The needs sheet has 1 row, and it is used only if the codex chart picks the hook route.

### 1 · Which chart goes first?

Every codex seat records no transcript today, so usage numbers, mining and the paid kinds test all lose codex. The cleanup is a pure deletion. The deferred-triggers chart is a design question with no live loss. The cleanup also clears the #198 reading from two charts' Pending steps (pair-repair and final-contract-check), and deferred-triggers would otherwise sweep that cancelled step back up.

Research: better-than-training · `issues/chart/final-contract-check/CHART.md` Pending steps ("2026-12-21, door: the #198 reading"), `issues/chart/pair-repair/CHART.md` Pending steps, read 2026-12-12 · the cancelled reading is itself a deferred trigger · put cleanup before deferred-triggers.

- **1a (recommended)** codex-transcript, then pair-repair-cleanup, then deferred-triggers. Live loss stops first, and deferred-triggers then sees a clean list with the cancelled reading gone.
- **1b** codex-transcript, then deferred-triggers, then pair-repair-cleanup. Deferred-triggers starts sooner. Cost: its sweep has to handle a step the next chart deletes.

```
affects 2 decisions in 3 charts
1a  #205 ──► cleanup ──► #206
              └ #198 steps gone before #206 sweeps
1b  #205 ──► #206 ──► cleanup
              └ sweep sees cancelled #198 step
```

Pitfalls avoided:
- 1a: a cancelled step charted as live deferred work.
- 1b: the deferral rule waiting behind a deletion.

Steers: session chart order (codex-transcript, pair-repair-cleanup, deferred-triggers); deferred-triggers: which existing entries the sweep covers.

### 2 · When a trial is decided for good, how much goes?

Pair repair stays. What was built only to measure it: the `--pairs <n>` flag B must pass when leaving repair, the `pairs` log field, two scoreboard lines (B pair repairs, A trips per merged leaf), the #198 seed and the 2026-12-21 Pending steps. Old log rows with `pairs` still load either way, because the log schema ignores unknown fields.

Research: better-than-training · `src/phase.ts` `transition` (`pairMove` refusal), `src/log.ts` `logSchema`, `src/scoreboard.ts` `roundsLines`, `skills/check-issue/repair.md`, read 2026-12-12 · the rule and the count share sentences in repair.md, so only the count wording goes · made "keep the rule, cut the count" the line.

- **2a (recommended)** Delete everything that existed only to measure: flag, log field, both scoreboard lines, the seed, the dated steps. Old rows stay readable. The rule itself stays.
- **2b** Delete the flag and pair line, keep "A trips per merged leaf" as a general number. Cost: a line nobody asked to read stays.
- **2c** Delete nothing in code, only close #198. Cost: B keeps typing a count nobody reads.

```
affects 3 decisions in 2 charts
            flag  log field  pair line  A trips  #198 steps
2a  after   gone  gone       gone       gone     gone
2b  after   gone  gone       gone       kept     gone
2c  after   kept  kept       kept       kept     gone
```

How to choose: 2a unless you want "A trips" for something other than the cancelled reading.

Pitfalls avoided:
- 2a: dead measuring code kept alive by habit.
- 2b: losing a number someone still reads.
- 2c: touching code at all.

Steers: pair-repair-cleanup: removal list; pair-repair-cleanup: A trips line; deferred-triggers: whether dated readings count as deferred work.

### 3 · May a fix lean on another tool's undocumented files?

codex hides its process files from same-user reads. Two routes find its transcript. Its lock files (`~/.codex/thread-writer-locks/<id>.lock`, listed in `/proc/locks` with the codex pid) plus its `state_5.sqlite` map the pid to the rollout, which works from any reader but is undocumented. Its documented hooks hand the seat its own `transcript_path`, but only the seat itself sees it, and a hook needs your trust approval in codex.

Research: practitioner · OpenAI Codex hooks reference https://developers.openai.com/codex/hooks (read 2026-12-12): SessionStart input carries `transcript_path` · better-than-training · live check on both running codex pids 2026-12-12: `/proc/locks` lock maps to the thread id, `state_5.sqlite` `threads.rollout_path` maps that to the rollout · both routes are real; the trade is stability against reach.

- **3a (recommended)** Allowed, with a test that fails loudly when the internal changes, and null (never a wrong file) when it is absent. One reader finds any codex seat with no setup.
- **3b** Documented surfaces only. Seats publish their own path through a hook. Cost: needs your trust step (row N1) and a seat that has not run a command yet names nothing.

```
affects 2 decisions in 1 chart
3a  door/dispatch ─► /proc/locks ─► lock id ─► sqlite ─► rollout
                     internal changes ─► test red, seat reads null
3b  codex seat ─► hook ─► label on its terminal ─► reader
                  hook not trusted ─► null
```

How to choose: 3a unless you would rather wait on codex's documented route and approve a hook.

Pitfalls avoided:
- 3a: an outside setup step per machine.
- 3b: silent breakage on a codex update.

Steers: codex-transcript: route; codex-transcript: proof form.

### 4 · Where does work promised for later live?

Charts write "after X lands" or "after 15 leaves" under Off route, and nothing reads it again. You said GitHub issues hold only actual issues (main-step-carrier), so a reminder issue per item is out. About 16 real trigger lines sit in akrogon's 202 charts. No code reads Off route today.

Research: better-than-training · repo scan of `issues/chart/*/CHART.md` 2026-12-12 (507 Off route bullets, about 16 real triggers), `src/status.ts` `chartRow`, `src/prune.ts` `chartCuts` (ended charts deleted after 60 days) · a fix that only reads CHART.md loses old triggers to prune.

- **4a (recommended)** Remove the practice before adding a tracker: a deferral becomes a real leaf (waiting with `blocked-by`), a Pending step with an owner, or it is dropped, and Off route keeps exclusions only. A tracker is added only if this cannot carry a case.
- **4b** Keep deferrals in Off route and add a status line that lists them with their trigger.

```
affects 2 decisions in 1 chart
4a  deferral ─► leaf + blocked-by │ pending step │ dropped
    Off route = exclusions only
4b  deferral ─► Off route line ─► status lists it
```

How to choose: 4b if you want to keep loose "maybe later" notes visible.

Pitfalls avoided:
- 4a: a new record type that also rots.
- 4b: rewriting how charts record deferrals.

Steers: deferred-triggers: mechanism; deferred-triggers: existing entries.

### 5 · What proof does each chart owe?

Paid model runs fall under your standing approval (3b of 2026-11-23). codex can be tested free with a real codex process or a stand-in process that hides itself the same way. The cleanup needs only tests and the old-row read. Deferred-triggers can replay the #201 case.

Research: better-than-training · `issues/chart/phase-log-eacces/direct/` (dumpable stand-in probes), `tests/e2e/kinds.e2e.ts`, read 2026-12-12 · a free stand-in covers the lookup, only the paid run covers a real seat.

- **5a (recommended)** Free proofs at charting. Each leaf's tests run free. The codex leaf also owes one paid kinds and seat-reset run with a real codex seat as a done-criterion.
- **5b** Free proofs only, the paid run as a later reading.

```
affects 3 decisions in 3 charts
5a  chart ─ free probes ─► leaf ─ tests + paid codex e2e ─► land
5b  chart ─ free probes ─► leaf ─ tests ─► land ─► paid later
```

Pitfalls avoided:
- 5a: a fix that passes on a stand-in and fails on real codex.
- 5b: paying for a run before the code is right.

Steers: codex-transcript: done-criteria; pair-repair-cleanup: proof; deferred-triggers: proof.

### 6 · May this session change files in other repos?

Akrogon's release carries every fix to all 13 repos. Other repos hold old `pairs` rows and 552 charts with their own Off route lines.

Research: better-than-training · `akrogon config` repos (13), read 2026-12-12 · nothing in these charts needs a write elsewhere.

- **6a (recommended)** No. Everything lands through akrogon's release. Other repos' charts and rows stay as they are.
- **6b** Yes, to sweep other repos' Off route trigger lines.

```
affects 2 decisions in 2 charts
6a  akrogon release ──► 13 repos, no edits there
6b  akrogon release ──► 13 repos + sweep edits on their main
```

Pitfalls avoided:
- 6a: writes on client repos' main.
- 6b: other repos' old promises staying unread.

Steers: deferred-triggers: reach; pair-repair-cleanup: other repos' rows.

Reply `1a 2a 3a 4a 5a 6a`, or a numbered free-text answer.

Challenge check
- 1: one return ordered deferred-triggers second, since more decisions can disappear while it waits. No live loss was found there, so order follows live harm.
- 3: one return holds that wrong attribution is worse than null and that identity must never be guessed from the newest file. 3a keeps that: the lock names the exact thread, and anything unclear reads null. The internals may change on any codex update, which is why the test must fail loudly.
- 3: one return notes the "since 0.177.1" claim may be wrong (openai/codex#8945 says hardening is on in all release builds), so the chart must check what actually changed on this host.
- 4: a practitioner could say a tracker is simpler than retraining charts. 4a tries removal first and adds a tracker only when a case needs one.

## Findings

Research exchange returns, 2026-12-12: slots/signposts-research-p4.md, slots/signposts-research-v1.md (key slots/keys/signposts-research.b64). Correction received by hc at 2026-12-12T16:18:24Z to the return holding D5: other repos hold 552 charts, not 647.

## Taken

A's picks under Full autopilot, 2026-12-12: 1a 2a 3a 4a 5a 6a.

- 1a, live harm first (earlier signpost 1a), and the cleanup clears the cancelled #198 steps before the deferral sweep. Avoids a cancelled step charted as live deferred work.
- 2a, the operator's words "do the cleanup of all the redundant leftovers" and the value removing over adding. Avoids dead measuring code kept by habit.
- 3a, standing values speed and simplicity: one reader, no per-machine setup, null on doubt. Avoids an outside setup step per machine.
- 4a, removing over adding, within the operator's "GitHub issues hold only actual issues". Avoids a new record type that also rots.
- 5a, the earlier signpost 5a plus the standing paid grant. Avoids a fix that passes only on a stand-in.
- 6a, nothing in the charts needs a write elsewhere. Avoids writes on client repos' main.

The session will prioritize stopping the codex data loss, then deleting the trial scaffolding, then removing the deferral practice. It gives up keeping "A trips" as a number and accepts dependence on codex internals guarded by a loud test.

## Needs

- N1 · codex hook trust: your approval in codex for a seat hook that publishes the transcript path. Consumer: codex-transcript, only under 3b. Destination: your codex config. Done when you approve or the route is not taken. Status: not needed (3a taken).
