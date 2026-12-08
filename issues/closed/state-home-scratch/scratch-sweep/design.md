# Design: scratch-sweep

## Binding decisions, verbatim

### Seed decision (forks/seed-decision.md `## Taken`, Tamdoma/akrogon#199)

#### Operator decision (Ivan Juras, 2026-12-07)

- No leftovers: scratch a seat creates is removed once nothing works on it, the same principle as Tamdoma/akrogon#195.
- c-akrogon charts the solution on full autopilot with its consultants and runs `akrogon next` after the chart is done.

seed decision from Tamdoma/akrogon#199, taken at import on 2026-12-07, not asked, decided by ivanjuras

### Signposts (forks/signposts.md `## Taken`, A's picks under full autopilot, 2026-12-07)


A's picks under full autopilot, 2026-12-07: 1a 2a 3a 4a 5a 6a. Not operator words.

Traps each taken route was shown to avoid:
- 1a: the suite growing with every change. Recorded run by default for goals and fixed bugs; a kept case needs a reason and no existing catcher; a full replacement deletes the old case. Accepted cost: an old goal with no kept test can break later without going red.
- 2a: a counter that cannot judge worth. Planner decides and records the reason; reviewer reads it; a reasonless case is a Fix. No new code.
- 3a: a label anyone can attach. Shared rule in every repo; the reason answers "what later change could pass green while a user gets a wrong result, and which kept test would miss it"; kinds are examples; repo docs may add kinds.
- 4a: losing the only check of seat delivery. Existing tests untouched ("o1" holds); slow cases and timeout recorded only.
- 5a: the false-green fix waiting on a rule change. run-check-truth first, then test-keep-reason, `akrogon next` after each; no two open leaves edit one file.
- 6a: paying to prove text a reviewer can read. $0; #197 closes on merge; a dated git count after the next 10 leaves.

What the session prioritizes and gives up: it fixes run-check's false results first, then stops new tests piling up in every repo with a reviewer-judged reason and no counter, for $0. It gives up cutting akrogon's existing tests and a paid proof that seats follow the new text.

Needs: none.

### Cleanup (forks/cleanup.md `## Taken`)


A's pick under full autopilot, 2026-12-07: 1a 2a 3a 4a 5a. Not operator words.

Decided by: the seed decision ("scratch a seat creates is removed once nothing works on it", forks/seed-decision.md), B's measurement that a host-wide busy guard rarely opens on this host (map-rebuttal-B.md R2), and the pi session evidence that the rule text failed twice.

Binding shape (version 3, after the final-shape check and the leaf review): slots/final-shape.md items 1 to 6 verbatim.

Correction 2026-12-07 (leaf review, A under full autopilot): "never opens" read "rarely opens" per B's stricter estimate (slots/leaf-review-B.md V5); the pick stands.

