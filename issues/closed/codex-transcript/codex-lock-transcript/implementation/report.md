# Implementation report: codex-lock-transcript

Base: `2950ae32fd557e541d7e1a40227c02e6fe599ac2` (origin/main at final verify)
Head: `bb5c1ea60b9989594da4b2c5a840d3a00122c2ad`
Leaf: `codex-lock-transcript`, slot A, phase implement.

## Changed files

- `src/transcript.ts` — `proc` split per descriptor (nullable argv/env/open; refused = environ or fd
  readdir EACCES/EPERM), lock route in `fromProcess` between readable-fd rollouts and agy (holder
  `/proc/locks` FLOCK WRITE lines by inode against `<CODEX_HOME|~/.codex>/thread-writer-locks/`,
  rollout accepted only when exactly one `sessions/**/rollout-*-<thread>.jsonl` has first-record
  `session_meta.payload.id` equal to the thread), readable-fd route now distinct-paths-only
  (1 names, >1 null, no newest), refused pid with no naming route answers `{path: null}`,
  exported `fromProcess` and `combineNamed` (path-naming pid wins, else any `{path: null}` blocks
  the label), `transcriptFor` combines through it. `src/scope.ts` unchanged (G1).
- `tests/door-agent.ts` — codex mode releases the previous rollout at `/new` (real codex behaviour,
  design proof P2) so the existing `['codex', '/new']` reset case stays one-candidate under Q2.
- `tests/e2e/kinds.e2e.ts` — `CODEX_HOME` set in-process; agy expectation corrected to
  `conversations/<id>.db` (design correction, 953d6054); codex lookup proof (label cleared,
  holder pid/thread/codes recorded, fd-refusal asserted, returned filename carries holder thread).
- `tests/e2e/seat-reset.e2e.ts` — same `CODEX_HOME` and lock proof for planning and implement
  seats; `CODEX_HOME` also passed to the phase-move subprocess whose prompt timing row is the
  implement lookup.
- `tests/door-reset.test.ts` — exited-seat setup only: label set from outside via the core and the
  process killed, instead of an inner `hc label` in the pane (see Red runs). Expectation unchanged.

Commits (no co-author): `96fa0b3e` fix(transcript) (Test-Change trailers for door-agent and both
e2e tiers), `45680a42` test(e2e) evidence-first tier helpers (trailers), `bb5c1ea6` exited-seat
setup fix (trailer), plus empty trailer-only commit `c7a15b8e` citing door-agent and kinds-e2e
(the phase move only reads the final trailer paragraph). Pre-rebase ids of the same commits:
`315585d1`, `6d33b9b5`, `09ffcc67`. The empty commit does not change the tree the green verify ran on.

## Refreshes

- R1: base `224ecef3` -> `85aff612`, head `aa88f4c3` -> `c7f0428f` (rebase of the plan test commit).
- R2: fetch after first implementation commit found origin/main still `85aff612` (no move).
- R3: base `85aff612` -> `92d8b127`, head `6d33b9b5` -> `8db9ab36` (clean replay, same tree).
- R4: base `92d8b127` -> `2950ae32`, head `09ffcc67` -> `bb5c1ea6` (clean replay, same tree plus
  the exited-seat setup commit). No conflicts at any refresh; nothing stashed.

## Criterion proofs

Criterion 1: `bun test ./tests/door-reset.test.ts -t 'lock route'` — 9 pass on head `315585d1`
(`check lock-route-head: 0 .../check-lock-route-head-1797094288569-2666085.log`), again 9 pass
after R3 rebase on `8db9ab36` (`check lock-route-rebased: 0`). Full file 25 pass
(`check door-reset-full: 0`). Plan red on base recorded in plan.md (lookup `-`).

Criterion 2: same suite — refused seat, no rollout, older label present, lookup `-`; green in the
runs above. Plan red on base returned the label.

Criterion 3: (a) two held locks -> null, (b) payload-id mismatch -> null, (c) blocked waiter
(`->` line asserted before lookup) -> null, (d) two readable open rollouts -> null; all green in
the suite above, (d) red on base. (a)-(c) never-red at plan, proven here by deliberate breaks of
the real code, each run with the full lock-route suite through `akrogon run-check`, reverted after:

- 3a break (first held lock wins): only criterion 3(a) red.
  `check break-3a: 1 .../check-break-3a-1797094158855-2650722.log` (8 pass, 1 fail).
- 3b break (rollout accepted on filename, no payload.id check): only 3(b) red.
  `check break-3b: 1 .../check-break-3b-1797094168477-2651841.log` (8 pass, 1 fail).
- 3c break (`->` waiter lines counted as held): only 3(c) red.
  `check break-3c: 1 .../check-break-3c-1797094178011-2652948.log` (8 pass, 1 fail).

