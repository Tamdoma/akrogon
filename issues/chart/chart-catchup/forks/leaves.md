# How is it split, and who writes the docs?

## Question

Research: better-than-training · docs/reference/config.md `## Which seat wins`, skills/implement-issue/SKILL.md (slot A builds alone with read-only helpers), 2026-12-17 · a seat is set per issue, and a helper agent may not write in a leaf · an agy writer needs to be slot A of its own issue.

- a: two plain issues. The skill first, then the docs with slot A on agy Neon high. Cost: a second review and its own completion message.
- b: one leaf with the docs inside. Cost: the normal builder writes the docs, not agy.

### Carries

Operator: "inside of the handoff, we need to update the documentation (agy neon high subagent can do it), so make sure this is accounted for in the leaves." Operator: "Simplicity, clarity, elegance, adherance to the akrogon factor.y".

## Findings

slots/merged/map.md F9 and `## After rebuttals`. Standing dissent: map-rebuttal q8 wants b.

## Charting proofs

- 2026-12-17: `agy models` lists `gemini-4-neon-high`. Identity: the logged-in agy account. Limits: shows the sign-in and the model, not a writing run.
- 2026-12-17: `git clone --shared` of framework at 09af4f928940bd6f870c4602ec39e1786eed98ba into scratch, registered in a separate `AKROGON_HOME`: `akrogon config` names the copy and `akrogon status --charts` lists `emdash-start-flakes`, `lean-walk-control` and `lean-removals` as charting. Limits: file times reset, files not committed are missing.
- Paid probe, budget one session of at most 170 s, reason: smallest run that shows a headless session works in that copy. `akrogon run-check --holder <chart>/direct --name headless-probe -- timeout 170 env -C <copy> AKROGON_HOME=<home> claude -p ... --model claude-haiku-5-5`, exit 0, read the chart and reported no map. Nothing changed in the copy. Limits: that session's `akrogon status` failed on a prefix the door had mistyped. The same command passed after the fix, outside the session.

## Taken

A's pick, 2026-12-17: a. Issue `revisit-issues` with leaf `revisit-skill`, then issue `revisit-guide` with leaf `revisit-docs`, `blocked-by: [revisit-skill]`, slot A agy gemini-4-neon high. No epic. Rejected b: the operator named agy for the docs.

Addition 2026-12-17, A's pick: docs/reference/where-things-go.md `## When code changes` asks for docs in the same change as the skill. The operator named agy for the docs, so `revisit-docs` carries them and starts when `revisit-skill` lands. Until then the docs do not mention the skill.

Further proofs, 2026-12-17, identity: the logged-in claude account and local user:

- Paid probe, budget two turns of at most 200 s together, reason: shows that a reply reaches the same session. `claude -p ... --session-id <id>` then `claude -p 'yes' --resume <id>` under `akrogon run-check --name two-turn-probe`, exit 0: the second turn acted on the first turn's question. Limits: framework's own hook refused the write in the copy, so runs that write need a small repo of their own. `HC_TERMINAL_ID` is empty inside a checked run unless the command sets it.
- `akrogon run-check --name hc-in-check -- env HC_TERMINAL_ID=t65r sh -c '... bun skills/chart-issues/scripts/transcript.ts t65r'`, exit 0: the lookup printed this tab's conversation path. A plain `hc get t65r` in the same run answered `not_found`, so a live check inside a checked run goes through transcript.ts.

Proofs after leaf review, 2026-12-17, identity: the logged-in claude account and local user, scratch repos deleted at handoff:

- Paid probe, budget one session of at most 170 s, reason: the review found no proof that a checked headless session can write. In a small repo registered under the name `akrogon` in its own `AKROGON_HOME`: `akrogon run-check --name write-probe -- timeout 170 env -C <repo> AKROGON_HOME=<home> HC_TERMINAL_ID=<tab> HC_SESSION=<session> claude -p ... --permission-mode acceptEdits --allowedTools "Bash(akrogon status:*)" "Bash(hc get:*)" "Bash(bun:*)" Read Edit`, exit 0: the line was written and `hc get` found the live tab. Limits: `akrogon status` failed there because the repo's config lacked `grounding: none`.
- Free repeat with `grounding: none`: `akrogon status --charts` lists the chart as closed, and `transcript.ts` prints this tab's conversation path from inside a checked run. Limits: the lookup needs a repo name that has a live space, hence the name `akrogon`.
- A bare shared clone of framework with `main` set to 09af4f928940bd6f870c4602ec39e1786eed98ba as the origin of the working copy: after `git fetch`, `origin/main` stays at that commit. Limits: files Git does not track, such as consultant returns, are missing.

Correction, operator, 2026-12-17, binding over the split above: "No wait, we're not doing the revisit-docs skill. This is not what I asked for. I asked you to do this this time after the revisit-skill has been implemented."

There is one leaf, `revisit-skill`. Issue `revisit-guide` with leaf `revisit-docs` was removed before it started. The door updates the docs itself with an agy gemini-4-neon high subagent after `revisit-skill` lands. The emitted `revisit-skill` contract still names `revisit-docs`. What it asks there is unchanged: no `docs/` edit in that leaf.

What the docs update covers, true to the merged skill text:

- docs/reference/skills.md: a `revisit-issues` entry in the shape of its neighbours, and `skills/chart-check.md` in the paragraph on shared rule files.
- docs/guide/04-a-charting-session.md: coming back after a few days, what to type, what comes back, what each reply does, one short example with `client-portal`. The `Checked:` line in the list of chart records.
- docs/guide/05-signposts.md: the sentence that a resumed chart always takes new signposts.
- docs/guide/06-charting-mode.md: the two new cases that wait for the operator. That page and docs/reference/words.md: the agent no longer answers every fork without exception.
- docs/README.md table of other tools, docs/reference/limits.md list of skills only the operator starts, docs/reference-index.md without a number of workflows.
- House rules: docs/reference/where-things-go.md. No new page, no picture change.
