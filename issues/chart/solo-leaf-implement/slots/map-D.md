# Map D: test the writer and the reset separately

## What the records say

Across the registered repos, eventual merges with a plan, an explicit mode signal early in the implementation report and recorded implement/merge visits:

| Observed | Serial-solo | Delegated |
|---|---:|---:|
| Leaves | 513 | 186 |
| B repair visits | 478 (0.93/leaf) | 243 (1.31/leaf) |
| A fix visits | 408 (0.80/leaf) | 213 (1.15/leaf) |
| Leaves reaching A fix | 263 (51%) | 121 (65%) |
| Failed exits before eventual merge | 60 on 46 leaves | 31 on 22 leaves |
| Distinct delivered lifecycle session paths summed per leaf | 1,087 (2.12/leaf) | 387 (2.08/leaf) |
| First B review: blocking Fixes, six newest per mode | 4 (0,1,1,0,2,0) | 8 (1,1,1,2,0,3) |

B review counts are from reading the first review in each sampled leaf's `review-B.md`, not counting A's findings, later rechecks or Nits. Paths are printed by the command below. Phase visits count returns, not distinct bugs; failed includes external stops. The session row tracks A/B deliveries, **not child sessions or total usage**. No comparable all-agent token bill established. Smaller or dependent jobs already go solo; framework alone supplies 370 solo and 128 delegated. The sample omits unclear reports, direct leaves without plans, abandoned work and unmerged failures. This is a direction worth testing, not a causal estimate.

<details><summary>Command run (Python 3 with PyYAML)</summary>

```sh
python - <<'PY'
from collections import Counter, defaultdict
from pathlib import Path
import json,re,yaml
C=defaultdict(Counter); records=[]
for repo,rt in yaml.safe_load((Path.home()/'.akrogon/config.yaml').read_text())['repos'].items():
 root=Path(rt)/'issues'; log=root/'timings.jsonl'
 if not log.exists(): continue
 events=defaultdict(list)
 for l in log.open():
  row=json.loads(l)
  if row.get('slug'): events[row['slug']].append(row)
 for p in root.glob('closed/**/implementation/report.md'):
  h=p.read_text(errors='replace')[:900]; leaf=p.parent.parent; slug=leaf.name
  if not (leaf/'plan.md').exists(): continue
  so=re.search(r'(?im)^(?:[-* ]*)?(?:mode:\s*|run mode:\s*|slot A,\s*)?serial[- ]solo\b|\bserial[- ]solo run\b',h)
  de=re.search(r'(?im)^(?:[-* ]*)?(?:mode:\s*|run mode:\s*|slot A,\s*)?(?:delegated\b|subagents[, .])|\bdelegated run\b|worker worktrees? .{0,180}cherry.pick',h)
  if bool(so)==bool(de):continue
  ev=events[slug]; vs=[r for r in ev if r['kind']=='visit_start']; im=[r for r in vs if r['phase']=='implement']; 
  if not im or not any(r['phase']=='merged' for r in vs):continue
  mode='solo' if so else 'workers'; k=C[mode]; k['leaves']+=1
  for ph in ('check.fix','check.repair','failed'):
   k[ph]+=sum(r['phase']==ph for r in vs); k[ph+' leaves']+=any(r['phase']==ph for r in vs)
  sessions={r['session'] for r in ev if r['kind']=='prompt' and r['outcome']=='delivered' and r.get('session')};k['sessions']+=len(sessions)
  k['with sessions']+=bool(sessions)
  records.append((mode,im[0]['ts'],repo,str(leaf)))
print(dict(C))
for m in C:
 print(m,Counter(r[2] for r in records if r[0]==m))
 for r in sorted([r for r in records if r[0]==m],reverse=True)[:6]: print(*r[1:])
PY
```
</details>

## Practitioner evidence

