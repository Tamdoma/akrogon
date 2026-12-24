import { test, expect } from 'bun:test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fixture, cli, yaml, fakeGh, type Fixture, type GhFixture } from './helpers';
import { command } from '../src/shell';
import type { GhStep } from './fake-gh';

const ZERO: string = '2026-10-11T00:00:00.000Z';
const SINCE: string = '2026-10-01T00:00:00.000Z';

type Row = Record<string, unknown>;

function at(minutes: number, seconds = 0, from: string = ZERO): string {
  return new Date(Date.parse(from) + minutes * 60000 + seconds * 1000).toISOString();
}

function move(f: Fixture, over: Row): Row {
  return {
    ts: ZERO,
    repo: f.repo,
    slug: 'x',
    from: 'plan.synthesis',
    to: 'implement',
    slot: 'A',
    attempts: { A: 0, B: 0 },
    fix_rounds: 0,
    verdict: {},
    head: 'h',
    diff: '',
    session: null,
    ...over,
  };
}

function event(f: Fixture, over: Row): Row {
  return { ts: ZERO, repo: f.repo, slug: 'x', ...over };
}

function visitStart(f: Fixture, slug: string, phase: string, visit: number, ts: string): Row {
  return event(f, { slug, kind: 'visit_start', phase, visit, ts });
}

function prompt(f: Fixture, slug: string, slot: string, phase: string, visit: number, ts: string): Row {
  return event(f, { slug, kind: 'prompt', slot, phase, visit, session: null, outcome: 'delivered', ts });
}

function records(f: Fixture, file: 'log' | 'timings' | 'merge-attempts', rows: Row[]): void {
  writeFileSync(resolve(f.root, 'issues', `${file}.jsonl`), `${rows.map((row) => JSON.stringify(row)).join('\n')}\n`);
}

async function timing(
  f: Fixture,
  args: string[],
  env: NodeJS.ProcessEnv = {},
): Promise<{ code: number; stdout: string; stderr: string }> {
  return cli(f, ['timing', ...args], f.root, env);
}

test('slug report: each closed visit decomposes into priority waits, prompted time and unattributed waiting', async () => {
  const f: Fixture = await fixture();
  try {
    records(f, 'log', [
      move(f, { slug: 't1', from: 'failed', to: 'plan.synthesis', ts: at(0) }),
      move(f, { slug: 't1', from: 'plan.synthesis', to: 'implement', ts: at(40) }),
      move(f, { slug: 't1', from: 'implement', to: 'check.review', ts: at(50) }),
      move(f, { slug: 't1', from: 'check.review', to: 'merge', ts: at(52) }),
      move(f, { slug: 't1', from: 'merge', to: 'merged', ts: at(60) }),
    ]);
    records(f, 'timings', [
      visitStart(f, 't1', 'plan.synthesis', 0, at(0)),
      prompt(f, 't1', 'A', 'plan.synthesis', 0, at(10)),
      event(f, { slug: 't1', kind: 'wait', reason: 'parked', ts: at(21) }),
      { ts: at(22), repo: f.repo, kind: 'repo_pause', pause: 'on' },
      { ts: at(25), repo: f.repo, kind: 'repo_pause', pause: 'off' },
      event(f, { slug: 't1', kind: 'wait', reason: 'none', ts: at(26) }),
      visitStart(f, 't1', 'implement', 0, at(40)),
      prompt(f, 't1', 'A', 'implement', 0, at(41)),
      event(f, {
        slug: 't1',
        kind: 'check_start',
        run: 'r1',
        name: 'unit',
        scope: 'leaf',
        phase: 'implement',
        ts: at(42),
      }),
      event(f, {
        slug: 't1',
        kind: 'check_end',
        run: 'r1',
        name: 'unit',
        scope: 'leaf',
        phase: 'implement',
        exit: 0,
        duration_ms: 300000,
        log: 'x',
        ts: at(47),
      }),
      visitStart(f, 't1', 'check.review', 0, at(50)),
      prompt(f, 't1', 'A', 'check.review', 0, at(50, 30)),
      prompt(f, 't1', 'B', 'check.review', 0, at(51)),
      event(f, { slug: 't1', kind: 'seat_done', slot: 'A', phase: 'check.review', visit: 0, ts: at(51, 30) }),
      visitStart(f, 't1', 'merge', 0, at(52)),
      prompt(f, 't1', 'B', 'merge', 0, at(53)),
      visitStart(f, 't1', 'merged', 0, at(60)),
    ]);
    const result = await timing(f, ['t1']);
    expect(result.code).toBe(0);
    expect(result.stdout).toBe(
      [
        'plan.synthesis #0 40m',
        '  wait repo_pause 3m',
        '  wait parked 2m',
        '  prompted 25m',
        '  wait none 10m',
        'implement #0 10m',
        '  prompted 9m',
        '    check leaf:unit 5m',
        '  wait none 1m',
        'check.review #0 2m',
        '  prompted 1m30s',
        '  wait none 30s',
        'merge #0 8m',
        '  prompted 7m',
        '  wait none 1m',
        'merged #0 open',
      ].join('\n'),
    );
  } finally {
    f.clean();
  }
});

