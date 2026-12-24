# Merged: signposts-research

Skipped batch (one consultant return, no relabelling): seat B, address t6ym, session /home/ivan/.pi/agent/sessions/--home-ivan-Work-infra-akrogon--/2026-12-19T19-18-07-817Z_cb08c240-4945-4cc2-b71c-ae919031d737.jsonl, collected 2026-12-19T19:20Z. Returns: slots/signposts-research-B.md, A's note slots/signposts-research-A.md.

## Points

- [A, B] Two lines cross repos from inside one: `waiting steps:` (src/status.ts:966-970) and the run line (src/status.ts:991-995). The operator's words cover both. Carried.
- [B] The run line is the shared footer of the `--charts` view too (src/status.ts:967-995); scoping it scopes both text views. Carried.
- [B] Filter the run list before the "any run waits" test, else a foreign wait still shows a local holder (src/status.ts:991-992). Carried.
- [B] Select boards by name, not by scan success: a failed local scan must still show its waiting steps, diagnostics and non-zero exit (src/status.ts:130-141, 967-980). Carried.
- [A, B] Listener and deploy-failed lines describe the shared service and release, not another repo. Keep. Carried.
- [A, B] No program reads plain status text; the watcher uses observe.ts, mining uses `--json`/`--charts`, the door judges its own repo. Carried.
- [A, B] Outside a registered repo stays all repos; `--json` unchanged. Carried.
- [B] `--reports` ownership lookup stays cross-repo by design (narrowing could cause a duplicate import); only its seed list is local, as today. Carried.
- [B] Readiness checks keep reading inputs held in other repos (src/readiness.ts:97-117); the change filters output, not access. Carried.
- [B] Priority 3 reworded: "each consumer keeps the facts it needs, and the intended loss of other repos' lines inside a repo is documented." Carried.
- [A] No new flag. B: no new flag, resolver or scheduling change. Carried.
- [B] Public-records limit applies to records, not to the command's local output. Carried.
- [A, B] External precedent: `gh repo view` defaults to the current directory's repo (B, gh-repo-view(1), read 2026-12-19); `git status` is scoped to the working tree. Supports current-context default.

## A's leaning

Signposts as proposed, with B's priority 3 wording and the run line scoped in both text views.

## Not carried

- none

## Open questions

- none for the signposts; scope details go to the map.

## Where positions differ

- Priority 3 wording only (A: "no consumer silently loses information"; B: preserve required facts, document the intended loss). B's wording taken: A's literal guarantee would protect the behaviour being removed.