Criterion 4: refused-first hc pair and readable-first `combineNamed` over two real processes
(both orders) green in the suite; never-red at plan, proven by one deliberate break (first
answering pid wins, i.e. blocking null): both ordering cases red, other 7 green.
`check break-4-order: 1 .../check-break-4-order-1797094184499-2653964.log`.
Exited-process label case green in the suite; never-red at plan, proven by deliberate break
(gone pid answers `{path: null}`): only the exited case red.
`check break-4-exited: 1 .../check-break-4-exited-1797094190693-2654930.log`.
After the setup fix below it is also green 5/5 at `-t 'lock route: a seat whose process has exited'`
(`check exited-fix: 0`) and 125/125 for the whole file at `--rerun-each=5`
(`check door-reset-rerun5-fixed: 0`).

Criterion 5 (paid tiers, standing grant `grants[0]` in readiness.yaml, by standing 2026-11-23,
targets both tier files, bounds none; budgets per plan `AKROGON_SESSIONS=12
AKROGON_SESSION_MINUTES=30` written in both commands; tiers reserve 8 planned sessions).
Preflight: `omarchy-agent-account-home codex` printed nothing (exit 0); `codex --version` =
codex-cli 0.177.1; agy sign-in read in the bus form green
(`check agy-signin: 0 .../check-agy-signin-1797094292427-2667492.log`, models listed).

Invocation means replacement (plan.md Implementation notes, 2026-12-12): the tier core PATH
prepends bun's directory, so with the system bun the seat `codex` resolved to
`/usr/lib/openai-codex/bin/codex` 0.173.0. Tiers were instead invoked with a reflink copy of the
same `/usr/bin/bun` 1.4.5 in the seat temp dir (bunDir then holds no `codex`); result unchanged,
`tier.ts` untouched.

- Kinds green on tree `6d33b9b5`: `check kinds-tier: 0
  .../check-kinds-tier-1797094817418-3103514.log` (`1 pass`, 77.25s). Codex record
  (`implementation/kinds-tier/codex-lock.txt`): pid 3112893, cmd
  `/home/ivan/.local/share/mise/installs/codex/latest/bin/codex`, environ EACCES, fd EACCES,
  thread `01a26b31-bb7d-7d83-8eb8-8b3ffb1d86de`; returned
  `.../rollout-2026-12-12T17-59-11-01a26b31-bb7d-7d83-8eb8-8b3ffb1d86de.jsonl` (label cleared
  before the lookup). All four kinds' transcripts matched, incl. agy `conversations/<id>.db`.
- Seat-reset green on tree `6d33b9b5`: `check seat-reset-tier: 0
  .../check-seat-reset-tier-1797094881729-3343845.log` (`1 pass`, 46.69s). Codex records
  (`implementation/seat-reset-tier/codex-plan-lock.txt`, `codex-implement-lock.txt`,
  `codex-reset.json`): planning pid 3356808 thread `01a26b33-2d19-7c12-922e-dd61fc25a7a2` =
  planned rollout; implement pid 3385112 thread `01a26b33-4aaa-76c2-8669-b2b6393a9a07` =
  implemented rollout; both mise codex, environ+fd EACCES; prompt timing row session =
  implemented rollout; path `same-pane start`; fresh label-cleared lookup = implemented.

## Other commands

- `bun run typecheck`: clean (also verify typecheck 0).
- Final `akrogon verify` on head `bb5c1ea6`: green —
  `verify leaf bb5c1ea60b9989594da4b2c5a840d3a00122c2ad: green`, test log
  `.../check-test-1797096655914-1561584.log`, wall 3m19s. Earlier verifies on pre-fix heads:
  red 9m08s, red 9m40s, red 2m46s (all the exited-seat hang below; main suite 1689 pass in the
  first two). Retry of the door-reset scope between them: green 25/25
  (`check door-reset-retry: 0`), recorded inconsistent for that head.

## Red runs and repairs (quoted decisive lines)

- Kinds attempt 1 (free failure, no session spent): socket path 115 bytes > 107 from an over-long
  seat temp root; `Session refused for repo akre2e`. Root shortened, rerun.
- Kinds attempts 2-3 (same 0.173.0 seat, diagnostic intent): holder record
  `cmd /usr/lib/openai-codex/bin/codex`, codes readable/readable, fd assert red
  (`check kinds-tier: 1 .../check-kinds-tier-1797094651819-2782710.log`). Free diagnostics with
  no prompt sent (seat-wrap chain, rapid-access, ancestor/sibling triad under seat temp) all
  showed the mise 0.177.1 holder refused; the recorded holder cmd identified the PATH cause,
  repaired by the invocation means replacement above. Green run followed.
