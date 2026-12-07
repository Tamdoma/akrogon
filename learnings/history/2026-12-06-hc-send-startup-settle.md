# hc send exit 5 against a never-quiet starting terminal (2026-12-06)

## Case

During the suite-waits leaf (akrogon, 2026-12-06), `tests/watch-timer.test.ts` at 1 s watcher
ticks failed intermittently under parallel load with `hc send` exiting 5: first in `a root
containing a space works through start, tick and stop` (verify run on eba02ceb), then in `stop
kills the verified timer` under `--rerun-each=5` load.

## Evidence

herdr-core 0.1.23 `input.rs`: `send` runs `settle()` before typing. During the terminal's first
`STARTUP_MS` (10 s), settle waits for output to be quiet for `HC_SETTLE_MS` (default 800 ms) and
gives up after 5 s, exiting `unavailable` (5) having typed nothing. The watcher fixture at 1 s
ticks prints start hooks and due-status OSC output so often that the pane never stays quiet 800 ms
under parallel load. A control probe at 2 s ticks ran the same `--rerun-each=5` set with no exit-5
failure; the paste-collision tests were scoped back to 2 s ticks (their pre-leaf interval) while
everything else kept 1 s.

## Learning

A test that pastes control input into a terminal whose output prints at sub-2 s intervals can hit
this settle refusal; the terminal's print cadence, not hc, sets the collision rate. When tuning a
watch-test tick interval down, check whether the test pastes input while the watched terminal is
printing dues, and keep such tests at intervals with gaps comfortably above 800 ms.
