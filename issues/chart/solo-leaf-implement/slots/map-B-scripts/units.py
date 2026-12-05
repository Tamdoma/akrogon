# Run after leafstats.py and tokens.py, from this folder. Splits A-alone leaves by plan unit count.
import json, re, glob, statistics as st
from collections import Counter
rows = json.load(open('leafstats.json'))
tok = {(x['repo'], x['slug']): x for x in json.load(open('tokens.json'))}
ROOT = {'akrogon':'/home/ivan/Work/infra/akrogon','framework':'/home/ivan/Work/infra/tamdoma/framework','pi-extensions':'/home/ivan/.pi/agent/extensions','boulevard-automation':'/home/ivan/Work/personal/MDConsultingNY/boulevard-automation','Himne':'/home/ivan/Work/personal/Himne','lingua-relay':'/home/ivan/Work/personal/lingua-relay','blepsis':'/home/ivan/Work/infra/blepsis','herdr-setup':'/home/ivan/Work/infra/herdr-setup','lens':'/home/ivan/Work/infra/tamdoma/lens','varhop':'/home/ivan/Work/omarchy-customizations/varhop','mdcny-ghl-data-pulls':'/home/ivan/Work/personal/MDConsultingNY/mdcny-ghl-data-pulls'}
def units(repo, slug):
    for p in glob.glob(f"{ROOT[repo]}/issues/*/**/{slug}/plan.md", recursive=True):
        t = open(p, errors='replace').read()
        m = re.search(r'^## .*[Ww]aves?.*$', t, re.M)
        sec = t[m.start():] if m else t
        if m:
            n = re.search(r'^## ', sec[3:], re.M)
            sec = sec[:n.start() + 3] if n else sec
        return len(set(re.findall(r'\bU(\d+)\b', sec)))
    return None
post = [r for r in rows if r['ts'] >= '2026-10-13' and r['cls'] in ('solo', 'multi')]
for r in post: r['units'] = units(r['repo'], r['slug'])
solo = [r for r in post if r['cls'] == 'solo']
print('solo unit counts:', sorted(Counter(min(r['units'] or 0, 6) for r in solo).items()))
def line(name, rs):
    if not rs: print(f'{name:34s} n=0'); return
    n = len(rs); tk = [tok[(r['repo'], r['slug'])] for r in rs if (r['repo'], r['slug']) in tok]
    tot = st.median([(x['A']['tot'] + x['W']['tot']) / 1e6 for x in tk]) if tk else float('nan')
    req = st.median([x['A']['req'] + x['W']['req'] for x in tk]) if tk else float('nan')
    print(f"{name:34s} n={n:3d} diff med={st.median([r['diff'] for r in rs]):5.0f} clean1st={100*sum(r['clean'] for r in rs)/n:3.0f}% fixes mean={st.mean([r['fixes'] for r in rs if r['fixes'] is not None]):.2f} repairs mean={st.mean([r['repairs'] for r in rs]):.2f} fix_rounds mean={st.mean([r['fix_rounds'] for r in rs]):.2f} anyfail={100*sum(1 for r in rs if r['failed'])/n:3.0f}% | implement tokens med={tot:5.2f}M requests med={req:4.0f} (n={len(tk)})")
for lo, hi in ((0, 400), (400, 1000), (1000, 10**9)):
    print(f'-- diff {lo}..{hi}')
    line('solo, 1 unit', [r for r in solo if r['units'] == 1 and lo <= r['diff'] < hi])
    line('solo, 2+ units (serial)', [r for r in solo if (r['units'] or 0) >= 2 and lo <= r['diff'] < hi])
    line('solo, 3+ units (serial)', [r for r in solo if (r['units'] or 0) >= 3 and lo <= r['diff'] < hi])
    line('delegated (2+ briefs)', [r for r in post if r['cls'] == 'multi' and lo <= r['diff'] < hi])
t = json.load(open('tokens.json'))
m = [x for x in t if x['cls'] == 'multi' and x['W']['req'] > 0]
print('worker sessions per delegated leaf in implement window: median', st.median([x['W']['nsess'] for x in m]), 'p90', sorted(x['W']['nsess'] for x in m)[int(len(m) * .9)], 'max', max(x['W']['nsess'] for x in m))