- **E1. Polylane, September 2026**, [Sub-agents are just wrong](https://polylane.com/blog/sub-agents-are-just-wrong/). Their incident-to-PR pipeline switched on September 3. Downstream agents had to repeat investigations because summaries lost evidence. Reported cost per opened PR fell from $111 to about $18 in the first nine days. They explicitly credit other changes too. Opening a PR is not the same as passing independent review.
- **E2. Alexi Robbins and Fredrika Lindh, Cursor, September 10**, [Introducing Projects](https://cursor.com/blog/projects). Their team delegates independent feature, migration and maintenance tasks through a coordinator with durable project context. This is evidence for parallel work across a project, not for splitting each leaf again.
- **E3. Nik van der Ploeg, November 2026**, [Subagents considered harmful](https://nikvdp.com/notes/subagents-considered-harmful/). A delegated investigation dropped the two vendors it was supposed to compare. He still runs agents that fork the original context rather than starting from a summary. His selective-fork experiment was not a measured win. A context wipe followed by an incomplete plan can recreate the same failure without any worker.

No native search tool here. Queried Google, DuckDuckGo and Brave with “coding agent subagents parallel coding after:2026-09-01 before:2026-12-06” (consent/bot gates); then searched HN Algolia's dated story index for “subagents”, “multi-agent” and “coding agents” and fetched the original posts plus Cursor's blog directly. These reports disagree principally about task boundaries and information loss, not an industry-wide verdict.

## Small trial

**T1. Fixture:** disposable Bun CLI that reads a local job ledger. Add two independent commands to an existing command registry: `totals` must include zero-unit records and group by owner; `overdue` must exclude done jobs and use a strict cutoff against an injected date. Give each command its own module and red CLI tests; no shared writable fixture, network or credentials. B checks both commands via the real CLI and inspects the actual diffs. The red boundary cases distinguish a plausible implementation from a correct one.

**T2. Three arms:** same base, brief, design, harness, model, effort and review rubric; independent seats and worktrees, one arm at a time in random order. Two simultaneous writers under the current wave rule; warm solo; fresh solo after planning. Freeze the same decisions and criterion tests before coding. For a strict warm/fresh comparison, use supported forks of one finished planning conversation if available; otherwise plan independently under the same inputs and disclose that variation. Keep B blind to mode where possible. Do not copy previous solutions or reviews between arms.

**T3. Budget and score:** three plan/implement runs, three independent reviews, two additional writer contexts in the delegated arm, plus any repair turns. Use existing Pi login and current leaf machinery in a disposable registered test repo; run tests via `akrogon run-check`, then normal verify/review. No new key expected. Subscription units and dollar cost are unknown before running; agree a quota/time ceiling first, stop at it, and do not silently switch models. Capture first-review Fixes and repair cycles first; then planning-through-acceptance elapsed time, retries, peak concurrent writers and parent **plus child** uncached input, cached input and output tokens. Capture provider usage before/after each arm with no other account traffic if possible; otherwise mark quota delta unavailable, not zero. One 3-arm trial can reveal overhead or a bad handoff; it cannot measure typical win rate, subscription exhaustion under four live leaves, or generalize across models.

## Phase handoff

- **H1. Boundary:** only a successful managed `plan.synthesis → implement` transition with a committed plan-test boundary; `plan.md` itself lives in the registered leaf folder, not the worktree. No reset in check.fix, on redelivery, or on `direct: true`: `src/direct.ts` starts direct leaves at implement with the chart door as A; `dispatchLeaf` deliberately does not own those seats.
- **H2. Prefer fresh managed seat for the trial.** In `src/next.ts` (`dispatchSlot`) use existing `src/hc.ts` end/run and `src/seat.ts:startSeat` with the same model, worktree, placement and normal implement prompt, **no resume**. Wait for planner turn end, never kill the caller before phase commit. Record the intentional replacement under the existing leaf lock, clear only obsolete A delivery/turn refs, and bind the new address. Normal loss recovery charges attempts; intentional replacement must not. Re-entry after interruption must adopt a started replacement, not launch another or send twice. Use startup proof (including agy's send-on-ready), record the new session via `src/transcript.ts`, and compare turns only within one address.
- **H3. In-place alternative:** chart door already issues hc keys for Claude/agy `/clear`, Codex/Pi `/new`; a chat send is not a slash command. It waits for idle and cancels on operator input. The door relies on the receiver to confirm freshness; it is not safe to copy keys-then-send into dispatch and count idle or a changed turn as proof. Require fresh conversation identity before allowing edits; Pi's argv can still name the old file, so validate the current session label. Abort visibly on stale identity, operator input or timeout. This keeps the seat but adds a two-step delivery race. Which mechanism works on all four is **unproven** until four disposable seats each show fresh identity, the right checkout, exactly one implement prompt and no old conversation marker. Exercise interrupted handoff as well.

## Plan, forks and long-term pitfalls

**P1. Fresh A's input:** absolute authoritative leaf and worktree paths, pinned base and planning test commit, scope/non-goals and design links, decisions with reasons and any limitation, changed interfaces and files, prerequisite order, named shared/external resources, each criterion's red evidence, command, expected observable result, rerun trigger and final verify handoff. Link to evidence instead of recopying it. Trial failure when a plan omits material context counts against reset.

**P2. Pilot cut:** inline plan needs ordered work, not artificial waves, eight-section briefs, worker worktrees, cherry-picks or worker returns. Inline implement and A repairs need one writer's proof/report. Retain the delegated branch of both skills and its templates while opt-in survives; standalone workers, independent B review and read-only helpers stay. Split independently landable changes at charting, not every file into a leaf. Akrogon's `max_active: 4` is already set; do not redo it or change the global limit.

**F1.** Do the fake leaf and records support flipping only akrogon to inline, given quality first and ties to solo, or does the current default stay? Preserve opt-in and defer deletion/client rollout.

**F2.** Can a wiped A implement from the recorded plan without reconstructing the design, and does reset help compared with warm solo? Ship or reject it separately.

**F3.** Which existing-hc handoff passes the four-harness and interrupted-delivery checks without harming direct leaves? If neither does, leave reset off.

**F4.** Which work deserves its own leaf? Use independent acceptance and landability, not file count; otherwise extra leaf planning/review overhead can replace the worker overhead we removed.

**F5.** Can the trial isolate total subscription use and defects? If quota telemetry, worker logs or comparable inputs are missing, report that gap; do not infer savings from fewer seat prompts or a lucky green run.
