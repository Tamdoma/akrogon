# Fork: playwright-line

## Question

standing-design.md:10: "End to end evidence with an artifact is required only when browser or runtime behavior or cross-component wiring cannot be shown by a smaller check or when a criterion asks for it. Browser flows use Playwright only: headless Chromium, trace on, no video, installed as a consumer-repo dev dependency by the first leaf needing it. Non-browser flows use a real request or invocation. The blocking `checks` commands judge the exit code and the implementation report records the artifact path as evidence."

Under 4a and the forks taken, the browser run is a one-time run-check proof whose command and result lines the report quotes (rerun-record proposed shape). "The blocking `checks` commands judge the exit code" puts a browser flow in the blocking suite. brief-template.md:53 (a copy) goes (proof-home Taken point 4).

Options:
- a. Keep Playwright as the named tool for the one-time browser run (headless Chromium, trace on, no video, a dev dependency added by the first leaf needing it). Replace the checks sentence with: the run-check exit and the quoted result lines judge it, and the report cites the trace while it lives.
- b. Tool-neutral: any browser driver the repo already has (e.g. Playwright, a CDP tool), with the same judging sentence.
- c. Drop :10. L1 at :9 covers it.

Sub-question: does a dev dependency added only for a one-time run stay in the consumer repo (reproducible later runs, D map R12) or go?

## Findings

From slots/playwright-A/B/C/D.md. All four pick b.

- PL1. The repos use different drivers. Framework names blepsis as its own entrypoint (browser-default-chain.ts:5), refuses a direct playwright import outside legacy templates (browser-policy.ts:45,96-99) and still pins @playwright/test (package.json:285). Himne uses Playwright (package.json:17,26). akrogon and lens have none (B,C,D). "Playwright only" contradicts framework's own rule (A,B,C,D).
- PL2. Dropping :10 (c) loses headless with no video, "a non-browser flow uses a real request or invocation", and what judges the run (B,C,D).
- PL3. A zero exit, a screenshot or a trace alone does not show the criterion: the quoted result must show the behavior (D).
- PL4. K1's stubs are a suite boundary, not a driver choice. A seat never picks another driver to get around them (D).
- PL5. Dev dependency: B says none is ever added for a one-time run. C and D say reuse an existing driver first, and if none can run the proof, the leaf contract names a pinned project dependency that stays for later runs. Never a global install, never a suite case kept to keep the tool runnable (C,D). A says it stays.
- PL6. A Playwright spec counts as a test file in akrogon (src/test-files.ts:13), so the run commits no spec or test file (B).

## Taken (A's pick, semi-autopilot, 2026-12-06)

b. standing-design.md:10 becomes: "A build, boot or browser run is made only when a smaller deterministic check cannot show the behavior or wiring, or when a criterion asks for it, and follows the run clause above. A browser run uses the driver the repo names as its own, else one the repo or machine already has, headless, with no video, through `akrogon run-check`, committing no spec or test file; a non-browser run uses a real request or invocation. The run-check exit and the quoted result lines that show the behavior judge it, never a zero exit, screenshot or trace alone. A dependency is added only when no existing driver can run the proof and the leaf contract names it, pinned in the repo's lockfile and kept for later runs; never a global install, and never a suite case kept to keep a tool runnable." The "blocking `checks` commands judge the exit code" sentence goes (A,B,C,D).

- Driver order: B's "the repo names as its own" first, which settles framework (blepsis), then an existing one (A,B,C,D).
- Dependency per C and D (PL5). B's "never add" is rejected because a repo with no driver would have no way to make a run its criterion needs. The contract-names-it gate stops drive-by installs.
- PL4 (D) is held by the run clause and the compact line. No extra words.

Rejected: a (Playwright only) and c (drop :10).

Standing dissent: B, no dependency is ever added for a one-time run.

## Needs

none
