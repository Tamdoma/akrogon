# Intake: issues-retention

## Scope

Reduce the disk and Git growth caused by resolved issue records (`issues/closed`, `issues/chart`, run logs and captures) in akrogon and its consumer repos, including a periodically run way to cut retained records to a recent window. Destination to be set after the map.

## Provenance

- Operator: door message 2026-12-05, t57w

## Source: operator 2026-12-05

One problem that I have with Akrogon and all of the consumer repos, like for example the framework, which you have to look up, is how much file size it leaves when the issues are still in there and all of the files that are in the issues. I'm talking specifically about the issues that have been resolved. We cannot keep this up. This is like gigabytes of data that I don't know how useful it is concerning that the Git keeps most of the history, anyways. It's also the Git size. Look at the Git size of the framework and Akrogon. It's just going up and up and up all the time. I just want to make sure that this Git doesn't get copied over to consumer repos. And I need like a skill that would cut it down to last two or three months when I run it periodically, something like that. I'm not sure yet, but we need to deal with redundancy files that are being left behind, which is driving me crazy. Spawn the following slot consultants: Claude Fable 5.2 High Effort, AGY Neon Extra High, and PyHarness GPT 6.2 Astra High. Semi-autopilot mode.

## Source: operator 2026-12-05 (second message)

Okay, so this is probably an issue inside of the Akrogon itself because you can rename them just a tad bit differently to make them unique. Make this a part of the Akrogon process so this error doesn't happen anymore and relaunch the consultants. Surgical change minimum.

## Agent findings

Measured 2026-12-05 by A:

- akrogon: `.git` 134M (pack 92 MiB); blobs under `issues/` across all history 96.8 of 105.7 MiB blobs (about 92%). `issues/` on disk 237M (`chart` 134M, `closed` 95M); tracked bytes today 12.3 MB. Largest: `issues/closed/token-spend/lean-exchange` 40M (run captures with nested scratch `.git`), `issues/chart/herdr-panels/direct` 45M (PNG screenshots), `issues/timings.jsonl` 6.3M.
- framework (`/home/ivan/Work/infra/tamdoma/framework`): `.git` 1.1G (pack 740 MiB); blobs under `issues/` 519 of 740 MiB (about 70%). `issues/` on disk 593M (`closed` 336M, `chart` 113M, `open` 97M); tracked bytes today 64 MB. `issues/timings.jsonl` 37M; closed leaves hold zips, live-capture JSON and multi-MB check logs.
- Gitignored files under `issues/` (mostly `.log`): akrogon 35 MiB, framework 76 MiB. 16 nested `.git` folders under akrogon `issues/`.
- Releases: `~/.akrogon/releases/<sha>` is `git archive` of the tracked tree (docs/reference/releases-and-updates.md:11) and `.gitattributes` has `/issues export-ignore`, so akrogon's `issues/` and `.git` already never reach a release. Consumer repos hold only their own `issues/`.

Correction 2026-12-05 (B, C; checked by A with `git ls-tree -r -l HEAD issues`): tracked `issues/` at HEAD is 172.7 MiB (akrogon) and 439.2 MiB (framework), not 12.3 MB and 64 MB; A's earlier sum took only the last `du` batch total. Most on-disk size is tracked.

Correction 2026-12-05 (C; checked by A): framework's history does reach consumer repos. framework `release-build.ts:114` makes each release commit with `-p refSha` (main) as a parent, so the release branch's ancestry holds all of main's `issues/` history; `run-factory-update.ts:637` fetches with `--unshallow`. `/home/ivan/Work/infra/tamdoma/website/.git` is 713M, about 469 MiB of it framework `issues/` blobs (C's measure). The akrogon release statement above stays true for akrogon only.

Further (B, C, D, not yet checked by A): `evidence.tar.zst` from `akrogon pack` is about 240 MiB (46%) of framework's `issues/` pack; nothing in either repo is older than 90 days today; closed folders are read by `blocked-by` waking, slug reservation, parked restore and status (src/turn.ts, src/state.ts, src/next.ts, src/park.ts, src/status.ts); `~/.akrogon` holds about 37 GiB (worktrees 18G, 41 scratch dirs 19G); framework had one history trim on 2026-04-20 and regrew to 1.1G.

Door fix 2026-12-05 (operator's second message): consultant names were `<prefix>-slot-<x>`, so a second door on one repo hit hc `name_taken`. Commit a13cde79 names them `<prefix>-slot-<x>-<door address>`; tests/door-exchange.test.ts and seat tests passed (78 pass, logs under direct/); deployed a13cde797eac; B, C, D started as ak-slot-{b,c,d}-t57w.