test('slug report: missing expected events are named per visit while exempt visits stay clean', async () => {
  const f: Fixture = await fixture();
  try {
    records(f, 'log', [
      move(f, { slug: 't2', from: 'failed', to: 'plan.synthesis', ts: at(0) }),
      move(f, { slug: 't2', from: 'plan.synthesis', to: 'implement', ts: at(10) }),
      move(f, { slug: 't2', from: 'implement', to: 'check.review', ts: at(20) }),
      move(f, { slug: 't2', from: 'check.review', to: 'check.fix', ts: at(30) }),
      move(f, { slug: 't2', from: 'check.fix', to: 'check.review', ts: at(40), fix_rounds: 1 }),
      move(f, { slug: 't2', from: 'check.review', to: 'merge', ts: at(50), fix_rounds: 1 }),
      move(f, { slug: 't2', from: 'merge', to: 'failed', ts: at(60), fix_rounds: 1 }),
      move(f, { slug: 't2', from: 'failed', to: 'implement', ts: at(70), fix_rounds: 1 }),
    ]);
    records(f, 'timings', [
      visitStart(f, 't2', 'plan.synthesis', 0, at(0)),
      prompt(f, 't2', 'A', 'plan.synthesis', 0, at(5)),
      visitStart(f, 't2', 'implement', 0, at(10)),
      visitStart(f, 't2', 'check.review', 0, at(20)),
      prompt(f, 't2', 'B', 'check.review', 0, at(22)),
      visitStart(f, 't2', 'check.fix', 0, at(30)),
      prompt(f, 't2', 'A', 'check.fix', 0, at(31)),
      event(f, {
        slug: 't2',
        kind: 'check_start',
        run: 'r5',
        name: 'fixunit',
        scope: 'leaf',
        phase: 'check.fix',
        ts: at(32),
      }),
      visitStart(f, 't2', 'check.review', 1, at(40)),
      prompt(f, 't2', 'B', 'check.review', 1, at(41)),
      visitStart(f, 't2', 'merge', 0, at(50)),
      event(f, { slug: 't2', kind: 'check_start', run: 'r9', name: 'lint', scope: 'leaf', phase: 'merge', ts: at(55) }),
      visitStart(f, 't2', 'implement', 1, at(70)),
      event(f, {
        slug: 't2',
        kind: 'check_start',
        run: 'r10',
        name: 'run',
        scope: 'leaf',
        phase: 'implement',
        ts: at(71),
      }),
    ]);
    const result = await timing(f, ['t2']);
    expect(result.code).toBe(0);
    expect(result.stdout).toBe(
      [
        'plan.synthesis #0 10m',
        '  prompted 5m',
        '  wait none 5m',
        'implement #0 10m',
        '  wait none 10m',
        '  incomplete prompt',
        'check.review #0 10m',
        '  prompted 8m',
        '  wait none 2m',
        'check.fix #0 10m',
        '  prompted 9m',
        '  wait none 1m',
        '  incomplete check_end fixunit',
        'check.review #1 10m',
        '  prompted 9m',
        '  wait none 1m',
        'merge #0 10m',
        '  wait none 10m',
        'implement #1 open',
      ].join('\n'),
    );
  } finally {
    f.clean();
  }
});

type MemberSpec = {
  failed?: string;
  failedFrom?: string;
  stalled?: boolean;
  diff?: string;
  waitRows?: Row[];
  extraLog?: Row[];
  extraTimings?: Row[];
};

function member(
  f: Fixture,
  slug: string,
  planTs: string,
  fMin: number,
  spec: MemberSpec = {},
): { log: Row[]; timings: Row[] } {
  const implPrompt: string = new Date(Date.parse(planTs) + 10 * 60000).toISOString();
  const implEnd: string = new Date(Date.parse(planTs) + 20 * 60000).toISOString();
  const merged: string = new Date(Date.parse(planTs) + (fMin + 10) * 60000).toISOString();
  const log: Row[] = [move(f, { slug, from: 'failed', to: 'plan.synthesis', ts: planTs })];
  const timings: Row[] = [
    visitStart(f, slug, 'plan.synthesis', 0, planTs),
    prompt(f, slug, 'A', 'plan.synthesis', 0, planTs),
  ];
  if (spec.failedFrom !== 'plan.synthesis') {
    log.push(move(f, { slug, from: 'plan.synthesis', to: 'implement', ts: implPrompt }));
    timings.push(visitStart(f, slug, 'implement', 0, implPrompt), prompt(f, slug, 'A', 'implement', 0, implPrompt));
    log.push(move(f, { slug, from: 'implement', to: 'check.review', ts: implEnd, diff: spec.diff ?? '' }));
  }
  if (spec.extraLog !== undefined) log.push(...spec.extraLog);
  if (spec.failed !== undefined)
    log.push(move(f, { slug, from: spec.failedFrom ?? 'implement', to: 'failed', ts: spec.failed }));
  if (spec.failed === undefined && spec.stalled !== true)
    log.push(move(f, { slug, from: 'merge', to: 'merged', ts: merged }));
  if (spec.waitRows !== undefined) timings.push(...spec.waitRows);
  if (spec.extraTimings !== undefined) timings.push(...spec.extraTimings);
  return { log, timings };
}

function cohortFixture(f: Fixture, log: Row[], timings: Row[], attempts: Row[] = []): void {
  records(f, 'log', log);
  records(f, 'timings', timings);
  records(f, 'merge-attempts', attempts);
}

