# Merged: map (shared across tier-no-github, finish-timings, docs-refresh)

Returns: d6, p6, v5, w1 (key slots/keys/map.b64). Base origin/main 6a0adadb, gh 2.107.0, hc 0.1.23, 2026-12-15.

## tier-no-github

- Cause: the environment given to a tier's core carries the operator's real login; the filing rule is not at fault. [d6 p6 v5 w1]
- Sites: tests/e2e/tier.ts `coreEnv` and the separate copy in tests/e2e/watch-tier.ts. Unit fixture, production code and desktop helpers are out. [d6 p6 v5 w1]
- B1 `GH_TOKEN` at a fixed invalid non-empty value. Covers gh by any path and git's https helper; inherited through env wrappers, a login shell and a systemd user scope. Cost: a call still reaches GitHub and gets 401; an agent can unset it. [d6 p6; v5 and w1 as one part or alternative]
- B2 a refusing gh first on PATH. No network. Cost: a new executable, two wirings and the consults watcher that replaces PATH; this host's git helper is `/usr/bin/gh` by absolute path, so git stays open. [v5 w1; costs d6 p6 v5]
- B3 both, plus an empty config folder, prompts off and an attempt log that fails the tier. [v5]
- B4 an empty `GH_CONFIG_DIR` alone: git helper still returns a working token. [d6 p6 v5 w1]
- L1 one shared core environment in tier.ts used by both tiers. [d6; A: export the existing `coreEnv` and spread it] L2 one line in each copy. [d6]
- The watch core sets no AKROGON_HOME, so a terminal it starts falls back to the real `~/.akrogon`. [v5] The same empty AKROGON_HOME steered #210 to the real repo entry (research u9).
- Kept test: none, the entry is one constant and the tiers are outside `test`. [d6] 
- LESSONS line "Live tier review (2026-12-13)" stays: it asks a reviewer to check nested effects, and ssh and connectors stay open. [d6 v5]
- Proof seen: throwaway core with this environment shape. Without the value gh exit 0 and helper HTTP 200; with it gh 401 and helper HTTP 401. [p6; d6 also through env wrapper, login shell, user scope, with agy login and scopes working]

## finish-timings

- R1 call `wakeRows` at the same point, drop the unused import. [d6 p6 v5 w1]
- R2 lazy full snapshot per repo and pass; stale after this loop's own appends. [v5 w1 as rejected]
- R3 make `readTimings` incremental: larger, six other callers. [d6 as rejected]
- The readers differ only on a valid last line with no newline and on read errors; no supported writer makes the first. [d6 p6 v5 w1]
- Last site: no other reachable per-leaf `readTimings`. [d6 v5 w1]
- Lesson line "Per-leaf timings.jsonl re-reads": N1 stays, the reader is still exported and a new loop could call it [d6; v5 as strict reading]; N2 retires with this diff, the mechanism is removed on every reachable path [w1]; N3 retires with a kept import guard [v5].
- Proof: a line of unknown kind makes `readTimings` warn once per call and `wakeRows` not at all. [v5] Existing seat-reset and timing tests. [d6 v5 w1]

## docs-refresh

- Surface: README.md, docs/ with pictures, descriptions and alt text, and the three AREA.md files. Skills are the source, not the surface. [d6 p6 v5 w1]
- Scope: S1 every verified wrong statement plus missing behaviour that changes what an operator does or where a maintainer looks, once on the owning page [d6 v5 w1]; S2 wrong statements only [d6 v5 as alternative].
- Check: K1 the verified list is the checklist, the reviewer opens each source, existing doc tests stay green, changed pictures are rendered and looked at [d6 p6 v5 w1]; K2 a kept test that every skill has a heading and AREA files stay within 40 lines [v5].
- Writer: agy on the door's list, the door holds the seat, an independent reviewer. [p6 v5 w1]
- Candidate findings, each to be verified by A at its source before the list is final: d6 W1-W55, M1-M17, L1-L7; v5 1-29; w1 D01-D28 (files slots/map-d6.md, map-v5.md, map-w1.md).
- Findings that contradict each other: README.md and guide 12 have no false claim [d6] against missing tools in their lists [v5]; a Claude consultant's connector flags belong in the guide [v5] or are already described [w1].
- Outside the surface: skills that disagree with code or each other (broadcast-issue on who sends, merge-issue on who can stop, implement-issue on who commits). [d6]
- `fix_rounds` in config is read by nothing in src, and two pages and a skill say it bounds repair. [d6]
- The setup lock resolves to one file per worktree, so it may not serialize parallel setups as the guide says. [d6]
- Pitfalls: text tests spread over seven files; AREA files at the 40-line limit; alt text and descriptions drifting from labels; wording that narrates change; this chart's Direct permission written as a rule. [d6 p6 v5 w1]

## A's leaning

tier-no-github B1 + L1, no kept test, no attempt log. finish-timings R1 + N2. docs-refresh S1 + K1. One position among the rest.

