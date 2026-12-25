# Design: setup-failure-drop

## Binding decisions, verbatim

From issues/chart/stalled-next-pass/forks/signposts.md `## Taken` (A's picks, not operator words, Full autopilot, 2026-12-24):

- Q1: a. The operator's order. Avoids the trap of a faster pass that skips owed work. Rejected b.
- Q2: a. Avoids the trap of a cache that hides the repeat and serves old state. Rejected b.
- Q3: a. Avoids the trap of one more rule on top of a contradiction. Rejected b.
- Q4: a. The harm that happens today goes first. Rejected b.

Where Q1 a: no lost work and no wrong decision, then the fewest moving parts, then time to the next prompt. Q2 a: remove the repeated or wrong step itself, and add a cache, state, check or step only when removal cannot reach the fault. Q3 and Q4 concern the skill texts and the order of the session's charts, so they do not bind this leaf.

From issues/chart/harden-setup-drop/forks/setup-failure.md `## Taken`:

A's picks (full autopilot), 2026-12-24:
- Q1: O1. Signpost 2a, remove the wrong step itself. Rejected O2 (the leaf hangs on a setup that keeps failing) and O3 (reaches one of the errors).
- Q2: O1. Signposts 1a and 2a. Rejected O2 (loses the visit) and O3 (a killed setup would leave a dirty worktree that stops the landing).
- Q3: O1. Evidence: the same file is written, and signpost 1a (fewest moving parts). Rejected O2.
- Q4: O1. Standing value simplicity.

Binding for the leaf:
- Only a failure of the setup step drops D with the reason `seat D worktree setup failed: <message>`.
- Any other error of `allocate` is printed and handled as in every other phase: a pass that dispatches the leaf itself exits nonzero, and a follow-up dispatch after a landing step keeps the exit code of its command, as today. A recorded D, its commits and its files stay.
- On the pass that starts D, such an error takes the start note back, so a later dispatch starts D.
- Outside a `harden` visit the setup step throws the same error as today.
- A failed start, a lost terminal, silent turns and the time limit keep dropping D as today.

Where Q1 O1: in a `harden` visit the setup step throws its own error class with the same message, and `dispatchLeaf` drops D for that class alone. O2 was to rethrow whenever a D is recorded, O3 to take the second seat read out of `allocate`. Q2 O1: take the start note back as the busy path does, through one shared helper, and rethrow. O2 was to keep the note, O3 to write the note after `allocate`. Q3, an error after setup has run and before D is recorded: O1 is no extra handling, O2 was to track whether setup ran. Q4 O1: one standalone leaf.

/home/ivan/.akrogon/releases/cf1a567cf2d559de870903f860c4842e9437a4df/skills/chart-issues/assets/standing-design.md

Interpretation for this leaf: every criterion is mechanical and local, so a recorded run in a temporary repo with the helpers in tests/helpers.ts and tests/hc-fixture.ts proves it, red on the base for criteria 1, 2 and 3 and green after. Criteria 4 and 5 hold on the base too and are run to show they still do. A fixed bug adds no kept test by default. The plan decides whether criterion 1 earns one under the keep rule. No paid or live run.

## Leaf architecture

- Owned surface: src/next.ts, namely the setup step in `ensureWorktree` and the block around `allocate` in `dispatchLeaf` with its busy path.
- Shape that worked in the charting trial (issues/chart/harden-setup-drop/direct/trial-next.diff in the registered checkout, a local reference, not a contract): the catch of the setup step throws a `WorktreeSetupError` with the original message when the leaf is in `harden`, and the original error in every other phase. One helper in `dispatchLeaf` removes `harden.started` when the leaf is in `harden` and no D is recorded. The busy path uses it in place of its own copy, and the catch around `allocate` uses it before it rethrows.
- The setup step is everything inside its existing `try`: marker, lock path, the command, the own-modules check. A failure of any of these is a failed setup.
- What relies on the start note `harden.started`: `dispatchLeaf` drops D when the note is there and no D is recorded, and `dropSeatD` in src/phase.ts resets the worktree only when it is there. The note is still written before `allocate`, so a pass killed inside setup is cleaned up as today. `dropSeatD` does not change.
- After setup only two writes of the leaf's `state.yaml` and a repeated `ensureLeafTemp` follow in `allocate`. Taking the note back writes the same file. When that file cannot be written the note stays, and the next pass drops D and cleans the worktree. Stated limit: a write that fails and then works at once, in a repo whose setup leaves files Git does not ignore, ends in a drop that leaves those files.
- Other callers of `allocate`: `seatCommand` (`akrogon seat`, which refuses a leaf in `harden`) and `broadcastPass` (a merged leaf). An error in `seatCommand` reaches the CLI uncaught and is printed whole, with its cause, so a wrapped error would print the failure twice. That is why the original error stays outside `harden`.
- Exit code: `nextCommand` sets it from its own invocation. When the merge turn moves the leaf into `harden`, `phaseWake` makes the first dispatch with an invocation of its own, so an error there is printed and the command still exits 0, as for every follow-up dispatch. That stays.
- One command can dispatch the leaf twice, for example `next --all` with an open merged prerequisite. After a failed first dispatch the second one may start D at once. That is fine: D starts once and gets one prompt. This leaf does not depend on one-visit-per-leaf, which removes the second dispatch.
- Outside this leaf: a failed start of D (`start` in `dispatchSlot`), a lost terminal, an hc error status, silent turns and the time limit drop D as the harden contract says. The dispatch traversal (`sweep`, `resumeRepos`, `unmergedDeps`) belongs to leaf one-visit-per-leaf. The docs pages on `harden` belong to leaf harden-pages, and a failed setup still drops D, so they need no change from here.
- Dependencies: none. The harden step is on main at cf1a567c.
- Making the failures: the charting fixture is issues/chart/harden-setup-drop/direct/harden-failures.ts.txt in the registered checkout. It puts an `hc` wrapper in front of the test shim that fails the nth `terminal.list` call for the leaf in one pass (the second is the read inside `allocate`, the third when the leaf enters `harden` in the same command), holds D's turn open with a fifo, and removes `.env` from the registered checkout's `.gitignore` for criterion 2.
