# Brief: rerun-unnamed-selector

## What

When a red merge command qualifies for its configured rerun and a failure's title ends in ` > (unnamed)` on an output line carrying a script chain, the rerun names file holds `(unnamed) <last script of that chain>` for it (each script once, for every script the title failed under) instead of the title. Failure names everywhere else (`failures`, `timeouts`, `durations`, `akrogon flaky`, known-red) stay exactly as today, and the rerun's result is compared on those unchanged names.

## Why

The framework's rerun script accepts a test title, `(unnamed) <script>` or `(script) <script>`, and throws on `<describe> > (unnamed)` ("no framework:verify bun test script holds a file naming", reproduced 2026-12-06). In 2026-12-01..06 four framework merge runs bounced to repair unedited for this, each costing a 10-minute line run, a B repair turn and a requeue (issues/chart/akrogon-speed/forks/rerun-unnamed.md, Charting proofs).

## Done-criteria

1. A red merge command whose output holds `test:x | (fail) some describe > (unnamed)` and whose repo configures a rerun writes `(unnamed) test:x` into the rerun names file, and the row's `rerun.failures` holds `some describe > (unnamed)`.
2. Failures `a > (unnamed)` and a bare `(unnamed)` under the same script beside one named failure write one `(unnamed) test:x` line and the named title; failures `a > (unnamed)` and `b > (unnamed)` under the same script write one `(unnamed) test:x` line.
3. The same `shared > (unnamed)` title failing under `test:x` and `test:y` writes both `(unnamed) test:x` and `(unnamed) test:y`.
4. A `> (unnamed)` failure with no script chain on its line is written as its title; when the same title also failed on a chained line, the file holds its script selectors and its title.
