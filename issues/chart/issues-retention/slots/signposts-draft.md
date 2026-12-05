# Signposts draft (A), issues-retention

Each question: options, recommendation, what it steers.

S1 · What comes first? a) stop new growth at the source: bulky run output (logs, captures, screenshots, nested scratch repos, zips) stops entering tracked `issues/` (rec: growth keeps compounding until this lands). b) shrink what is already there first. Steers: leaf order, which leaf is the first prerequisite.

S2 · May the cleanup rewrite Git history? a) never: only current files are removed, history keeps them, `.git` stays at today's size and grows slowly once S1a lands. b) yes, at a quiet moment with the operator's approval each time: old `issues/` paths are removed from all history and force-pushed; `.git` shrinks (framework about 500 of 740 MiB), every clone, worktree and open branch must be re-made (rec: only rewriting shrinks `.git`, which the operator named). c) one rewrite now, never again. Steers: whether a force-push grant, backup and quiet-moment rule exist at all.

S3 · What survives past the window? a) nothing: the whole closed leaf or chart folder is deleted; Git history (or the S2 backup) is the archive (rec: simplest, removes the problem class). b) a small text core per closed leaf (brief, design, report) stays forever; bulky evidence goes. Steers: which skills that read old records (mine-issues, lessons history links, chart-usage) need changes.

S4 · How long is the window? a) 90 days (rec: operator said two or three months). b) 60 days. c) last N closed items. Steers: cut rule.

S5 · Who runs the cut? a) the operator runs one command or skill when they choose (rec: operator's words "when I run it periodically"). b) automatic on every close or merge. Steers: command vs lifecycle hook.

S6 · Which repos? a) every registered repo in one run (rec). b) akrogon and framework only. Steers: config and per-repo safety checks.

S7 · Append-only logs (`timings.jsonl` 37M in framework, `verify-runs.jsonl`, `log.jsonl`)? a) trim to the same window (rec, if budget sizing only needs recent rows). b) keep whole. Steers: lifecycle budget sizing that reads `timings.jsonl`.

Fact for the account, not a question: akrogon's `issues/` and `.git` never reach a release or a consumer (`.gitattributes` `/issues export-ignore`; releases are `git archive`). Consumers hold only their own `issues/`.

Needs sheet draft: N1 force-push approval per repo (only with S2b/c); N2 GitHub permission to force-push default branch of Tamdoma/akrogon and Tamdoma/tamdoma-framework (door can read); N3 `git-filter-repo` install (not installed; system package); N4 backup location for a pre-rewrite mirror; N5 GitHub keeps old objects reachable from PR refs until GitHub support runs GC (human-only request, optional).
