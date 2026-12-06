# Signposts: verify-fixture-builds (session original; copy in verify-input-cache)

## Question

This round sets what the two charts tonight aim for and give up: verify-fixture-builds (V2, do repeated test setup once per run) and verify-input-cache (V3, skip a test lane whose inputs did not change since it passed). Two charts. What stays in force: the full `framework:verify` runs at every merge (operator, merge-run-shape (b)); V1 is live as a machine CPU cap; V4 is ignored for now. Missed angles came from the consultants' plan check (slots/plan-check-*.md). The needs sheet holds 0 new rows.

### 1 · What counts as better, in what order?

A change can save CPU, save wall time, or risk letting a break through. Today's akrogon trial judged quality first, then price, then speed.

Research: operator · akrogon issues/chart/solo-leaf-implement/forks/trial.md, read 2026-12-05 · "Winner on the operator's order (quality, then price, then speed)" · sets the order.

- **1a (recommended)** No missed break first, then CPU-seconds, then wall time. The operator's own order today.
- **1b** Wall time first. Faster merges, but a cache that hides a break could win.

```
affects 4 decisions in 2 charts
1a: same tests pass? -> no: stop | yes -> CPU down? -> no: stop | yes -> wall time
1b: wall time down? -> yes: keep (quality checked after)
```

Pitfalls avoided: 1a: a speed win that skips a real failure; 1b: none beyond speed.

Steers: V2 pass line (verify-fixture-builds), V3 pass line, V3 skip switch-on (verify-input-cache), leaf order.

### 2 · Does skipping start for real, or as a log-only trial first?

V3 can either skip lanes at once, or first only log what it would have skipped next to a full run, counting misses.

Research: operator · this door's print the operator answered "V3 yes" to: "it starts as a trial that only logs what it would have skipped" · better-than-training · Chromium RTS README (go/src/infra/rts) scores a selector on historical rejections before use, read 2026-12-05 via verify-load-D.md · sets the order of switching on.

- **2a (recommended)** Log-only first: skip nothing, record every would-be skip and whether that lane failed. Skipping switches on only after a window with zero misses. Costs a window of full CPU before savings.
- **2b** Skip at once. Saves CPU tonight, but a wrong input list hides a break.

```
affects 3 decisions in 1 chart
2a: full run + log "would skip" -> window, 0 misses? -> skip on
2b: skip on now
```

Pitfalls avoided: 2a: a lane reading a file nobody declared is skipped while broken; 2b: none.

Steers: V3 leaf split, V3 done-criteria, the switch-on step (verify-input-cache).

### 3 · How is a change proven?

Repeated full verifies are the very load we are cutting.

Research: operator · trial.md "We can't rely on 1 test only" · consultants B, C, D plan check (slots/plan-check-*.md, plan-final-shape.md After the final check) · repeated paired runs of the changed lanes only.

- **3a (recommended)** Pass line fixed before any run. Repeated, interleaved before-and-after runs of the changed lanes on one base, each in its own measured scope. Full-run wall time is read free from land records, never by extra full verifies.
- **3b** Three full verifies before and three after. About 16 CPU-hours.

```
affects 4 decisions in 2 charts
3a: lane x3 before | lane x3 after -> compare names, outcomes, CPU-s
3b: full x3 before | full x3 after
```

Pitfalls avoided: 3a: proving a CPU cut by burning hours of CPU, and one noisy run deciding; 3b: none.

Steers: every leaf's done-criteria in both charts.

### 4 · Where does the change live?

- **4a (recommended)** Framework only: test helpers and the verify scripts. No akrogon change, no shipped kit behavior change. Operator: "You chart it out directly to framework".
- **4b** An akrogon-level cache for any repo's checks. Wider, and a second store.

```
affects 2 decisions in 2 charts
4a: framework/.claude/hooks/scripts + test helpers
4b: akrogon src/verify.ts + every repo
```

Pitfalls avoided: 4a: shipping test-only caching to client sites through the release; 4b: none.

Steers: leaf ownership in both charts.

### 5 · Which chart goes first?

Both wait behind the test-trim leaves and verify-lane-split, which change which tests exist.

- **5a (recommended)** Chart both tonight; V3 leaves first in the order, V2 after, with V2's first step a measurement after the trims. V3 is the larger saving (C: most lanes unchanged on a typical merge).
- **5b** V2 first.

```
affects 2 decisions in 2 charts
5a: trims -> V3 shadow -> V3 skip ; V2 measure -> V2 change
5b: trims -> V2 -> V3
```

Pitfalls avoided: 5a: optimizing setup in lanes that V3 then skips anyway; 5b: none.

Steers: chart order, blocked-by between charts.

Reply `1a 2a 3a 4a 5a`, or numbered free text.

Challenge check
A practitioner could challenge 2a's window length (how many runs prove zero misses) and 5a (V2 may still pay first if the cache rarely hits on main merges that touch `_shared`). Both are taken up in the charts' forks.

## Findings

- Plan check and final check: slots/plan-check-B.md, -C.md, -D.md; slots/plan-final-check-B.md, -C.md, -D.md; adopted in slots/plan-final-shape.md.
- Earlier framework signposts (lean-tests/forks/signposts.md, framework-lean session) cover a different scope (the whole framework lean pass); their carried rule used here: 4a "deterministic code only where useful", and N2 "no speed goal" corrected for tests.

## Taken

A's picks under Full autopilot (operator 2026-12-05: "Full autopilot mode, work all night without me."), 2026-12-05: `1a 2a 3a 4a 5a`.

- 1a: the operator's own order in today's trial. Avoids a speed win that hides a break.
- 2a: the operator said "V3 yes" to a print that named the log-only start. Avoids skipping a broken lane with an undeclared input.
- 3a: the consultants' measured instrument. Avoids burning the CPU the work saves.
- 4a: the operator's "directly to framework". Avoids test caching reaching client sites.
- 5a: V3 is the larger saving, and V2 may shrink after V3 and the trims. Avoids tuning setup in lanes V3 skips.

What the session prioritizes and gives up: it keeps the full verify at every merge and proves every saving with repeated measured runs. It gives up any CPU saving tonight: no leaf starts before the trim leaves land.

## Needs

none

## Correction 2026-12-06 (operator words, for chart land-check-deadline)

Operator 2026-12-06: "d2 full autopilot, make the best decisions (fastest, cheapest, fastest, no quality loss - or quality loss where just a little bit is acceptable for the greater good". This chart is in akrogon by the operator's d1, so pick 4a's "no akrogon change" does not apply to it. Priority order for this chart: speed and price first, no quality loss, a small quality loss allowed when the gain is large.