Rejected: 1b (text only; copies pile up again, against the seed decision), 2b (rarely opens on this host), 2c (removes live copies), 3b (deletes the operator's files), changing prune (forces a wait on run-check-stdin-and-leftovers), 5b (leaves the planner path, where the bad destination was first written, without the rule).

Standing dissent: D on 1a: a name prefix does not prove a seat made the folder, and a deletion needs authority at creation (map-rebuttal-D.md H1, H2).

### Binding shape (slots/final-shape.md, version 3), items 1 to 6 verbatim

#### H1 mechanism

1. `reconcileHost` (src/reconcile.ts, run at the end of every `akrogon next` from src/next.ts, which passes it the registered-repo `unknown` flag [fc: D F3]) removes directories named `scratch-*` directly under the state home once nothing works on them, under item 2's guard, and keeps each one it does not remove in `reconcile-host.json` with a reason, so `akrogon leftovers` lists it (no change to src/leftovers.ts: the reasons are outside `unitInUse`). It reads the state home first; when no `scratch-*` directory exists the sweep adds no pane read or `/proc` scan of its own, and the pass's other duties run as today [corr: C H2; fc: D F5]. Each keep reason uses none of the strings `akrogon leftovers` hides (`own slice`, `live run record`, `live tab`, `unfinished leaf` in src/leftovers.ts `unitInUse`) [fc: B P3].
   - Rejected: text only with no removal (D; the seed decision says "is removed", and the rule sentence already failed one day after it landed, B), write refusal (not available), phase refusal, owner file, age bound.

#### H2 guard

2. A `scratch-*` directory F is kept, with its reason, while any of these holds; otherwise it is removed through the existing `dropPath`. F's time is its ctime: no copy tool can set it back and it is never earlier than F's creation (`cp -a`, `rsync -a` and `tar -x` keep an old mtime, probed by B and C on this host) [fc: B P1, C 1]. This is a possible-maker test, not a last-use test [fc: D F1].
   - fail-safe: the pane list or loaded-slice list is unavailable, a registered repo could not be read (the `unknown` flag `registeredRepos` already computes, passed into the host pass), or a repo's leaf inventory has failures or unreadable entries [fc: C 3, D F3];
   - an unfinished lifecycle leaf, in any repo registered in this home, that has a live seat (a live tab, or a loaded slice holding a process) and whose work started before F's ctime: its start is its first `visit_start` row in that repo's issues/timings.jsonl, an existing wall-clock record, so phase moves and seat restarts inside the leaf keep the leaf's start; no start found or a tie keeps F [corr: B R2; fc: B P2, C 2, D F2];
   - any unfinished Direct leaf in this home (it has no tab, and no `visit_start` before its first move, so the door's work before that move has no start; the repo pass keeps its temp for the same reason) [fc: B P4, C 2; lr: B V2, D F4];
   - a live run record whose `since` precedes F's ctime; a tie keeps F, as for a leaf [corr: B R2; fc: C 2; lr: D F5];
   - a pane, process (cwd or open file) or owner record is inside F (`dropPath`'s own checks); a filesystem error while inspecting F (for example `ownerKeeps` reading an unreadable child) keeps F with that error and the sweep goes on to the next candidate, with no chmod [fc: D F4].
   Cost, stated in the design: a session akrogon does not track (a chart door, a consultant, a standalone run) that uses a state-home scratch can lose it at a pass, and so can a held run started after F's ctime by a seat that has since ended [fc: B smaller]; the next command fails loudly. The rule already forbids the state home. Rejected: a host-wide busy guard (B R2: it rarely opens on this host, about 45 quiet minutes in 25 short gaps of the 965 after the trim leaf merged, so the folders would wait for a pass to land in a short gap) [lr: B V5]; a cwd/fd scan alone (the maker's shell stays in its worktree between commands, C); F's mtime (backdated by copies) [fc]; a pane process start or terminal creation time (no wall-clock reader exists, B P2, C 2).

#### H3 entries and home

3. Only directories named `scratch-*` directly under `homePath()` (`AKROGON_HOME` or `~/.akrogon`), never `globalHome()`, which can return the tool checkout [corr: B R1]. A symlink inside is unlinked, never followed; its target stays. A failed delete stays kept as `delete failed: ...` (`dropPath`); no chmod fallback [corr: D H3]. Other entries in the state home and any other home are untouched.

#### H4 prune

4. src/prune.ts, its tests and the docs/reference/commands.md prune row stay unchanged (B withdrew removal; C, D). The leaf owns src/reconcile.ts, src/next.ts (the host-pass call) and skills/lifecycle-rules.md, none owned by an open leaf, so it has no `blocked-by` [fc: D F3].

#### H5 text

5. One sentence in skills/lifecycle-rules.md `## Kept command output` (no new section, so "The six rules below" and each skill's pointer stay true) [corr: B R3]: scratch, repo copies and fan-out destinations go under the seat's own `$TMPDIR` (its leaf temp), written out by the seat's shell before a run-check starts, since a checked command's `$TMPDIR` ends with its run; a path named in an earlier plan, verdict or record is never a destination [corr: C H5, D H5].

#### Done-criteria (door's)

6. (a) In one `akrogon next` pass of the leaf's own entry on a fixture state home, with a live seat of an unfinished lifecycle leaf whose first `visit_start` falls between the ctimes of two `scratch-*` folders, no unfinished Direct leaf, no live run and no process or pane using either folder: the older folder (ctime before that start), holding a symlink to an outside folder, is removed, and the outside folder and its files stay; the newer folder, made with `cp -a` after that start so its mtime precedes the start and its ctime follows it, stays and `akrogon leftovers` names it with its reason (red before on the installed release: the older folder stays) [fc: B P1, C 1; lr: C 1A, C 1B, D F3, D F4]. (b) A removable folder instead stays, and `akrogon leftovers` names it with its reason, when an unfinished Direct leaf exists, when a process has its cwd inside, when the pane list is unavailable, and when a registered repo cannot be read (leftovers run from a healthy registered fixture checkout, since outside one `leftoversCommand` reads every registered repo and the unreadable one throws); and a candidate with an unreadable child is kept with its error while a removable sibling `scratch-*` in the same pass is removed [fc: D F3, F4; lr: D F2]. (c) A directory not named `scratch-*` in the state home, and a `scratch-*` folder in another home, stay after a pass that removes an eligible folder [lr: D F3]. Proof: recorded runs the leaf makes with a fixture home, never the real `~/.akrogon`: a throwaway test file outside the worktree that imports the worktree's test helpers by absolute path, run from the worktree through `akrogon run-check -- bun test <absolute path>`, red first against the installed entry; each run pins `HOME`, `AKROGON_HOME` with its own valid config, both temp roots and the fixture hc and systemd views (tests/helpers.ts fixture environment), since the host pass also reads `homedir()/.akrogon` and the temp roots [lr: B V1, D F1]; the planner decides kept cases under signpost 1a (the live-seat keep is a data-loss boundary). (d) The lifecycle-rules sentence: the reviewing seat's reading, recorded in review-B.md.

#### Recorded only

- D's standing dissent on H1: a prefix does not prove a seat made the folder; a person's own `~/.akrogon/scratch-*` folder would be removed. A: the seed decision makes seat scratch removable; `scratch-*` under akrogon's state home is the name prune already labels seat scratch; both incidents used it.
- D H2: a seat of a second home that uses the default home's scratch is invisible to this guard; no second home exists on this host (B R1).
- Recorded-only items of map-merged.md stand.

### Exclusions

- Signpost 5a and binding item 4: run-check-stdin-and-leftovers owns docs/reference/commands.md, src/AREA.md and learnings/LESSONS.md; keep-reason-rule owns skills/chart-issues/assets/standing-design.md, the plan, implement and check seat skills, skills/AREA.md and docs/guide/09-lifecycle.md. This leaf edits none of them.
- src/prune.ts and its tests (binding item 4).
- src/leftovers.ts (binding item 1: the keep reasons sit outside `unitInUse`).
- Other `~/.akrogon` entries, `/tmp` files, framework text naming `~/.akrogon/scratch-hgta-<unit>`, git worktree registrations (map-merged.md `## Recorded only`).

/home/ivan/.claude/skills/chart-issues/assets/standing-design.md (release dab61187 at handoff). Interpretation for this leaf: criteria 1 to 3 change a product command, so their first proof form is a recorded run the leaf makes, red first on the installed release and quoted in the leaf's records. Its form is binding item 6's: a throwaway test file outside the worktree that imports the worktree's test helpers by absolute path, run through `akrogon run-check`, with `HOME`, `AKROGON_HOME`, both temp roots and the hc and systemd views pinned to fixtures (lr: B V1, D F1). The installed standing-design names only build, boot and browser runs as recorded runs; keep-reason-rule widens that, and this design states the form so the leaf does not wait on it. A kept test joins the suite only with a stated keep reason and no existing catcher (signpost 1a); the planner decides, and the live-seat keep is the case most likely to need one. Criterion 4 is text: the reviewing seat (B, AGY Neon at high per ISSUE.md `slots`) decides on the diff and records its reading in review-B.md. No paid session (signpost 6a). No proof touches the real `~/.akrogon`.

## Leaf architecture

Owned surfaces: src/reconcile.ts (the host pass), src/next.ts (the host-pass call), skills/lifecycle-rules.md (one sentence). Tests only under signpost 1a with a keep reason.

Consumers and code facts at main dab61187, each read by door A:
- `reconcileHost(repos, acting, live, panesOnce, panesForRepo)` in src/reconcile.ts is called once at the end of `akrogon next` (src/next.ts, `await reconcileHost(registeredRepos(readGlobal(), invocation).repos, ...)`), which today drops `registeredRepos`'s `unknown` flag. The leaf passes it in. Its pane list is read lazily (`livePanes`), so a pass with no `scratch-*` candidate adds no pane read (binding item 1).
- `dropPath` (src/reconcile.ts) refuses when panes are unavailable, a live pane or a process (`procTargets`: cwd and open targets) is inside, or `ownerKeeps` returns a keep; it removes with `rmSync`, which unlinks a symlink and does not follow it, and keeps a failure as `delete failed: ...`. `ownerKeeps` reads children and can throw on an unreadable child: binding item 2's last bullet catches that per candidate.
- `reconcile-host.json` lives under `globalHome()` (`hostReportPath`); the candidates are read under `homePath()` (src/config.ts: `globalHome()` returns the tool checkout when the home has no config.yaml). Both are fine: the report path is unchanged.
- `akrogon leftovers` (src/leftovers.ts) prints host keeps except the `unitInUse` reasons `own slice`, `live run record`, `live tab`, `unfinished leaf`; the new reasons use none of these strings. Run outside a registered checkout, `leftoversCommand` reads every registered repo first, so an unreadable registration throws there before the host keeps print; from a healthy registered checkout they print (lr: D F2).
- A leaf's first `visit_start` row is in its repo's issues/timings.jsonl (written by src/next.ts on first dispatch and by src/phase.ts on each move, Direct leaves included (lr: B V2); `TimingEvent` in src/timing.ts). Its time is the row's `ts` (ISO wall-clock, src/timing.ts `stamp`).
- `liveRuns` and `RunRecord.since` (src/admission.ts, ISO with milliseconds) give each live run's start.
- The host pass also reads `homedir()/.akrogon/worktrees`, retired locks under `homedir()/.akrogon` and the temp roots, so a fixture `AKROGON_HOME` alone does not isolate a run (lr: D F1). tests/store-sweep-safety.test.ts already runs `next --all` under a fixture home with a staged terminal list and reads `reconcile-host.json` (lr: B).
- `akrogon prune` `stateHomeEntries` (src/prune.ts) keeps listing `$HOME/.akrogon/scratch-*`; after this leaf such a folder is normally gone by the next pass.
- skills/lifecycle-rules.md `## Kept command output`: tests/run-units.test.ts reads six strings from it; one added sentence breaks none. tests/docs-em-dash.test.ts refuses the retired phrases in tracked skills markdown.

Open for the plan: the code shape inside `reconcileHost`, the keep reason wording, how the fixture states are staged inside the throwaway file, and the sentence's exact wording.