- Seat-reset attempt 1 (free failure): socket path 108 bytes > 107 (seat-reset runtime suffix);
  root template shortened by 3 chars, rerun green. No session spent on either free failure.
- Exited-seat hang under verify: `terminal t1 did not reach the expected state in 90000 ms:
  {"state":"live",...,"labels":{}}` in check-test logs 1797095446080, 1797096061538,
  1797096250043 (main suite 1689 pass in the first two; the third failed the same case in the
  main suite). Reproduced standalone at `--rerun-each=5` run #5
  (`check door-reset-rerun5: 1 .../check-door-reset-rerun5-1797096392059-1277094.log`, 124 pass
  1 fail): the pane's inner `hc label` intermittently hangs. Setup fix commit `bb5c1ea6`
  (outside label + kill) green standalone 125/125 at `--rerun-each=5` and in the final verify.

## Known limitations

- Lock matching is inode-within-codex-home plus holder pid only (design Q3, held disagreement
  accepted there); a seat whose real codex home differs from `CODEX_HOME`/`~/.codex` reads null
  (design exclusion, account-selected homes).
- Criterion 5 on this host needs the recorded copy-bun invocation; with the system `/usr/bin/bun`
  the tier seat resolves system codex 0.173.0 and the fd-refusal evidence cannot be produced
  (`tier.ts` unchanged per design; fixing its PATH order is outside this leaf).
- Tier helpers record the holder environ code but assert only the fd refusal the brief names;
  in the green 0.177.1 records both codes are EACCES.
- No other criterion is unverified: 1-4 by the kept suite plus deliberate breaks, 5 by the two
  paid tiers above. Past null rows are not repaired (design exclusion).

## check.fix repair (2026-12-12, slot A)

Prior reviewed base/head: `2950ae32fd557e541d7e1a40227c02e6fe599ac2..c7a15b8edd2b910bffcb047d2dcebb57c0d3478a`
(review-B.md verdict fix, F1-F3). Handed-off base/head: `ed7742670fc252c3d1640a1163e58407b5c808e0..110ed845cc1650f3ed6b61957b06dd8c44444dfd`.
Refresh this pass: base `2950ae32` -> `ed774267`, reviewed head `c7a15b8e` -> B-repaired tree
(pre-rebase `2e8cfa8c`) -> rebased `873e7a65` -> F3 trailer commit `110ed845`. Clean replay; the
main commits in between touch no leaf file (docs/status/prune/waiting only), so transcript, door
and tier file contents are the repaired tree B proved.

- F1 (repaired by B in check.repair, commit `fb58610a` pre-rebase / `87eda5d1` rebased): a refused
  fd target invalidates the partial fd list, only gone descriptors are skipped, and a refused pid
  goes through the lock route alone. Evidence in review-B.md: transition probe red before
  (`check-repair-fd-last-1797097150978-2388672.log`), `{path: null}` during and after
  (`check-repair-fd-last-1797097183495-2411253.log`).
- F2 (repaired by B, `2e8cfa8c` / `873e7a65`): waiter fixture holder uses `flock -xF` (single
  process), teardown verified empty in the check cgroup; criterion 3(c) assertions unchanged.
  Evidence in review-B.md (`check-repair-waiter-cleanup-*`, deliberate-break
  `check-repair-break-waiter-1797097210558-2432807.log` with only 3(c) red).
- Criterion 5 paid proof on the repaired tree is B's (review-B.md): kinds and seat-reset green on
  `2e8cfa8c` under the same standing grant and 12/30 budgets, both codex seats show EACCES with
  holder threads matching returned and timing-row rollouts. Not rerun in this pass: the F3
  correction is record-only (plan.md text in the registered checkout plus an empty trailer commit,
  tree unchanged), and no product or tier input changed since those greens, so the fresh-run floor
  is met by that recorded evidence.
- F3 (this pass, handed to A): plan.md criterion 5 corrected first — recorded-run classification
  reconciled with the permanent tier assertions as kept signpost-3a detection steps, with the keep
  reason (later change, wrong caller result, nearest surviving checks) written beside the
  criterion; removing the assertions would break 3a, so they are preserved unchanged. Citations
  supplied by empty trailer commit `110ed845`, both tier `Test-Change:` lines in its final
  trailer paragraph carrying that same comparison. No assertion, code or test behaviour changed.

Proofs this pass on head `110ed845`: lock-route suite 9 pass
(`check checkfix-lock-route: 0 .../check-checkfix-lock-route-1797097492649-2634686.log`);
`akrogon verify` green, wall 3m18s (`verify leaf 110ed845...: green`, test log
`.../check-test-1797097693229-2635693.log`). No merge_checks run (none configured).
