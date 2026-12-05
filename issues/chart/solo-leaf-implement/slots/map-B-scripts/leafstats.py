import json, os, re, sys, glob, statistics as st
from collections import defaultdict

REPOS = {
    'akrogon': '/home/ivan/Work/infra/akrogon',
    'framework': '/home/ivan/Work/infra/tamdoma/framework',
    'pi-extensions': '/home/ivan/.pi/agent/extensions',
    'mdcny-ghl-data-pulls': '/home/ivan/Work/personal/MDConsultingNY/mdcny-ghl-data-pulls',
    'boulevard-automation': '/home/ivan/Work/personal/MDConsultingNY/boulevard-automation',
    'clinique-la-roya': '/home/ivan/Work/personal/MDConsultingNY/clinique-la-roya',
    'lens': '/home/ivan/Work/infra/tamdoma/lens',
    'Himne': '/home/ivan/Work/personal/Himne',
    'lingua-relay': '/home/ivan/Work/personal/lingua-relay',
    'blepsis': '/home/ivan/Work/infra/blepsis',
    'varhop': '/home/ivan/Work/omarchy-customizations/varhop',
    'herdr-setup': '/home/ivan/Work/infra/herdr-setup',
}
CUT = '2026-10-13'  # serial-solo rule landed (df886891)


def leaves(root):
    out = {}
    for base in ('closed', 'open', 'parked'):
        for sp in glob.glob(f'{root}/issues/{base}/**/state.yaml', recursive=True):
            d = os.path.dirname(sp)
            if '/chart/' in d or '/worktrees/' in d:
                continue
            out[os.path.basename(d)] = d
    return out


def diffsize(s):
    return sum(int(x) for x in re.findall(r'(\d+) (?:insertions|deletions)', s or ''))


def fixcount(path):
    if not os.path.exists(path):
        return None
    ids = set()
    for line in open(path, errors='replace'):
        m = re.match(r'^\s*(?:#+\s+|[-*]\s+|\d+\.\s+)?\**(F\d+)\b', line)
        if m:
            ids.add(m.group(1))
    return len(ids)


rows = []
for repo, root in REPOS.items():
    logp = f'{root}/issues/log.jsonl'
    if not os.path.exists(logp):
        continue
    moves = defaultdict(list)
    for line in open(logp):
        try:
            r = json.loads(line)
        except Exception:
            continue
        if 'slug' in r and 'to' in r:
            moves[r['slug']].append(r)
    for slug, d in leaves(root).items():
        mv = sorted(moves.get(slug, []), key=lambda r: r['ts'])
        impl = [m for m in mv if m['to'] == 'implement']
        if not impl:
            continue
        first_review = next((m for m in mv if m['to'] == 'check.review'), None)
        if not first_review:
            continue
        after = [m for m in mv if m['ts'] > first_review['ts']]
        nxt = after[0]['to'] if after else None
        briefs = len(glob.glob(f'{d}/implementation/brief-*.md'))
        has_report = os.path.exists(f'{d}/implementation/report.md')
        merged = any(m['to'] == 'merged' for m in mv)
        rows.append(dict(
            repo=repo, slug=slug, ts=impl[0]['ts'][:10], briefs=briefs, report=has_report,
            cls='multi' if briefs >= 2 else ('one-worker' if briefs == 1 else 'solo'),
            fix_rounds=max((m.get('fix_rounds') or 0) for m in mv),
            repairs=sum(1 for m in mv if m['to'] in ('check.fix', 'check.repair')),
            a_fix=sum(1 for m in mv if m['to'] == 'check.fix'),
            failed=sum(1 for m in mv if m['to'] == 'failed'),
            clean=nxt == 'merge', nxt=nxt, merged=merged,
            diff=diffsize(first_review.get('diff')),
            fixes=fixcount(f'{d}/review-B.md'),
            impl_min=(lambda a, b: (b - a))(
                __import__('datetime').datetime.fromisoformat(impl[0]['ts'].replace('Z', '+00:00')),
                __import__('datetime').datetime.fromisoformat(first_review['ts'].replace('Z', '+00:00'))).total_seconds() / 60,
        ))


def summ(name, rs):
    if not rs:
        print(f'{name:38s} n=0')
        return
    n = len(rs)
    med = lambda k: st.median([r[k] for r in rs if r[k] is not None])
    mean = lambda k: st.mean([r[k] for r in rs if r[k] is not None])
    print(f'{name:38s} n={n:3d} clean1st={100*sum(r["clean"] for r in rs)/n:4.0f}% '
          f'fix_rounds mean={mean("fix_rounds"):.2f} med={med("fix_rounds"):.0f} '
          f'repairs mean={mean("repairs"):.2f} Afix mean={mean("a_fix"):.2f} '
          f'fixes mean={mean("fixes"):.2f} med={med("fixes"):.0f} '
          f'failed/leaf={sum(r["failed"] for r in rs)/n:.2f} anyfail={100*sum(1 for r in rs if r["failed"])/n:3.0f}% '
          f'diff med={med("diff"):.0f} impl_min med={med("impl_min"):.0f}')


def table(title, rs):
    print(f'\n## {title}')
    for per, f in (('all dates', lambda r: True), (f'before {CUT}', lambda r: r['ts'] < CUT), (f'from {CUT}', lambda r: r['ts'] >= CUT)):
        print(f'-- {per}')
        for c in ('solo', 'one-worker', 'multi'):
            summ(f'{c}', [r for r in rs if f(r) and r['cls'] == c])


ak = [r for r in rows if r['repo'] == 'akrogon']
table('akrogon', ak)
table('all repos', rows)
print('\n## per repo counts (solo / one-worker / multi)')
for repo in REPOS:
    rr = [r for r in rows if r['repo'] == repo]
    print(repo, len(rr), [sum(1 for r in rr if r['cls'] == c) for c in ('solo', 'one-worker', 'multi')])

post = [r for r in rows if r['ts'] >= CUT]
print(f'\n## size-matched, all repos, from {CUT}: diff-size bands')
for lo, hi in ((0, 150), (150, 400), (400, 1000), (1000, 10**9)):
    print(f'-- diff {lo}..{hi}')
    for c in ('solo', 'multi'):
        summ(c, [r for r in post if r['cls'] == c and lo <= r['diff'] < hi])
print(f'\n## multi by brief count, all repos, from {CUT}')
for b in (2, 3, 4, 5):
    summ(f'briefs={b}' if b < 5 else 'briefs>=5', [r for r in post if (r['briefs'] == b if b < 5 else r['briefs'] >= 5)])
json.dump(rows, open(os.path.join(os.path.dirname(__file__), 'leafstats.json'), 'w'))
