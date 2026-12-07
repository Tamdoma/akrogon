# Checks

This page explains how akrogon runs your checks, what proof a phase move asks for, and what to do when a move is refused. Each command named here has a one-line entry in [Commands](commands.md#checks-and-logs). The check settings live in [Settings](config.md#repo-issuesconfigyaml).

`akrogon verify` checks a commit on a fresh checkout and writes a receipt, and the phase moves below need a green one. A red check passes only when the same tests also fail on the base, and a changed, deleted or added test file without a `Test-Change` trailer is refused.

## What runs where

You set four kinds of command in `issues/config.yaml`:

| Setting        | When it runs                                                                                                                                                        | Does a failure block?                    |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| `checks`       | On every leaf, and again at merge.                                                                                                                                  | Yes.                                     |
| `merge_checks` | Only at merge, through the land run's `akrogon verify --attempt <id>`, its members all at once after the `checks` stage is green. `akrogon run-check` refuses them. | Yes.                                     |
| `merge_covers` | Not a command. It names `checks` entries that a merge check already covers, so merge skips them.                                                                    | No.                                      |
| `advisory`     | Seats run them next to the checks. `akrogon verify` does not run them.                                                                                              | No. Reviewers report a failure as a Nit. |

So a leaf runs every `checks` command. A merge runs every `checks` command not named in `merge_covers`, then, once they are green, the `merge_checks` members all at once. Inside `checks`, the non-`full` commands run first in config order and the `full` commands after them. When setup or a non-`full` check is red, each `full` check is recorded `blocked` with the blocker's exit and log and does not run; a red `full` check never blocks another `full` check. A red `checks` entry still leaves every `merge_checks` member recorded `blocked` without running it. A `blocked` receipt entry names an earlier red and did not run. Source: `verifyCommands` in [src/verify.ts](../../src/verify.ts).

Checks named in `full` run one at a time within their registered repo: a run waits for every earlier `full` run of the same repo, but never for another repo's run or, outside a land, for checks not on the list. A `full` run that has to wait prints `waiting for <repo>/<leaf> <check>` on stderr, `akrogon status` shows the run line while one waits, one block per repo, and `akrogon stop-run <id>` cancels a waiting run instead of stopping units. A land run holds its repo for its whole attempt: a run of that repo that starts later and does not carry the land's attempt waits until the land ends, prints `waiting for <repo>/<leaf> land`, and shows in the same block. Runs already live when the land starts finish beside it; a `full` run of the land's attempt goes ahead of the line's other waiters. A land stopped by `akrogon stop` keeps holding its repo until its leaf's verify pass and check runs have ended, and a run of that leaf that starts later is cancelled. Source: `withAdmission` in [src/admission.ts](../../src/admission.ts).

`setup` runs first. It is the install command for a fresh checkout, such as `bun install --frozen-lockfile --backend=copyfile`. Before any check command, akrogon runs `setup` and then `akrogon guard own-modules`. When `setup` fails, every check in that run is recorded with the setup result, and the run cannot count as a receipt. `akrogon config` prints each check already wrapped this way, with the wrap in `withSetup` in [src/config.ts](../../src/config.ts). It also runs in a leaf worktree before a seat works there, on dispatch start, re-prompt, `akrogon seat` and broadcast: once per checkout state, tracked by the worktree's `akrogon-setup` marker file, which holds the exact setup string. A changed string reruns it, and a worktree move that restacks the leaf onto a new top deletes the marker, so the leaf is set up again. While a seat of the leaf is actively working or a run-check is live, a due setup holds the leaf instead: nothing is delivered and `akrogon seat` refuses until the seat settles. A failed setup is reported per leaf, removes a just-created worktree, and is retried on the next pass.

## Keep output with akrogon run-check

A seat keeps command output only by running the command through `akrogon run-check`:

```sh
akrogon run-check --name <label> -- <command> <args>
```

When the command ends, run-check prints one line to stderr and exits with the command's exit code:

```text
check <label>: <exit> <path>
```

`<path>` is the saved log. It lands in the leaf's `implementation/` folder as `check-<label>-<time>-<pid>.log`. Akrogon finds the leaf from your current worktree. A worker worktree named `<slug>-u<N>` saves into its leaf's folder. Outside a leaf worktree, pass `--leaf <path>` or `--holder <dir>`, and the log goes there.

From launch, the command's stdout and stderr also stream into two files in the same folder: `capture-<name>-<run>-out.log` and `capture-<name>-<run>-err.log`. While the command runs, run-check prints a line to stderr naming them:

```text
capture <name>: <out> <err>
```

It claims no exit code; the `check` line still prints after the command ends. The pair stays live while the run-check wrapper or a descendant holding capture-out's stdout fd lives, told by one shared flock on the opened capture-out. When the check log publishes, the capture files fold into it and are removed. If the run is killed, the capture files stay behind with the output so far and no `check` line, `check_end` or verify receipt is produced; `akrogon log` reads them by their plain path. A pair left on disk with no live holder is abandoned: `akrogon phase` refuses a leaf's non-failed move while one sits in the leaf folder without a non-blank `cleared-<run>.md` beside it, naming each pair's out and err paths and the `cleared-<run>.md` to write; a move to `failed` and operator recovery from `failed` stay open.

Every live capture holds the owner folder's `.lock` file, which owner completion also takes, so it waits until no capture is live before it moves the folder. A `phase <slug> merged` call made on that owner from inside one of its own run-check captures is refused instead, before any waiting.

The command runs with a clean environment. It gets `HOME`, `PATH` and a few other basics, the names you list in `env` and `pass_env`, a private `TMPDIR`, `AKROGON_BASE`, `AKROGON_CHECK_CALLER` and `AKROGON_EVIDENCE`. Its session bus is cut: `DBUS_SESSION_BUS_ADDRESS` is always written as `unix:path=/nonexistent` over any inherited value, so a test browser stays inside the run's cgroup instead of escaping onto the desktop session. A login kept in the keyring, such as agy or gh, is unreachable inside a checked command, and the worktree `setup` runs under the same cut. `AKROGON_CHECK_CALLER` names who started the check: `run-check` for every `akrogon run-check`, a nested one included, `verify-leaf` or `verify-merge` for a check of a `leaf`- or `merge`-scope `akrogon verify` pass. It is always written over any inherited value, so a command can refuse shapes it must never run under. `DISPLAY`, `XAUTHORITY`, `WAYLAND_DISPLAY` and `XDG_RUNTIME_DIR` are copied from the caller when the caller holds them, empty values included; absent names stay absent. A verify payload always carries `XDG_RUNTIME_DIR`: the verify pass service sets it even when the caller lacks it. A paid test's budget is passed inside the command, for example `akrogon run-check -- env AKROGON_SESSIONS=<n> AKROGON_SESSION_MINUTES=<m> <test>`. Each run also gets `AKROGON_EVIDENCE=<leaf temp>/evidence/<check name>-<run id>`, a path beside the run root that run-check does not create. A command that wants to keep files after the run runs `mkdir -p "$AKROGON_EVIDENCE"` and writes there. The folder stays on disk outside git until the leaf temp is released or, for a `--holder` run, until the idle sweep. Run-check removes the run root at run end, green or red, so nothing left under `TMPDIR` survives the run. A publish refusal after the run root is created keeps it with `refusal.json` and `out.log`. Source: [src/run-check.ts](../../src/run-check.ts).

A leaf- or worker-scoped run is refused while the leaf's phase is `failed`. The phase is re-read from the leaf's `state.yaml` before the run is admitted and again right before the command spawns. That second read is the acceptance point, so a run already admitted or already started finishes as usual, while a `full` run still waiting on its repo's line is refused when the line lets it through. Each refusal exits non-zero, prints `Refusing run-check <name> for leaf <repo>/<slug>: the leaf is failed (<reason>)` with the operator recovery command, and appends one `check_refused` row to `timings.jsonl`; a failed leaf with no `failure` record prints `(failure record unavailable)` and names no recovery phase. `verify` stages refuse the same way and leave only the pass's incomplete receipt row, while a green-receipt reuse or a join into a live pass starts no command and is never refused. `--holder` targets carry no phase and are never refused for a leaf phase.

run-check refuses a configured `merge_checks` command, given as its words, as `sh -c '<command>'`, or in the `sh -c` form `setup` would add: it exits non-zero, starts no process and saves no log, printing `akrogon verify --attempt <id>` as the merge suite's only runner and that a red merge check is reproduced with a narrower command, never the whole suite.

run-check also refuses a `bun test` command (argv[0] `bun` or ending `/bun`, argv[1] `test`) when a positional argument looks like a path bun would silently skip. A token is path-looking when it is not a flag (it does not start with `-`) and either contains `/` or ends in a bun test-file name form (`.test.`, `_test_`, `.spec.` or `_spec_` before an extension). Such a token must be written `./` or `/` and must exist relative to run-check's working directory; bun drops a non-matching argument without a word when another argument matches, so the refusal exits 1 before anything spawns, naming every offending argument and the `./` form of an existing bare one. A flag's path value is written `--flag=value`, which is never judged; a space-separated flag value is just a positional to the scan, so write `--coverage-dir=./cov`, never `--coverage-dir ./cov`. Tokens that look like no path (`5000`, a `-t` pattern in `=` form) are never judged. Only the argv exactly is scanned: `sh -c 'bun test ...'`, `timeout 60 bun test ...` and other wrapped forms are not judged, and bun's `--cwd` does not move the existence check; it always resolves against run-check's working directory.

When to keep output this way, and which commands are exempt, is a seat rule. See [lifecycle-rules.md](../../skills/lifecycle-rules.md), with seat-own parts in [implement-issue](../../skills/implement-issue/SKILL.md) and [check-issue](../../skills/check-issue/SKILL.md).

## Prove a commit with akrogon verify

`akrogon verify` checks one commit, `HEAD` unless you pass `--sha <rev>`. It:

1. Checks the commit out fresh in the worktree store, in a folder named `verify-<id>`.
2. Runs `setup`, then every check for the scope (non-`full` `checks` in config order, then `full` checks, then `merge_checks` members at the same time), and logs each one. A check recorded `blocked` after a red `checks` entry did not run. In merge scope a red check with a [`rerun`](config.md) entry may rerun once before the next check starts, and its exit decides what runs after it.
3. Writes one receipt line to `issues/verify-runs.jsonl` with each command, its exit code and its log path.
4. Removes the fresh checkout.

The scope is `leaf` while the leaf is in any phase other than `merge`. It is `merge` for a merge leaf (`--attempt <id>`) or a `--holder` run. While it runs, it prints `verify setup: <exit> <log>`, then `verify <name>: <exit> <log>` for each check, then `verify <scope> <sha>: green` or `red`.

A receipt is reused. When a green receipt already exists for the same tree and the same list of command names and commands, verify prints `reuse receipt <run> tree=<tree>` and exits 0 without running anything. A merge caller accepts a leaf receipt this way when the command lists match. That is the only reuse, so every command a pass covers runs fresh. Changing a check command in config makes old receipts stop counting.

These phase moves need a green receipt for the current commit:

| Move                                                                 | Scope   |
| -------------------------------------------------------------------- | ------- |
| Any move into `check.review`                                         | `leaf`  |
| `check.repair` to `merge`                                            | `leaf`  |
| `merged`, including `akrogon land` and the operator's slot-less call | `merge` |

The gate accepts a completed run on the same tree with every expected command green, or a qualifying [linked-base known-red receipt](#known-red). It uses the move's command list and never stitches together head entries across runs.

Merge scope also accepts a main-red cover. `akrogon land` and its gates use the current verify run for this cover. Other merge receipt callers use the newest finished head run for the tree and command list. The run must have passed setup, and every failing unit must be a named test title that failed the same command in a completed `compares` run at or before the head's merge-base. A later completed run on landed main at or after that base run's commit resolves the failure if the command passes or its failures name only other test titles, unless that run's `rerun` entry names the failure. A nameless failure in a landed run resolves nothing.

If no receipt qualifies, the move fails with `No green <scope> verify receipt for <sha> under the current config; run akrogon verify on this commit`. The checks are implemented in [src/verify.ts](../../src/verify.ts), [src/phase.ts](../../src/phase.ts) and [src/land.ts](../../src/land.ts).

## Leg deadlines in a land attempt

Every leg of a merge pass a land attempt launched runs under a time bound: setup, each check command, each `merge_checks` member, each rerun leg and the legs of the known-red base comparison. Seat run-checks and leaf-scope verifies run under none. The bound for each check name is twice that name's longest green `check_end` duration in the repo's `timings.jsonl`, over every phase and all retained rows, with a twenty-minute floor; a name with no green row gets sixty minutes. Setting `AKROGON_CHECK_DEADLINE_MS` to a millisecond count in the operator's environment replaces every bound of the run exactly; the name is reserved, so a repo cannot declare it in `env` or `pass_env`, and the land launch and the pass forward it.

When a leg runs past its bound, akrogon stops the leg's own systemd scope and the leg is red with exit 124 even if its command returned 0 as the stop landed. The kept log gains one `akrogon deadline` line naming the bound, its source, the in-flight script names and the scope's process command lines, and the receipt marks the leg with `deadline_ms` (or `setup_deadline_ms` on the run for a stopped setup leg). A stopped check command of the head pass reruns whole once under the same bound, because the stop ended scripts queued behind the stuck one; the second leg's result is final and the stopped first leg is kept in `rerun`. A stopped setup or base-comparison leg reruns nothing. A stopped final leg is never main-red covered, never a known-red receipt, resolves no red on landed main and counts in no slow-merge number, and a run holding one stays out of `akrogon timing --suite`. A red merge attempt row whose head or base pass held a stopped final leg or stopped setup carries those check names in its `timeout` field. Source: [src/deadline.ts](../../src/deadline.ts), [src/run-check.ts](../../src/run-check.ts), [src/verify.ts](../../src/verify.ts).

A completed merge-scope run also compares its wall time (`end − start`) with a normal wall time. An eligible run is a completed merge-scope run with `setup` 0, no `compares` link and no `reused`, `blocked` or `rerun` command entry. Leaf-scope runs are never checked and `compares` runs are neither checked nor counted. With no open episode the normal is the latest stored `slow.normal_ms` lowered to the median of the last 20 eligible merge runs whenever that is lower, rising only at an `accepted` close; The stored normal applies even with fewer than 5 earlier eligible runs. With no stored value, the comparison starts once 5 earlier eligible runs exist and uses their rolling median. Eligible runs enter the window in the order the alarm records them. A run more than 1.5× the normal and at least 2 minutes slower is flagged: it prints `verify slow: <ms>m measured vs <normal>m normal; first seen at <leaf> <run>`, records `slow` on its receipt and opens an episode that pins its pre-jump normal while open. The episode writes one `<repo> merge slow` notice file, retried by the next in-episode run when the write failed, and closes `recovered` on an eligible, unflagged run when the median of the episode's own last 20 eligible runs (at least 5, the run under test included and none from before the episode) is back under the threshold, or `accepted` when the episode is at least 14 days old from its first flagged run's `end` to this run's `end` and the last 20 eligible merge runs all belong to the episode. An accepted close stores the old normal on the closing row while the next checked run takes that window's median as its normal, sends a `<repo>.merge-slow-accepted.<run>` notice naming the old and new normal, and adds `; accepted as new normal` to the line. The closing row records the notice's send state as `slow.accepted_notice`, and the next checked run retries the notice when the send failed. The verdict and exit code never change.

## Known red

Sometimes a test is already red on the default branch. `akrogon verify --known-red` shows that the red is not caused by your change:

1. It takes the newest finished red run of this tree and command set from the receipts, or runs the commit now. If that run is green, it stops with exit 0.
2. It runs the merge-base of the commit and the tracked default branch and links that run to the red head run. The base pass is skipped when the merge-base tree already holds a whole-green row, which judges `fail` since a green base cannot cover a red head.
3. It prints `verify known-red <sha>: pass` or `fail`.

A cover is judged per head receipt: one completed run on the head tree matching the caller's command list needs at least one red command, and each red command is covered when a completed run linked from that head run holds the same command red on the base tree with every one of its red names. A command recorded `blocked` never ran and needs no cover on the head and never covers on the base. A base entry with exit 0 never covers a red head command, whatever its log says, and commands green on the head need no cover. Akrogon reads each red log's names from the lines Bun prints: a real title from each `(fail) <name>` line, `(unnamed) <script>` for a `(fail) (unnamed)` line on a script's stream (`(unnamed)` on no stream), `(script) <script>` for a failed script's own `Exited with code <n>` line (innermost token, wrapper chains dropped), `(no test name)` when none of these appear, and `(log gone)` when no log can be read. Each side's names are the `failures` stored on its row; only a legacy row without them reads its log. A red command is covered when the base run's same command fails and holds every one of the head's names, placeholders included. It is uncovered when either side names something the other lacks. A legacy head entry whose log is gone never covers.

A pass counts as a receipt for the phase moves above.

When a seat should retry a red command, and when it should run known-red, is a seat rule. See the retry and known-red rules in [lifecycle-rules.md](../../skills/lifecycle-rules.md), with seat command forms in [implement-issue](../../skills/implement-issue/SKILL.md) and [check-issue](../../skills/check-issue/SKILL.md). Who may replace a wrong proof command is in [plan-issue](../../skills/plan-issue/SKILL.md) and [implement-issue](../../skills/implement-issue/SKILL.md).

## Test-change refusals

Phase moves protect tests. A file counts as a test file by the path rule in [src/test-files.ts](../../src/test-files.ts): a folder in its path named `test`, `tests`, `__tests__`, `fixture`, `fixtures`, `__fixtures__`, `__snapshots__`, `e2e`, `spec`, `specs`, `testdata`, `golden` or `goldens`, a name ending in `.snap`, or a name like `*.test.*`, `*.spec.*`, `*.e2e.*` or `*_test.*`.

Two checks run on each phase move from a leaf worktree, and again on the merge attempt. A recovery from `failed` back into work skips them, because the seat's next move runs them on the same diff. A recovery straight into `check.review` or `merge` still runs them.

1. Changed, deleted and added test files. A test file that existed on the base and was changed or deleted on the branch is refused. So is a test file the branch adds, except under a `fixture`, `fixtures`, `__fixtures__`, `__snapshots__`, `testdata`, `golden` or `goldens` folder or with a `.snap` name (`namedTestFile`). For a rename detected against the base, this check needs the old-path trailer. After planning, the drift check can also require the new-path trailer.
2. Drift from the plan. At the `plan.synthesis` to `implement` move, akrogon records every path changed on the branch and its content. Later, a recorded path that changed or vanished is refused, and so is a new test file that is not in the record.

A refused path passes when a commit carries this trailer in its final trailer block:

```text
Test-Change: <path> <source and reason>
```

For check 1, any commit on the branch may carry it. For drift, the trailer must sit in the last commit that touches the path or a later one. When no branch commit touches the path, a commit with no file changes made after the record must carry it. Such a commit works in every case:

```sh
git commit --allow-empty -m "<message>" -m "Test-Change: <path> <source and reason>"
```

An approved cut ledger excuses deletions in one line:

```text
Test-Change: <glob> ledger:<ledger path> <reason>
```

It excuses each deleted test file the glob matches and the ledger lists, a ledger line listing the path it starts with. It never excuses an added or changed file, the new path of a moved file included. The ledger must exist at the branch's merge base and the branch must not add or change it, or the move is refused with `Cut ledger <path> ...`.

The refusal starts with `Changed test files need a citation:` and lists one ready `Test-Change:` line per missing path. Source: `requireTestChangeCitations` and `requireFrozenCitations` in [src/phase.ts](../../src/phase.ts).

Whether a test may change at all is a seat rule, not a trailer question. See [check-issue](../../skills/check-issue/SKILL.md).

## akrogon guard

`akrogon guard` protects checks from picking up packages that are not the checkout's own:

- `akrogon guard ancestors` fails when a folder above the checkout holds `node_modules` or `package.json`.
- `akrogon guard own-modules` fails when the checkout has `package.json` but no `node_modules` of its own.

`akrogon verify` applies the same folder-above rule to its fresh checkout before it starts. Source: [src/guard.ts](../../src/guard.ts).

To fix `ancestors`, move the checkout, or set `worktree_root` in [Settings](config.md#repo-issuesconfigyaml) to a folder with no `node_modules` or `package.json` above it. To fix `own-modules`, set `setup` to your install command.

## Read a log

Every `check` line and every verify line ends in a log path. Print that log with:

```sh
akrogon log <path>
```

It works from any directory. When an issue completes, every file the repo's Git does not track that is not `*.md` or `*.yaml` is deleted before it moves to `issues/closed`, scratch checkouts and captures included, so `akrogon log` answers no log for them; the failing test names stay on the run's row in `verify-runs.jsonl`. Repos still holding an older `evidence.tar.zst` in Git keep it: completion deletes nothing tracked, and `akrogon log` still reads such a log out of the archive. A `capture-<name>-<run>-out.log` or `-err.log` file a killed run left behind reads by the same plain path. Source: `readLog` in [src/evidence.ts](../../src/evidence.ts).

`akrogon flaky` lists checks and tests that went red and then green on the same tree, newest first, from the receipts. For merge-scope runs (`scope: 'merge'`, never a `compares` base run) it also pairs red then green across different trees when the red run's recorded `patch_id` matches that leaf's next merge run's and no completed run that failed the same named unit ended between while a `compares` base run or a run whose sha is an ancestor of the tracked default branch. Each line shows the count, the last time, the check name and the name the red log records: a `(fail)` title, `(unnamed) <script>`, `(script) <script>` from a failed script's `Exited with code` line, `(no test name)` or `(log gone)`. The `(script)`, `(unnamed)`, `(no test name)` and `(log gone)` names count only same-tree. Source: [src/flaky.ts](../../src/flaky.ts).

## Refusals and what to do

| You see                                                                                                                          | What it means                                                                                                                         | What to do                                                                                                                                                                                                   |
| -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `No green <scope> verify receipt for <sha> under the current config; run akrogon verify on this commit`                          | The move needs a receipt for this exact commit and command set.                                                                       | Run `akrogon verify` in the leaf worktree, or `akrogon verify --attempt <id>` at merge. If it is red only from tests already red on the base, run `akrogon verify --known-red`.                              |
| `verify known-red <sha>: fail`                                                                                                   | A head failure is not on the base, a red log holds names the base run's log lacks, or a red log is gone.                              | Treat it as your failure and fix it.                                                                                                                                                                         |
| `Changed test files need a citation:`                                                                                            | A test file was changed, deleted or added (except added fixtures, goldens and snapshots) with no `Test-Change` trailer.               | Add the listed trailer lines to a commit, or an empty commit, on the branch (or cite an approved base cut ledger for deletions).                                                                             |
| `Cut ledger <path> ...`                                                                                                          | A `Test-Change: <glob> ledger:<path> <reason>` trailer named a ledger missing at the branch's merge base or modified on the branch.   | Cite a cut ledger that exists unchanged on the merge base, or cite each deleted test file individually with `Test-Change:`.                                                                                  |
| `ancestor <dir> holds node_modules or package.json`                                                                              | A folder above the checkout could leak packages into checks.                                                                          | Move the checkout or `worktree_root` away from that folder.                                                                                                                                                  |
| `Refusing location: canonical ancestor <dir> holds node_modules or package.json`                                                 | Same problem, found by `akrogon verify` for its fresh checkout.                                                                       | Set `worktree_root` to a folder with nothing like that above it.                                                                                                                                             |
| `missing own node_modules: <path>; set setup in issues/config.yaml to install dependencies in each fresh checkout`               | The checkout has no installed packages.                                                                                               | Set `setup` to your install command.                                                                                                                                                                         |
| `Refusing to run: <NAME> is set`                                                                                                 | One of `NODE_PATH`, `BUN_OPTIONS`, `BUN_INSTALL_CACHE_DIR`, `FFMPEG_BIN`, `CHROME_PATH` or `CDP_BROWSER_BINARY` is set in your shell. | Unset it and run again.                                                                                                                                                                                      |
| `Refusing to run: global bunfig at <file>`                                                                                       | A `.bunfig.toml` in your home or `XDG_CONFIG_HOME` would change test runs.                                                            | Move or delete that file.                                                                                                                                                                                    |
| `Refusing to run a bun test command whose path arguments bun would silently skip:`                                               | A positional argument of `bun test` lacks the `./` or `/` prefix or names nothing relative to the working directory.                  | Write it as the printed `./<path>` form, or write a flag's path value as `--flag=value`.                                                                                                                     |
| `No leaf worktree matches cwd; pass --leaf or --holder`                                                                          | run-check or verify cannot tell which leaf the log belongs to.                                                                        | Run from the leaf worktree, or pass `--leaf <path>` or `--holder <dir>`.                                                                                                                                     |
| `Use --leaf or --holder, not both` and `Use --attempt or --holder, not both`                                                     | Two ways to name the owner were given.                                                                                                | Pass only one.                                                                                                                                                                                               |
| `No merge leaf for attempt: <id>`                                                                                                | No leaf in `merge` holds that attempt.                                                                                                | Check the attempt id in the batch record of the leaf's `state.yaml`.                                                                                                                                         |
| `owner closed: <path>` or `owner closing: <path>`                                                                                | The leaf that would own the log is closed or being closed.                                                                            | Do not keep new output for it.                                                                                                                                                                               |
| `owner gone: <path>; captured output stays in <log>`                                                                             | The leaf closed while the command ran.                                                                                                | Read the output at the named log path.                                                                                                                                                                       |
| `inside run-check run <uuid>`                                                                                                    | `akrogon phase <slug> merged` was called on the owner whose live run-check capture the caller runs inside.          | Run it outside that capture, or after the check exits. Another owner is not refused; it only waits for the captures to finish.                                                                               |
| The refusal naming each abandoned pair's `capture-<name>-<run>-out.log` and `-err.log` paths and the `cleared-<run>.md` to write | A killed run-check left a capture pair in the leaf folder and no live process holds its stdout fd.                                    | Read the pair, run the leaf grant's discovery, cleanup and absence read for that run, then write a non-blank `cleared-<run>.md` beside it; a move to `failed` and operator recovery from `failed` stay open. |
| `no log for recorded path: <path>`                                                                                               | The path does not point into an issue folder, or the log and its archive are gone.                                                    | Copy the path exactly from the `check` or verify line.                                                                                                                                                       |
| `recorded path <path> matches repos: <names>`                                                                                    | Run outside a repository, the path fits more than one registered repository.                                                          | Run `akrogon log` from inside the right repository.                                                                                                                                                          |
| `unreadable archive: <path>` or `no member <name> in <path>`                                                                     | The packed archive is damaged or lacks that log.                                                                                      | The log cannot be read back. Rerun the check if you need the output.                                                                                                                                         |