test('cohort gate: pass applies membership, 600-line exit, stall and failure accounting in prompt order', async () => {
  const f: Fixture = await fixture();
  try {
    const log: Row[] = [];
    const timings: Row[] = [];
    const old = member(f, 'l_old', at(0, 0, '2026-09-01T00:00:00.000Z'), 30);
    log.push(...old.log);
    timings.push(...old.timings);
    const slugs: string[] = Array.from({ length: 21 }, (_, index) => `l${String(index + 1).padStart(2, '0')}`);
    for (const [index, slug] of slugs.entries()) {
      const planTs: string = at(index + 1);
      if (index === 4) {
        const big = member(f, 'lbig', at(4, 30), 30, { diff: ' 1 file changed, 700 insertions(+)' });
        log.push(...big.log);
        timings.push(...big.timings);
      }
      const spec: MemberSpec = {};
      if (slug === 'l19') {
        spec.failed = at(40);
        spec.failedFrom = 'plan.synthesis';
      }
      if (slug === 'l20') spec.stalled = true;
      if (slug === 'l02')
        spec.waitRows = [
          event(f, { slug, kind: 'wait', reason: 'parked', ts: at(index + 3) }),
          event(f, { slug, kind: 'wait', reason: 'prerequisite', blocking: 'l01', ts: at(index + 8) }),
          event(f, { slug, kind: 'wait', reason: 'none', ts: at(index + 11) }),
        ];
      if (slug === 'l03') {
        spec.extraLog = [move(f, { slug, from: 'check.review', to: 'merge', ts: at(index + 31) })];
        spec.extraTimings = [
          visitStart(f, slug, 'check.review', 0, at(index + 23)),
          prompt(f, slug, 'A', 'check.review', 0, at(index + 24)),
          prompt(f, slug, 'B', 'check.review', 0, at(index + 25)),
        ];
      }
      const part = member(f, slug, planTs, 30, spec);
      log.push(...part.log);
      timings.push(...part.timings);
    }
    cohortFixture(f, log, timings);
    const result = await timing(f, ['--cohort', '--since', SINCE]);
    expect(result.code).toBe(0);
    const lines: string[] = result.stdout.split('\n');
    expect(lines[0]).toBe('pass');
    const members: string[] = lines.slice(1);
    expect(members).toHaveLength(20);
    expect(members.join('\n')).not.toContain('lbig');
    expect(members.join('\n')).not.toContain('l21');
    expect(members.join('\n')).not.toContain('l_old');
    expect(members[0]).toBe('l01 F 30m');
    expect(members[1]).toBe('l02 F 30m wait parked 5m prerequisite 3m');
    expect(members[2]).toBe('l03 F 30m');
    expect(members.find((line) => line.startsWith('l19'))).toBe('l19 over 45 (failed)');
    expect(members.find((line) => line.startsWith('l20'))).toBe('l20 over 45 (stalled)');
  } finally {
    f.clean();
  }
});

// Criterion 3 (attempt-cause): a ledger mixing rows written before the cause
// change — no cause, one of them without start — with new rows parses, and the
// cohort report prints the verdict and members the pre-change counting rules
// produce: the red rows count as ejections regardless of cause, so three of
// them fail the gate.
test('cohort gate: a mixed old-and-new attempt ledger parses and counts ejections as before', async () => {
  const f: Fixture = await fixture();
  try {
    const log: Row[] = [];
    const timings: Row[] = [];
    const slugs: string[] = Array.from({ length: 20 }, (_, index) => `l${String(index + 1).padStart(2, '0')}`);
    for (const [index, slug] of slugs.entries()) {
      const part = member(f, slug, at(index + 1), 30);
      log.push(...part.log);
      timings.push(...part.timings);
    }
    const row = (slug: string, over: Row): Row => ({
      attempt: `att-${slug}`,
      repo: f.repo,
      holder: slug,
      built_on: 'a'.repeat(40),
      outcome: 'red',
      start: at(5),
      end: at(40),
      ...over,
    });
    cohortFixture(f, log, timings, [
      // Written before the change: no cause; the second also has no start.
      row('l01', {}),
      row('l02', { start: undefined }),
      // Written after: the verify shape carries run and base_run, push_refused has neither.
      row('l03', { cause: 'verify_red', run: 'run-1', base_run: 'run-0', base_verdict: 'run-0' }),
      row('l04', { cause: 'push_refused' }),
    ]);
    const result = await timing(f, ['--cohort', '--since', SINCE]);
    expect(result.code).toBe(0);
    const lines: string[] = result.stdout.split('\n');
    // Red rows of cohort members exceed the ejection limit only when old and new
    // rows count alike: causeless rows read exactly as before.
    expect(lines[0]).toBe('fail');
    const members: string[] = lines.slice(1);
    expect(members).toHaveLength(20);
    expect(members[0]).toBe('l01 F 30m');
    expect(members[19]).toBe('l20 F 30m');
  } finally {
    f.clean();
  }
});

test('cohort gate: fail when fewer than 18 members merge', async () => {
  const f: Fixture = await fixture();
  try {
    const log: Row[] = [];
    const timings: Row[] = [];
    for (let index = 0; index < 20; index++) {
      const slug: string = `f${String(index + 1).padStart(2, '0')}`;
      const spec: MemberSpec = index >= 17 ? { failed: at(90, 0), failedFrom: 'implement' } : {};
      const part = member(f, slug, at(index + 1), 20, spec);
      log.push(...part.log);
      timings.push(...part.timings);
    }
    cohortFixture(f, log, timings);
    const result = await timing(f, ['--cohort', '--since', SINCE]);
    expect(result.code).toBe(0);
    expect(result.stdout.split('\n')[0]).toBe('fail');
  } finally {
    f.clean();
  }
});

test('cohort gate: insufficient while a member is unmerged and younger than 24 hours', async () => {
  const f: Fixture = await fixture();
  try {
    const log: Row[] = [];
    const timings: Row[] = [];
    for (let index = 0; index < 19; index++) {
      const slug: string = `s${String(index + 1).padStart(2, '0')}`;
      const part = member(f, slug, at(index + 1), 20);
      log.push(...part.log);
      timings.push(...part.timings);
    }
    const recent: string = new Date(Date.now() - 60 * 60000).toISOString();
    const part = member(f, 's20', recent, 20, { stalled: true });
    log.push(...part.log);
    timings.push(...part.timings);
    cohortFixture(f, log, timings);
    const result = await timing(f, ['--cohort', '--since', SINCE]);
    expect(result.code).toBe(0);
    expect(result.stdout.split('\n')[0]).toBe('insufficient');
    expect(result.stdout).toContain('s20');
  } finally {
    f.clean();
  }
});

