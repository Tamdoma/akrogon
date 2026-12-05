import json, os, glob, statistics as st
from datetime import datetime
exec(open('tokens.py').read().split("ts = lambda")[0])  # reuse rows, win
ts = lambda s: datetime.fromisoformat(s.replace('Z', '+00:00')).timestamp()
S = os.path.expanduser('~/.pi/agent/sessions')
out = []; types = {}
for r in rows:
    if r['ts'] < '2026-10-13': continue
    k = (r['repo'], r['slug'])
    if k not in win: continue
    a, b = ts(win[k][0]), ts(win[k][1])
    d = f"{S}/--home-ivan-.akrogon-worktrees-{r['repo']}-{r['slug']}--"
    pre = None; mx = 0; comp = 0; first_impl = None
    for f in sorted(glob.glob(d + '/*.jsonl')):
        for line in open(f, errors='replace'):
            try: x = json.loads(line)
            except Exception: continue
            t = x.get('timestamp'); t = ts(t) if isinstance(t, str) else 0
            ty = x.get('type')
            if ty != 'message':
                types[ty] = types.get(ty, 0) + 1
                if ty == 'compaction' and t <= b: comp += 1
                continue
            m = x.get('message') or {}
            if m.get('role') != 'assistant' or 'usage' not in m: continue
            c = m['usage'].get('totalTokens', 0)
            if t < a: pre = c
            elif t <= b:
                if first_impl is None: first_impl = c
                mx = max(mx, c)
    if pre and mx: out.append(dict(cls=r['cls'], pre=pre, mx=mx, comp=comp, first=first_impl, diff=r['diff']))
print('non-message record types in A sessions:', types)
print('leaves:', len(out))
md = lambda xs: st.median(xs)
q = lambda xs, p: sorted(xs)[int(len(xs) * p)]
for c in ('solo', 'multi'):
    xs = [o for o in out if o['cls'] == c]
    print(f"{c}: n={len(xs)} context at end of planning med={md([o['pre'] for o in xs])/1e3:.0f}k p90={q([o['pre'] for o in xs],.9)/1e3:.0f}k | first implement request med={md([o['first'] for o in xs])/1e3:.0f}k | peak during implement med={md([o['mx'] for o in xs])/1e3:.0f}k p90={q([o['mx'] for o in xs],.9)/1e3:.0f}k max={max(o['mx'] for o in xs)/1e3:.0f}k | leaves with a compaction record before review: {sum(1 for o in xs if o['comp'])}")
