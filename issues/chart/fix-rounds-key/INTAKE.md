# Intake: fix-rounds-key

## Scope

The repo config offers no repair-round limit that does not exist. One of two charts of this door session (leftover-core, fix-rounds-key).

## Provenance

- GitHub: Tamdoma/akrogon#216
- Operator: door t65r, 2026-12-15

## Source: Tamdoma/akrogon#216

# fix_rounds in issues/config.yaml is accepted and has a default, but nothing reads it, while init-akrogon says it bounds leaf repair rounds

Source: Tamdoma/akrogon#216
URL: https://github.com/Tamdoma/akrogon/issues/216

Origin repo: Tamdoma/akrogon

Unverified intake.

## Observation

`issues/config.yaml` accepts `fix_rounds` (positive integer, default 3) and `akrogon config` and the init proposal carry it, but no code in `src/` reads the configured value. A leaf's repair rounds are not limited by it. The `init-akrogon` skill writes the key into its proposal with the comment `# bounds leaf repair rounds`.

## Location

`src/config.ts` (`repoSchema`, key `fix_rounds`), `skills/init-akrogon/SKILL.md` (config template)

## Reproduction

`grep -rn fix_rounds src` at 24f5c2b6: the config key appears only in the schema. Every other match is the separate counter `state.fix_rounds` in a leaf's `state.yaml`.

## Expected behavior

The setting does what the setup skill says, or it is not offered.

## Urgency

Low. A person who sets it expects a limit that does not exist. No leaf was observed to go wrong because of it. No workaround is needed for normal runs.

## Suspected cause

Supported hypothesis: commit 57e6523c ("phase: remove fix-round cap so check.fix commits as computed") removed the only reader and left the config key, its default and the setup skill's comment.
View: agent.
Files read: src/config.ts, src/phase.ts, src/init.ts, skills/init-akrogon/SKILL.md, the commit title of 57e6523c.
Not inspected: whether a consumer repository's own tooling reads the key from `akrogon config` output, which would disprove "nothing reads it".
Related reports: Tamdoma/akrogon#72 and Tamdoma/akrogon#85 and Tamdoma/akrogon#82 (closed, about the cap itself). Searched Tamdoma/akrogon, all states, "fix_rounds" limit 6, and this account's reports since 2026-12-13 limit 20.

## Source: operator 2026-12-15

"chart them on autopilot. Use only slot b consultant, delete the rest."

Earlier in the same door session, on the two issues before these: "We need to fix the 2 Issues that just came in use the same consultants and do it on full autopilot mode."

## Agent findings

Inspected 2026-12-15 at 2bfbb594 (the remote default-branch head):

- The key is live only in `repoSchema` (src/config.ts); `akrogon config` prints `fix_rounds: 12` in this repo and `fix_rounds: 3` outside any repo.
- The report's uninspected point: `git grep fix_rounds` outside `issues/` in the 12 other registered repos finds nothing, so no tracked consumer code reads the key. All 13 registered config files hold it.
- `initialize` (src/init.ts) and `readRepo` both read through `parseRepoConfig`, which already drops `rebuttal` and `implement`.