test('cohort gate: fails when the two central F values average above 35 minutes', async () => {
  const f: Fixture = await fixture();
  try {
    const log: Row[] = [];
    const timings: Row[] = [];
    for (let index = 0; index < 20; index++) {
      const fMin: number = index < 10 ? 30 : index < 15 ? 42 : 60;
      const part: { log: Row[]; timings: Row[] } = member(f, `median${index}`, at(index + 1), fMin);
      log.push(...part.log);
      timings.push(...part.timings);
    }
    cohortFixture(f, log, timings);
    const result: { code: number; stdout: string; stderr: string } = await timing(f, ['--cohort', '--since', SINCE]);
    expect(result.code).toBe(0);
    expect(result.stdout.split('\n')[0]).toBe('fail');
  } finally {
    f.clean();
  }
});

test('cohort gate: remains insufficient with 17 merged and three stalled members', async () => {
  const f: Fixture = await fixture();
  try {
    const log: Row[] = [];
    const timings: Row[] = [];
    for (let index = 0; index < 20; index++) {
      const part: { log: Row[]; timings: Row[] } = member(f, `stalled${index}`, at(index + 1), 20, {
        stalled: index >= 17,
      });
      log.push(...part.log);
      timings.push(...part.timings);
    }
    cohortFixture(f, log, timings);
    const result: { code: number; stdout: string; stderr: string } = await timing(f, ['--cohort', '--since', SINCE]);
    expect(result.code).toBe(0);
    expect(result.stdout.split('\n')[0]).toBe('insufficient');
  } finally {
    f.clean();
  }
});

function listingArgs(repo: string): string[] {
  return ['api', '--hostname', 'github.com', `repos/${repo}/issues?state=all&per_page=100`, '--paginate', '--slurp'];
}

type GIssue = { number: number; created_at: string; state: 'open' | 'closed'; pull_request?: object };

function gissue(number: number, created_at: string, state: 'open' | 'closed', pr: boolean = false): GIssue {
  return { number, created_at, state, ...(pr ? { pull_request: {} } : {}) };
}

function carrier(
  f: Fixture,
  area: 'open' | 'closed' | 'parked',
  issueFolder: string,
  slug: string,
  created: string,
  sources: string[],
): void {
  const dir: string = resolve(f.root, 'issues', area, issueFolder, slug);
  mkdirSync(dir, { recursive: true });
  yaml(resolve(dir, 'state.yaml'), {
    slug,
    phase: 'implement',
    created,
    repo: f.repo,
    'blocked-by': [],
    sources,
  });
}

function ghScript(gh: GhFixture, steps: GhStep[]): void {
  writeFileSync(gh.db, JSON.stringify(steps));
}

function ghCalls(gh: GhFixture): { args: string[]; cwd: string }[] {
  const content: string = readFileSync(gh.db + '.calls', 'utf8').trim();
  return content === '' ? [] : content.split('\n').map((line) => JSON.parse(line));
}

test('flow report: carried issues print one sorted line each with day spans and the medians split on handoff', async () => {
  const f: Fixture = await fixture();
  try {
    const gh: GhFixture = fakeGh(f);
    await command(['git', 'remote', 'set-url', 'origin', 'https://github.com/acme/project.git'], f.root);
    carrier(f, 'closed', 'first-issue', 'a1', '2026-10-03', ['acme/project#1']);
    carrier(f, 'closed', 'first-issue', 'a2', '2026-10-05', ['acme/project#1']);
    carrier(f, 'closed', 'second-issue', 'a3', '2026-10-10', ['acme/project#2']);
    carrier(f, 'closed', 'gone', 'a5', '2026-10-12', ['other/repo#99']);
    records(f, 'log', [
      move(f, { slug: 'a1', from: 'implement', to: 'merge', ts: '2026-10-08T06:00:00.000Z' }),
      move(f, { slug: 'a1', from: 'merge', to: 'merged', ts: '2026-10-08T12:00:00.000Z' }),
      move(f, { slug: 'a2', from: 'merge', to: 'merged', ts: '2026-10-06T10:00:00.000Z' }),
      move(f, { slug: 'a3', from: 'merge', to: 'merged', ts: '2026-10-11T00:00:00.000Z' }),
      move(f, { slug: 'a5', from: 'merge', to: 'merged', ts: '2026-10-13T00:00:00.000Z' }),
    ]);
    ghScript(gh, [
      {
        stdout: JSON.stringify([
          [
            gissue(1, '2026-10-01T12:00:00Z', 'closed'),
            gissue(2, '2026-10-04T00:00:00Z', 'closed'),
            gissue(9, '2026-10-09T00:00:00Z', 'closed', true),
          ],
        ]),
        args: listingArgs('acme/project'),
      },
      { stdout: '[[]]', args: listingArgs('other/repo') },
    ]);
    const result: { code: number; stdout: string; stderr: string } = await timing(
      f,
      ['--flow', '--since', '2026-10-10'],
      gh.env,
    );
    expect(result.code).toBe(0);
    expect(result.stdout).toBe(
      [
        'acme/project#1 filed 2026-10-01T12:00:00Z handoff 2026-10-03 merged 2026-10-08T12:00:00Z wait 2d total 7.0d leaves 2',
        'acme/project#2 filed 2026-10-04T00:00:00Z handoff 2026-10-10 merged 2026-10-11T00:00:00Z wait 6d total 7.0d leaves 1',
        'other/repo#99 not in listing',
        'summary before: 1 merged 1 wait 2.0d total 7.0d',
        'summary since: 2 merged 2 wait 6.0d total 7.0d',
        'summary backlog: 0 median - oldest -',
        'summary uncarried closed: 0',
      ].join('\n'),
    );
    expect(ghCalls(gh).map((call) => call.args)).toEqual([listingArgs('acme/project'), listingArgs('other/repo')]);
  } finally {
    f.clean();
  }
});

