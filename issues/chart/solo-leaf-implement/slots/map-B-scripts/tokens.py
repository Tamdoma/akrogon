import json, os, re, glob, statistics as st
from datetime import datetime
rows = json.load(open('leafstats.json'))
REPO_LOG = {
 'akrogon':'/home/ivan/Work/infra/akrogon','framework':'/home/ivan/Work/infra/tamdoma/framework','pi-extensions':'/home/ivan/.pi/agent/extensions',
 'boulevard-automation':'/home/ivan/Work/personal/MDConsultingNY/boulevard-automation','Himne':'/home/ivan/Work/personal/Himne',
 'lingua-relay':'/home/ivan/Work/personal/lingua-relay','blepsis':'/home/ivan/Work/infra/blepsis','herdr-setup':'/home/ivan/Work/infra/herdr-setup',
 'lens':'/home/ivan/Work/infra/tamdoma/lens','varhop':'/home/ivan/Work/omarchy-customizations/varhop','mdcny-ghl-data-pulls':'/home/ivan/Work/personal/MDConsultingNY/mdcny-ghl-data-pulls'}
win = {}
for repo, root in REPO_LOG.items():
    p = f'{root}/issues/log.jsonl'
    if not os.path.exists(p): continue
    mv = {}
    for line in open(p):
        try: r = json.loads(line)
        except Exception: continue
        if 'slug' in r and 'to' in r: mv.setdefault(r['slug'], []).append(r)
    for slug, ms in mv.items():
        ms.sort(key=lambda r: r['ts'])
        i = next((m['ts'] for m in ms if m['to'] == 'implement'), None)
        r = next((m['ts'] for m in ms if m['to'] == 'check.review'), None)
        p0 = ms[0]['ts']
        if i and r: win[(repo, slug)] = (i, r)
ts = lambda s: datetime.fromisoformat(s.replace('Z', '+00:00')).timestamp()
S = os.path.expanduser('~/.pi/agent/sessions')
alldirs = os.listdir(S)

def usage(dirs, a, b):
    req = out = tot = fresh = 0; models = set(); nsess = 0
    for d in dirs:
        for f in glob.glob(f'{S}/{d}/*.jsonl'):
            hit = False
            for line in open(f, errors='replace'):
                if '"role":"assistant"' not in line: continue
                try: r = json.loads(line)
                except Exception: continue
                m = r.get('message') or {}
                if m.get('role') != 'assistant' or 'usage' not in m: continue
                t = r.get('timestamp')
                t = ts(t) if isinstance(t, str) else (t / 1000 if t else 0)
                if not (a <= t <= b): continue
                u = m['usage']; hit = True
                req += 1; out += u.get('output', 0); tot += u.get('totalTokens', 0); fresh += u.get('input', 0) + u.get('cacheWrite', 0)
                models.add(f"{m.get('provider')}/{m.get('model')}")
            nsess += hit
    return dict(req=req, out=out, tot=tot, fresh=fresh, models=models, nsess=nsess)

res = []
for r in rows:
    if r['ts'] < '2026-10-13' or r['cls'] == 'one-worker': continue
    k = (r['repo'], r['slug'])
    if k not in win: continue
    a, b = ts(win[k][0]), ts(win[k][1])
    base = f"--home-ivan-.akrogon-worktrees-{r['repo']}-{r['slug']}"
    adirs = [d for d in alldirs if d == base + '--']
    wdirs = [d for d in alldirs if re.fullmatch(re.escape(base) + r'-(?:[a-z]\d+-)?u\d+\w*--', d)]
    ua = usage(adirs, a, b)
    if ua['req'] == 0: continue
    uw = usage(wdirs, a, b)
    res.append(dict(r, A=ua, W=uw, wdirs=len(wdirs)))
json.dump([{**x, 'A': {**x['A'], 'models': sorted(x['A']['models'])}, 'W': {**x['W'], 'models': sorted(x['W']['models'])}} for x in res], open('tokens.json', 'w'))
print('leaves with pi A usage in implement window:', len(res), {c: sum(1 for x in res if x['cls'] == c) for c in ('solo', 'multi')})
from collections import Counter
print('A models', Counter(m for x in res for m in x['A']['models']).most_common(6))
print('W models', Counter(m for x in res for m in x['W']['models']).most_common(6))
print('multi leaves with zero worker usage found:', sum(1 for x in res if x['cls'] == 'multi' and x['W']['req'] == 0), '; solo with worker usage:', sum(1 for x in res if x['cls'] == 'solo' and x['W']['req'] > 0))
def line(name, xs):
    if not xs: print(f'{name:28s} n=0'); return
    md = lambda f: st.median([f(x) for x in xs])
    print(f"{name:28s} n={len(xs):3d} diff med={md(lambda x: x['diff']):5.0f} | requests A={md(lambda x: x['A']['req']):4.0f} W={md(lambda x: x['W']['req']):4.0f} all={md(lambda x: x['A']['req']+x['W']['req']):4.0f}"
          f" | out tok all={md(lambda x: x['A']['out']+x['W']['out'])/1e3:6.1f}k | total tok all={md(lambda x: x['A']['tot']+x['W']['tot'])/1e6:5.2f}M (A {md(lambda x: x['A']['tot'])/1e6:5.2f}M, W {md(lambda x: x['W']['tot'])/1e6:5.2f}M)"
          f" | fresh in all={md(lambda x: x['A']['fresh']+x['W']['fresh'])/1e3:6.0f}k | tot per diff line={md(lambda x: (x['A']['tot']+x['W']['tot'])/max(x['diff'],1))/1e3:6.1f}k | req per diff line={md(lambda x: (x['A']['req']+x['W']['req'])/max(x['diff'],1)):5.2f}")
ok = [x for x in res if not (x['cls'] == 'multi' and x['W']['req'] == 0) and not (x['cls'] == 'solo' and x['W']['req'] > 0)]
print('\n## implement window only (move to implement -> first check.review), pi sessions, all repos')
for c in ('solo', 'multi'): line(c, [x for x in ok if x['cls'] == c])
for lo, hi in ((0, 150), (150, 400), (400, 1000), (1000, 10**9)):
    print(f'-- diff {lo}..{hi}')
    for c in ('solo', 'multi'): line(c, [x for x in ok if x['cls'] == c and lo <= x['diff'] < hi])
print('\n## akrogon only')
for c in ('solo', 'multi'): line(c, [x for x in ok if x['cls'] == c and x['repo'] == 'akrogon'])