## Not carried

- B2 and B3 [v5 w1]: ground: run-check already cuts the bus (A's probe: gh exit 1, no git credential), rescue filing returns before gh when the repo has no GitHub origin (src/rescue-seeds.ts `fileSeeds`), so no path that drops GH_TOKEN reaches the login; a second block adds a file and a PATH rule with no gap to cover.
- Attempt log failing the tier [v5; G2b in w1 as rejected]: ground: the write cannot happen, and a refused filing would fail unrelated runs.
- bwrap around the core [v5 as option]: ground: signpost 2a.
- Git config variables to clear the helper [v5 1b]: ground: B1 already refuses the helper.
- Invalid token in the unit preload [v5 3b]: ground: no agent runs there.
- N3 and K2 [v5]: ground: the keep rule; N3 guards one file of many, K2 counts lines and headings for a one-time miss.
- N1 [d6]: ground: the lesson rule asks for a stop on every reachable path and the previous leaf kept the line only for this site; "reachable elsewhere" names call sites that exist.
- The two `readLog` calls and status.ts [named out by d6 v5 w1]: ground: different file or not per leaf.

## Open questions

- Does exporting one `coreEnv` change a free watch-tier case, since the watch core then also gets AKROGON_HOME?
- Which docs findings survive verification?

## Where positions differ

- tier-no-github: B1 (d6 p6) against a PATH refusal first (w1) against both (v5).
- finish-timings lesson line: stays (d6), retires (w1), retires with a guard (v5).
- docs-refresh: a kept check (v5) against none (d6 w1).

## Rebuttals, 2026-12-15 (map-rebuttal a5, l9, x6; key slots/keys/map-rebuttal.b64)

Accepted corrections:

- The ground "no path that drops GH_TOKEN reaches the login" is false as written [a5 P1, l9 1.1, x6 R3]. The land and verify services drop GH_TOKEN and set the real bus (src/land.ts launch, src/verify.ts launchPass). They call gh only for a leaf with `sources` or a repo with a GitHub destination (`issues_repo` or origin). No tier fixture has either. A command inside run-check that calls akrogon gets the bus back through `credentialEnv` (src/shell.ts). B1 is claimed only for what the core starts by inheritance.
- L1 takes the session name and runtime, not a whole TierSession [l9 1.2, x6 R1]. The watch session's core runtime equals `tierSession(name).runtime` [a5 P2].
- The watch core's missing AKROGON_HOME affects only terminals with no override; both watcher launches and the shim set it [a5 P2, x6 R2].
- finish-timings: N1 wins over N2. The lesson line stays [a5 P3, l9 2.1]. Ground: one-runtime (32634652) kept a lesson line because a future driver could still write the pattern; `readTimings` stays exported, uncached and silent, so R1 is none of the rule's three stops. A changes its leaning.
- finish-timings proof: the unknown-kind warning shows no full read, but not incremental reading. Pair it with one malformed wake row warning once across several finishes in one process, and the existing replay assertion [x6 R4].
- docs-refresh findings to drop or reword:
  - v5 22: the planner freezes the check, the builder builds and measures in implement [a5 P4, x6 R6]. Use w1 D13 and D19.
  - v5 10, 11, 24: not wrong statements. Fix the table in docs/README.md once (v5 9, `prune` is under `## Records and releases`) [a5, x6 R5].
  - v5 8: the init-akrogon part is unproven [a5].
  - v5 1 holds, but `parseRepoConfig` removes the key, not the schema [a5, x6 R7].
  - v5 17: drop the connector-flags clause, commands.md `akrogon seat` already has it [a5, l9, x6].
  - v5 26: only the missing src/deadline.ts and src/scoreboard.ts [a5].
  - w1 D05: under No autopilot the operator answers close or chart [x6 R8].
  - w1 D09, D10, D22 (session part), D23, D24, D28: true but not operator-changing, or owned elsewhere [a5 P5].
  - w1 DQ1 is wrong that the indexes and skills map are correct: reference-index says ten skills, skills.md lacks two, skills/AREA.md lacks four [l9 3.1].
  - d6 W13: only the "prints one line" sentence and the picture's description are wrong [l9 3.2].
  - d6 W16: optional, not wrong [l9 3.4].
  - d6 W33: keep the true rule, correct only already-merged or closed blockers and queued capacity waiters [l9 3.3].
  - d6 W37: a matching waiting run the caller's scope owns [x6 R10].
  - d6 W46: drop, the entry already names one reviewer [x6 R9].
- Different mechanisms to file from the docs-refresh chart after a check at source: the setup lock path is per worktree (src/next.ts), and `fix_rounds` has no reader in src [l9 3.5]. The pages state today's behaviour meanwhile.

Standing dissent: l9 1.1 asks for a refusing gh on PATH beside the token. Dropped in tier-no-github/forks/block.md `## Taken`.