test('flow report: parked-carried and open-carried issues stay carried while open uncarried issues print', async () => {
  const f: Fixture = await fixture();
  try {
    const gh: GhFixture = fakeGh(f);
    await command(['git', 'remote', 'set-url', 'origin', 'https://github.com/acme/project.git'], f.root);
    carrier(f, 'parked', 'held', 'p1', '2026-10-06', ['acme/project#4']);
    carrier(f, 'open', 'moving', 'o1', '2026-10-12', ['acme/project#7']);
    ghScript(gh, [
      {
        stdout: JSON.stringify([
          [
            gissue(4, '2026-10-02T00:00:00Z', 'open'),
            gissue(5, '2026-10-11T00:00:00Z', 'open'),
            gissue(6, '2026-10-13T00:00:00Z', 'open'),
            gissue(7, '2026-10-07T00:00:00Z', 'open'),
            gissue(8, '2026-10-05T00:00:00Z', 'closed'),
          ],
        ]),
        args: listingArgs('acme/project'),
      },
    ]);
    const before: number = Date.now();
    const result: { code: number; stdout: string; stderr: string } = await timing(
      f,
      ['--flow', '--since', '2026-10-10'],
      gh.env,
    );
    const after: number = Date.now();
    expect(result.code).toBe(0);
    const lines: string[] = result.stdout.split('\n');
    expect(lines).toHaveLength(8);
    expect(lines[0]).toMatch(
      /^acme\/project#4 filed 2026-10-02T00:00:00Z handoff 2026-10-06 merged open wait 4d total \d+\.\dd leaves 1$/,
    );
    expect(lines[1]).toMatch(
      /^acme\/project#7 filed 2026-10-07T00:00:00Z handoff 2026-10-12 merged open wait 5d total \d+\.\dd leaves 1$/,
    );
    expect(lines[2]).toMatch(/^acme\/project#5 filed 2026-10-11T00:00:00Z uncarried \d+\.\dd$/);
    expect(lines[3]).toMatch(/^acme\/project#6 filed 2026-10-13T00:00:00Z uncarried \d+\.\dd$/);
    expect(result.stdout).not.toContain('acme/project#4 filed 2026-10-02T00:00:00Z uncarried');
    expect(lines[4]).toBe('summary before: 1 merged 0 wait - total -');
    expect(lines[5]).toBe('summary since: 1 merged 0 wait - total -');
    const backlog: RegExpMatchArray | null = /^summary backlog: 2 median (\d+\.\d)d oldest (\d+)d$/.exec(lines[6]);
    expect(backlog).not.toBeNull();
    const day: number = 24 * 60 * 60000;
    const median: (at: number) => number = (at: number): number =>
      (2 * at - Date.parse('2026-10-11T00:00:00Z') - Date.parse('2026-10-13T00:00:00Z')) / 2 / day;
    const oldest: (at: number) => number = (at: number): number =>
      Math.floor((at - Date.parse('2026-10-11T00:00:00Z')) / day);
    expect(Number(backlog![1])).toBeGreaterThanOrEqual(median(before) - 0.05);
    expect(Number(backlog![1])).toBeLessThanOrEqual(median(after) + 0.05);
    expect(Number(backlog![2])).toBeGreaterThanOrEqual(oldest(before));
    expect(Number(backlog![2])).toBeLessThanOrEqual(oldest(after));
    expect(lines[7]).toBe('summary uncarried closed: 1');
  } finally {
    f.clean();
  }
});

test('flow report: foreign open issues stay out of the origin backlog while foreign closed issues count', async () => {
  const f: Fixture = await fixture();
  try {
    const gh: GhFixture = fakeGh(f);
    await command(['git', 'remote', 'set-url', 'origin', 'https://github.com/acme/project.git'], f.root);
    carrier(f, 'open', 'foreign', 'f1', '2026-10-12', ['other/repo#1']);
    ghScript(gh, [
      { stdout: '[[]]', args: listingArgs('acme/project') },
      {
        stdout: JSON.stringify([
          [
            gissue(1, '2026-10-07T00:00:00Z', 'open'),
            gissue(2, '2026-10-01T00:00:00Z', 'open'),
            gissue(3, '2026-10-02T00:00:00Z', 'closed'),
          ],
        ]),
        args: listingArgs('other/repo'),
      },
    ]);
    const result: { code: number; stdout: string; stderr: string } = await timing(
      f,
      ['--flow', '--since', '2026-10-10'],
      gh.env,
    );
    expect(result.code).toBe(0);
    expect(result.stdout).toContain('other/repo#1 filed 2026-10-07T00:00:00Z handoff 2026-10-12 merged open');
    expect(result.stdout).toContain('summary backlog: 0 median - oldest -');
    expect(result.stdout).not.toContain('other/repo#2');
    expect(result.stdout).toContain('summary uncarried closed: 1');
    expect(ghCalls(gh).map((call) => call.args)).toEqual([listingArgs('acme/project'), listingArgs('other/repo')]);
  } finally {
    f.clean();
  }
});

test('flow report: even counts average the middle two values for merged medians and the backlog', async () => {
  const f: Fixture = await fixture();
  try {
    const gh: GhFixture = fakeGh(f);
    await command(['git', 'remote', 'set-url', 'origin', 'https://github.com/acme/project.git'], f.root);
    carrier(f, 'closed', 'pair-a', 'm1', '2026-10-13', ['acme/project#20']);
    carrier(f, 'closed', 'pair-b', 'm2', '2026-10-13', ['acme/project#21']);
    records(f, 'log', [
      move(f, { slug: 'm1', from: 'merge', to: 'merged', ts: '2026-10-14T00:00:00.000Z' }),
      move(f, { slug: 'm2', from: 'merge', to: 'merged', ts: '2026-10-14T12:00:00.000Z' }),
    ]);
    ghScript(gh, [
      {
        stdout: JSON.stringify([
          [
            gissue(20, '2026-10-10T00:00:00Z', 'closed'),
            gissue(21, '2026-10-11T00:00:00Z', 'closed'),
            gissue(30, '2026-10-02T00:00:00Z', 'open'),
            gissue(31, '2026-10-13T00:00:00Z', 'open'),
          ],
        ]),
        args: listingArgs('acme/project'),
      },
    ]);
    const result: { code: number; stdout: string; stderr: string } = await timing(
      f,
      ['--flow', '--since', '2026-10-10'],
      gh.env,
    );
    expect(result.code).toBe(0);
    const day: number = 24 * 60 * 60000;
    const now: number = Date.now();
    const ageOld: number = (now - Date.parse('2026-10-02T00:00:00Z')) / day;
    const ageNew: number = (now - Date.parse('2026-10-13T00:00:00Z')) / day;
    const lines: string[] = result.stdout.split('\n');
    expect(lines[0]).toBe(
      'acme/project#20 filed 2026-10-10T00:00:00Z handoff 2026-10-13 merged 2026-10-14T00:00:00Z wait 3d total 4.0d leaves 1',
    );
    expect(lines[1]).toBe(
      'acme/project#21 filed 2026-10-11T00:00:00Z handoff 2026-10-13 merged 2026-10-14T12:00:00Z wait 2d total 3.5d leaves 1',
    );
    expect(lines[2]).toMatch(/^acme\/project#30 filed 2026-10-02T00:00:00Z uncarried \d+\.\dd$/);
    expect(lines[3]).toMatch(/^acme\/project#31 filed 2026-10-13T00:00:00Z uncarried \d+\.\dd$/);
    expect(lines[4]).toBe('summary before: 0 merged 0 wait - total -');
    expect(lines[5]).toBe('summary since: 2 merged 2 wait 2.5d total 3.8d');
    const backlog: RegExpMatchArray | null = /^summary backlog: 2 median (\d+\.\d)d oldest (\d+)d$/.exec(lines[6]);
    expect(backlog).not.toBeNull();
    expect(Number(backlog![1])).toBeCloseTo((ageOld + ageNew) / 2, 1);
    expect(Number(backlog![2])).toBe(Math.floor(ageOld));
    expect(lines[7]).toBe('summary uncarried closed: 0');
    expect(lines).toHaveLength(8);
  } finally {
    f.clean();
  }
});

test('flow report: a failed listing retries once then exits non-zero with command and output', async () => {
  const f: Fixture = await fixture();
  try {
    const gh: GhFixture = fakeGh(f);
    await command(['git', 'remote', 'set-url', 'origin', 'https://github.com/acme/project.git'], f.root);
    ghScript(gh, [
      { stdout: '', code: 1, stderr: 'boom one' },
      { stdout: '', code: 1, stderr: 'boom two' },
    ]);
    const result: { code: number; stdout: string; stderr: string } = await timing(
      f,
      ['--flow', '--since', '2026-10-10'],
      gh.env,
    );
    expect(result.code).not.toBe(0);
    expect(result.stderr).toContain('boom one');
    expect(result.stderr).toContain('boom two');
    expect(result.stderr).toContain('repos/acme/project/issues?state=all&per_page=100');
    expect(ghCalls(gh)).toHaveLength(2);
  } finally {
    f.clean();
  }
});

test('flow report: usage errors name the three timing forms', async () => {
  const f: Fixture = await fixture();
  try {
    for (const args of [
      ['--flow'],
      ['--flow', '--since', '2026-10-10', 'extra'],
      ['--flow', '--cohort', '--since', '2026-10-10'],
      ['--since', '2026-10-10'],
    ]) {
      const result: { code: number; stdout: string; stderr: string } = await timing(f, args);
      expect(result.code).not.toBe(0);
      expect(result.stderr).toContain('--cohort --since');
      expect(result.stderr).toContain('--flow --since');
    }
    expect((await timing(f, ['--flow', '--since', 'not-a-date'])).code).not.toBe(0);
    expect((await timing(f, ['--cohort', '--since', '2026-10-10'])).code).not.toBe(0);
  } finally {
    f.clean();
  }
});

test('cohort member: parked waiting continues after the last phase move', async () => {
  const f: Fixture = await fixture();
  try {
    const joined: string = new Date(Date.now() - 48 * 60 * 60000).toISOString();
    const part: { log: Row[]; timings: Row[] } = member(f, 'parked', joined, 20, {
      stalled: true,
      waitRows: [event(f, { slug: 'parked', kind: 'wait', reason: 'parked', ts: at(25, 0, joined) })],
    });
    cohortFixture(f, part.log, part.timings);
    const result: { code: number; stdout: string; stderr: string } = await timing(f, ['--cohort', '--since', SINCE]);
    expect(result.code).toBe(0);
    const hours: RegExpMatchArray | null = /wait parked (\d+)h/.exec(result.stdout);
    expect(hours).not.toBeNull();
    expect(Number(hours![1])).toBeGreaterThanOrEqual(47);
  } finally {
    f.clean();
  }
});

test('slug report: a capacity wait lists under its own kind beside the existing reasons', async () => {
  const f: Fixture = await fixture();
  try {
    records(f, 'log', [
      move(f, { slug: 'cap', from: 'failed', to: 'implement', ts: at(0) }),
      move(f, { slug: 'cap', from: 'implement', to: 'check.review', ts: at(30) }),
    ]);
    records(f, 'timings', [
      visitStart(f, 'cap', 'implement', 0, at(0)),
      prompt(f, 'cap', 'A', 'implement', 0, at(5)),
      event(f, { slug: 'cap', kind: 'wait', reason: 'parked', ts: at(10) }),
      event(f, { slug: 'cap', kind: 'wait', reason: 'capacity', ts: at(15) }),
      visitStart(f, 'cap', 'check.review', 0, at(30)),
    ]);
    const result = await timing(f, ['cap']);
    expect(result.code).toBe(0);
    const lines: string[] = result.stdout.split('\n');
    expect(lines[0]).toBe('implement #0 30m');
    expect(lines.at(-1)).toBe('check.review #0 open');
    expect(lines).toContain('  wait parked 5m');
    expect(lines).toContain('  wait capacity 15m');
    expect(lines.some((line) => line.startsWith('  prompted'))).toBe(true);
    expect(lines.some((line) => line.startsWith('  wait none'))).toBe(true);
  } finally {
    f.clean();
  }
});

test('slug report: a capacity wait lists under its own kind until dispatch delivers a prompt', async () => {
  const f: Fixture = await fixture();
  try {
    records(f, 'log', [move(f, { ts: at(12) })]);
    records(f, 'timings', [
      visitStart(f, 'x', 'plan.synthesis', 0, at(0)),
      event(f, { kind: 'wait', reason: 'capacity', ts: at(2) }),
      prompt(f, 'x', 'A', 'plan.synthesis', 0, at(5)),
      visitStart(f, 'x', 'implement', 0, at(12)),
    ]);
    const result = await timing(f, ['x']);
    expect(result.code).toBe(0);
    const lines: string[] = result.stdout.split('\n');
    expect(lines).toContain('  wait capacity 3m');
    expect(lines).toContain('  prompted 7m');
  } finally {
    f.clean();
  }
});

test('suite counts: --suite prints eligible runs in the window and the trailing count, and refuses bad dates', async () => {
  const f: Fixture = await fixture();
  try {
    const verifyRow = (over: Row): Row => ({
      run: 'r',
      repo: f.repo,
      leaf: 'leaf',
      sha: 'x',
      tree: 'x',
      scope: 'merge',
      path: '/w',
      pid: 1,
      boot_id: 'b',
      setup: 0,
      commands: [],
      start: '2026-12-05T08:00:00.000Z',
      end: '2026-12-05T08:20:00.000Z',
      ...over,
    });
    const plain = verifyRow({
      run: 'plain',
      leaf: 'alpha',
      test_files: 10,
      test_lines: 1000,
      commands: [
        {
          name: 'unit',
          command: 'c1',
          exit: 0,
          log: '/l1',
          ms: 60000,
          tests_run: 120,
          scripts: [
            { name: 'test:unit', ms: 50000 },
            { name: 'test:lint', ms: 90000 },
          ],
          script_count: 2,
        },
        { name: 'other', command: 'c2', exit: 0, log: '/l2', ms: 30000, tests_run: 80, script_count: 3 },
      ],
    });
    const rescued = verifyRow({
      run: 'rescued',
      leaf: 'beta',
      start: '2026-12-06T09:00:00.000Z',
      end: '2026-12-06T09:45:00.000Z',
      test_files: 12,
      test_lines: 1500,
      commands: [
        {
          name: 'unit',
          command: 'c1',
          exit: 0,
          log: '/l3',
          ms: 20000,
          tests_run: 2,
          scripts: [{ name: 'test:rerun', ms: 19000 }],
          script_count: 1,
          rerun: {
            exit: 1,
            log: '/l4',
            ms: 300000,
            tests_run: 200,
            scripts: [{ name: 'test:suite', ms: 280000 }],
            script_count: 4,
          },
        },
      ],
    });
    const noscripts = verifyRow({
      run: 'noscripts',
      leaf: 'gamma',
      start: '2026-12-07T10:00:00.000Z',
      end: '2026-12-07T10:05:00.000Z',
      test_files: 2,
      test_lines: 40,
      commands: [{ name: 'unit', command: 'c1', exit: 0, log: '/l5', ms: 1000, tests_run: 5 }],
    });
    const old = verifyRow({ run: 'old', leaf: 'delta' });
    const base = verifyRow({ run: 'base', leaf: 'base-leaf', compares: 'plain', test_files: 9, test_lines: 900 });
    const outside = verifyRow({
      run: 'outside',
      leaf: 'epsilon',
      start: '2026-12-04T08:00:00.000Z',
      end: '2026-12-04T08:20:00.000Z',
      test_files: 10,
      test_lines: 1000,
    });
    const leafScope = verifyRow({ run: 'leaf-scope', leaf: 'zeta', scope: 'leaf', test_files: 3, test_lines: 30 });
    const unfinished = verifyRow({ run: 'unfinished', leaf: 'eta', test_files: 3, test_lines: 30, end: undefined });
    const badSetup = verifyRow({ run: 'bad-setup', leaf: 'theta', setup: 1, test_files: 3, test_lines: 30 });
    // A run with any deadline-stopped leg leaves its first legs out of the wall and test counts.
    const stopped = verifyRow({
      run: 'stopped',
      leaf: 'iota',
      start: '2026-12-06T08:00:00.000Z',
      end: '2026-12-06T08:10:00.000Z',
      test_files: 7,
      test_lines: 700,
      commands: [
        {
          name: 'unit',
          command: 'c1',
          exit: 124,
          log: '/l6',
          ms: 500000,
          tests_run: 300,
          scripts: [{ name: 'test:hang', ms: 490000 }],
          script_count: 1,
          deadline_ms: 3000,
        },
      ],
    });
    writeFileSync(
      resolve(f.root, 'issues', 'verify-runs.jsonl'),
      [plain, rescued, noscripts, old, base, outside, leafScope, unfinished, badSetup, stopped]
        .map((row) => JSON.stringify(row))
        .join('\n') + '\n',
    );
    const result: { code: number; stdout: string; stderr: string } = await timing(f, [
      '--suite',
      '--since',
      '2026-12-05',
    ]);
    expect(result.code).toBe(0);
    expect(result.stdout.split('\n')).toEqual([
      '2026-12-05 alpha files 10 lines 1000 tests 200 wall 20m slowest 90000ms test:lint',
      '2026-12-06 beta files 12 lines 1500 tests 200 wall 45m slowest 280000ms test:suite',
      '2026-12-07 gamma files 2 lines 40 tests 5 wall 5m slowest -',
      '1 runs without suite counts',
    ]);
    const until: { code: number; stdout: string; stderr: string } = await timing(f, [
      '--suite',
      '--since',
      '2026-12-05',
      '--until',
      '2026-12-06',
    ]);
    expect(until.code).toBe(0);
    expect(until.stdout.split('\n')).toEqual([
      '2026-12-05 alpha files 10 lines 1000 tests 200 wall 20m slowest 90000ms test:lint',
      '2026-12-06 beta files 12 lines 1500 tests 200 wall 45m slowest 280000ms test:suite',
      '1 runs without suite counts',
    ]);
    const refused: string[][] = [
      ['--suite'],
      ['--suite', '--since', 'not-a-date'],
      ['--suite', '--since', '2026-12-05', '--until', 'not-a-date'],
      ['--suite', '--since', '2026-12-06', '--until', '2026-12-05'],
      ['--cohort', '--since', '2026-10-01T00:00:00.000Z', '--until', '2026-12-06'],
      ['--flow', '--since', '2026-10-01', '--until', '2026-12-06'],
      ['alpha', '--until', '2026-12-06'],
    ];
    for (const args of refused) {
      const result: { code: number; stdout: string; stderr: string } = await timing(f, args);
      expect(result.code, args.join(' ')).not.toBe(0);
      expect(result.stderr, args.join(' ')).toContain('--suite --since');
    }
  } finally {
    f.clean();
  }
});

test('timing gaps never invent a missing C prompt for old visits, and a dropped C is not missing', async () => {
  const f: Fixture = await fixture();
  try {
    const visit = (slug: string): Row[] => [
      move(f, { slug, from: 'failed', to: 'plan.synthesis', ts: at(0) }),
      move(f, { slug, from: 'plan.synthesis', to: 'implement', ts: at(10) }),
      move(f, { slug, from: 'implement', to: 'check.review', ts: at(20) }),
      move(f, { slug, from: 'check.review', to: 'merge', ts: at(30) }),
    ];
    const starts = (slug: string): Row[] => [
      visitStart(f, slug, 'plan.synthesis', 0, at(0)),
      prompt(f, slug, 'A', 'plan.synthesis', 0, at(1)),
      visitStart(f, slug, 'implement', 0, at(10)),
      prompt(f, slug, 'A', 'implement', 0, at(11)),
      visitStart(f, slug, 'check.review', 0, at(20)),
    ];
    // Old visit: B alone was prompted. No C prompt exists yet C must not read as missing.
    records(f, 'log', visit('old1'));
    records(f, 'timings', [...starts('old1'), prompt(f, 'old1', 'B', 'check.review', 0, at(21))]);
    const old: { code: number; stdout: string } = await timing(f, ['old1']);
    expect(old.code).toBe(0);
    expect(old.stdout).toContain('check.review #0');
    expect(old.stdout).not.toContain('incomplete prompt:C');
    // New visit with C prompted: both prompts present, no gap named for the visit.
    records(f, 'log', visit('new1'));
    records(f, 'timings', [
      ...starts('new1'),
      prompt(f, 'new1', 'B', 'check.review', 0, at(21)),
      prompt(f, 'new1', 'C', 'check.review', 0, at(22)),
    ]);
    const current: { code: number; stdout: string } = await timing(f, ['new1']);
    expect(current.code).toBe(0);
    expect(current.stdout).toContain('check.review #0');
    expect(current.stdout).not.toContain('incomplete prompt');
    // New visit where C was dropped: the drop row is C's resolution, not a missing prompt.
    records(f, 'log', visit('drop1'));
    records(f, 'timings', [
      ...starts('drop1'),
      prompt(f, 'drop1', 'B', 'check.review', 0, at(21)),
      event(f, {
        slug: 'drop1',
        kind: 'seat_drop',
        slot: 'C',
        phase: 'check.review',
        reason: 'harness down',
        ts: at(22),
      }),
    ]);
    const dropped: { code: number; stdout: string } = await timing(f, ['drop1']);
    expect(dropped.code).toBe(0);
    expect(dropped.stdout).toContain('check.review #0');
    expect(dropped.stdout).not.toContain('incomplete prompt:C');
  } finally {
    f.clean();
  }
});
