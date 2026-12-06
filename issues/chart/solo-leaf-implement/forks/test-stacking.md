# Test stacking (seed decision)

## Question

Tamdoma/akrogon#187; heading line: `## Operator decision (Ivan Juras, 2026-12-04)`

## Findings

- ivanjuras: author, permission `admin` (`gh api repos/Tamdoma/akrogon/collaborators/ivanjuras/permission --jq .permission`); lastEditedAt null, userContentEdits totalCount 0 (`gh api graphql ... issue(number:187){author{login} lastEditedAt userContentEdits(first:50){...}}`). Pull start 2026-12-05T14:22Z (`akrogon pull`: 23 open issues pulled).
- Folded into this chart by the operator, 2026-12-05, verbatim: "o1, yes, semi-autopilot mode (especially today's issue about signposts), and I want to do signposts myself. Current consultants roster stays." (reply to Q14 O1: chart #187 now as a fork of this chart because it shapes the test step being trialled).

## Taken

## Operator decision (Ivan Juras, 2026-12-04)

- akrogon must not build and stack test upon test, and stopping that is a core part of akrogon. Operator: "We need to do everything possible so that Akrogon does not build and stack test upon test upon test." "we need to make it the core part of Akrogon."
- The default proof is small focused end-to-end tests like the ones the framework is building in its lean-tests chart; unit tests only for objective checks. Operator: "we also need to seed into Acrobat [akrogon] the fact that we want to do E2E tests like we are implementing them here. Small focused E2E tests always beat unit tests, especially for non-deterministic stuff when doing agentic engineering." and, 2026-12-03: "I'd rather have fewer key e2e headless tests that are fast and cheap to prove something, than thousands of pointless tests."
- Proof order for a done-criterion: a recorded run first; a kept end-to-end test that already catches the failure second, adding nothing; a step added to a kept end-to-end test third; a new test file last, only for an objective check, with a run showing the kept tests stay green under the break it catches (operator reply "1a" to the framework regrowth fork, seed K1).
- Adding a test file needs a cited reason as changing or deleting one does; a deletion listed in an approved cut ledger needs no further source, and one `Test-Change` line may cite a ledger glob (reply "1a", seed K2).
- A fixed bug gets no new test file by default: the red-before, green-after run is kept as the record, a lasting check joins a kept end-to-end test as a step, and a new file only with a run showing the kept tests stay green under that bug (reply "1a" to the seed-shape fork).
- The planner keeps the decision whether a result gets a permanent test, under this order (reply "2b" to the seed-shape fork).
- Done when: the brake itself is tested end to end, small scale: one small end-to-end test runs a sample leaf through the lifecycle and shows the planner reusing an existing test (a record or a step in a kept end-to-end test) instead of adding a needless new test file, with its deterministic part checking that an added test file without a `Test-Change` reason is refused. Operator: "we need to make sure this is tested e2e small scale, so we stop the agents from creating tests uncontrollably" (with reply "2b"), read as "1a" (the brake itself gets the test).
seed decision from Tamdoma/akrogon#187, taken at import on 2026-12-05, not asked, decided by ivanjuras

Correction 2026-12-06 (operator signposts 4a, issues/chart/lean-proofs/forks/signposts.md; door t57w; framework lean-tests/forks/scoped-verify.md operator words "The e2e tests happen only when we're doing something for the first time, and then the smaller tests keep the most crucial deterministic components safe"): a run that builds, boots or drives a browser is a recorded run through `akrogon run-check` made when a capability is first built, kept out of the suite, and repeated by a later leaf only when it changes that tool, its config or toolchain. The second and third proof forms above read "a kept small test" and "a step added to a kept small test", and the fixed-bug default's lasting check joins a kept small test. The brake tier and the planner's permanence decision stand. Wording lands with akrogon leaf lean-proof-rules (issues/chart/lean-proofs).
