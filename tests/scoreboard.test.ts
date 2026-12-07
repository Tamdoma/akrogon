import { test, expect } from 'bun:test';
import { readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fixture, cli, type Fixture } from './helpers';

type Row = Record<string, unknown>;

function at(day: number, hour: number = 0, minute: number = 0): string {
  return new Date(Date.UTC(2025, 9, 1 + day, hour, minute)).toISOString();
}

function move(f: Fixture, over: Row): Row {
  return {
    ts: at(0),
    repo: f.repo,
    slug: 'x',
    from: 'implement',
    to: 'check.review',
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

function run(f: Fixture, over: Row): Row {
  return {
    run: 'r0',
    repo: f.repo,
    leaf: 'x',
    sha: 's',
    tree: 't',
    scope: 'merge',
    path: '/tmp/x',
    pid: 1,
    boot_id: 'b',
    setup: 0,
    commands: [],
    start: at(10),
    end: at(10),
    ...over,
  };
}

function attempt(f: Fixture, over: Row): Row {
  return { attempt: 'a', repo: f.repo, holder: 'x', built_on: 's', outcome: 'merged', end: at(10), ...over };
}

function records(f: Fixture, file: 'log' | 'verify-runs' | 'merge-attempts', rows: Row[]): void {
  writeFileSync(resolve(f.root, 'issues', `${file}.jsonl`), `${rows.map((row) => JSON.stringify(row)).join('\n')}\n`);
}

// The window --since 2025-11-05 --until 2025-11-25 covers base days 35 through 55:
// at or after the --since UTC midnight and before the UTC midnight after --until.
// Rows are written in time order inside each ledger, as the real append-only files hold them.
function ledgers(f: Fixture): void {
  records(f, 'log', [
    // twice: merged twice in the window; its first-merge rounds reach back before the window.
    move(f, { slug: 'twice', from: 'check.review', to: 'check.repair', ts: at(20) }),
    // outside: merged before the window, never counted.
    move(f, { slug: 'outside', from: 'check.review', to: 'check.repair', ts: at(28) }),
    move(f, { slug: 'outside', from: 'merge', to: 'merged', ts: at(29) }),
    // b-pre: a pair repaired before the window; its unit reaches back before it, so the pair counts.
    move(f, { slug: 'b-pre', from: 'check.review', to: 'check.repair', ts: at(25) }),
    move(f, { slug: 'b-pre', from: 'check.repair', to: 'merge', ts: at(26), pairs: 2 }),
    // b-rep: one round from review, merged once in the window.
    move(f, { slug: 'b-rep', from: 'check.review', to: 'check.repair', ts: at(36) }),
    move(f, { slug: 'b-rep', from: 'check.repair', to: 'check.fix', ts: at(36, 12), pairs: 1 }),
    move(f, { slug: 'b-rep', from: 'check.repair', to: 'merge', ts: at(37), pairs: 2 }),
    move(f, { slug: 'twice', from: 'check.review', to: 'merge', ts: at(37, 12) }),
    move(f, { slug: 'b-rep', from: 'merge', to: 'merged', ts: at(38) }),
    move(f, { slug: 'twice', from: 'merge', to: 'merged', ts: at(38, 12) }),
    // a-fix: one round from review straight into check.fix, fix_rounds 0 everywhere.
    move(f, { slug: 'a-fix', from: 'check.review', to: 'check.fix', ts: at(39) }),
    move(f, { slug: 'a-fix', from: 'check.fix', to: 'failed', ts: at(40) }),
    // The resumption into check.fix is the same trip, not a new one.
    move(f, { slug: 'a-fix', from: 'failed', to: 'check.fix', ts: at(40, 6) }),
    move(f, { slug: 'a-fix', from: 'check.fix', to: 'check.review', ts: at(40, 12) }),
    move(f, { slug: 'a-fix', from: 'check.review', to: 'merge', ts: at(41) }),
    move(f, { slug: 'a-fix', from: 'merge', to: 'merged', ts: at(42) }),
    // a-rf: two trips — the failed visit came from check.repair, so the resumption is a new trip.
    move(f, { slug: 'a-rf', from: 'check.review', to: 'check.fix', ts: at(42, 6) }),
    move(f, { slug: 'a-rf', from: 'check.repair', to: 'failed', ts: at(42, 12) }),
    move(f, { slug: 'a-rf', from: 'failed', to: 'check.fix', ts: at(42, 18) }),
    move(f, { slug: 'a-rf', from: 'check.fix', to: 'check.review', ts: at(42, 24) }),
    move(f, { slug: 'a-rf', from: 'check.review', to: 'merge', ts: at(42, 30) }),
    move(f, { slug: 'a-rf', from: 'merge', to: 'merged', ts: at(42, 36) }),
    // a-vf: two trips — the failed visit came from check.review, so the resumption is a new trip.
    move(f, { slug: 'a-vf', from: 'check.review', to: 'check.fix', ts: at(42, 42) }),
    move(f, { slug: 'a-vf', from: 'check.review', to: 'failed', ts: at(42, 48) }),
    move(f, { slug: 'a-vf', from: 'failed', to: 'check.fix', ts: at(42, 54) }),
    move(f, { slug: 'a-vf', from: 'check.fix', to: 'check.review', ts: at(43) }),
    move(f, { slug: 'a-vf', from: 'check.review', to: 'merge', ts: at(43, 6) }),
    move(f, { slug: 'a-vf', from: 'merge', to: 'merged', ts: at(43, 12) }),
    // m-round: one round out of merge.
    move(f, { slug: 'm-round', from: 'merge', to: 'check.repair', ts: at(43, 18) }),
    move(f, { slug: 'm-round', from: 'check.repair', to: 'merge', ts: at(44) }),
    move(f, { slug: 'm-round', from: 'merge', to: 'merged', ts: at(45) }),
    // b-pre merges inside the window with no rows inside it; its pre-window pair still counts.
    move(f, { slug: 'b-pre', from: 'merge', to: 'merged', ts: at(45, 12) }),
    // twice's second merge counts only rounds after its first merge.
    move(f, { slug: 'twice', from: 'merge', to: 'check.repair', ts: at(46) }),
    // A merge into check.fix counts by the same token as into check.repair.
    move(f, { slug: 'twice', from: 'merge', to: 'check.fix', ts: at(47) }),
    // A repair into fix move is no new round: it is the same repair continuing.
    move(f, { slug: 'twice', from: 'check.repair', to: 'check.fix', ts: at(48) }),
    move(f, { slug: 'twice', from: 'merge', to: 'merged', ts: at(49) }),
    // clean: merged with no round at all.
    move(f, { slug: 'clean', from: 'merge', to: 'merged', ts: at(50) }),
  ]);
  const end = (day: number): string => at(day, 0, 30);
  records(f, 'verify-runs', [
    // Excluded by the window, and the earliest row in the file.
    run(f, {
      run: 'r-early',
      commands: [{ name: 'verify', command: 'c', exit: 0, log: 'l' }],
      start: at(20),
      end: end(20),
    }),
    // Included: start exactly at the --since UTC midnight.
    run(f, {
      run: 'r-edge-in',
      commands: [{ name: 'verify', command: 'c', exit: 0, log: 'l' }],
      start: at(35),
      end: end(35),
    }),
    // Excluded: a comparison base run.
    run(f, { run: 'r-compares', compares: 'r-other', start: at(37), end: end(37) }),
    // Rescued: first run red through the rerun leg, final exit 0.
    run(f, {
      run: 'r-rescued',
      commands: [{ name: 'verify', command: 'c', exit: 0, log: 'l', rerun: { exit: 1, log: 'lr' } }],
      start: at(38),
      end: end(38),
    }),
    // Final red.
    run(f, {
      run: 'r-red',
      commands: [{ name: 'verify', command: 'c', exit: 1, log: 'l' }],
      start: at(39),
      end: end(39),
    }),
    // Clean: reused and blocked commands add nothing, whatever their recorded exit.
    run(f, {
      run: 'r-mixed',
      commands: [
        { name: 'cheap', command: 'c', exit: 0, log: 'l' },
        { name: 'verify', command: 'c', exit: 1, log: 'l', reused: 'r-old' },
        { name: 'typecheck', command: 'c', exit: 1, log: 'l', blocked: 'verify' },
      ],
      start: at(40),
      end: end(40),
    }),
    // Clean: a single green command.
    run(f, {
      run: 'r-green',
      commands: [{ name: 'verify', command: 'c', exit: 0, log: 'l' }],
      start: at(41),
      end: end(41),
    }),
    // First-run red but not rescued: one counted command reruns green while another stays red,
    // so the run ends red and is no rescue.
    run(f, {
      run: 'r-multi',
      commands: [
        { name: 'verify', command: 'c', exit: 0, log: 'l', rerun: { exit: 1, log: 'lr' } },
        { name: 'test', command: 'c', exit: 1, log: 'l' },
      ],
      start: at(41, 12),
      end: at(41, 12, 30),
    }),
    // Excluded: no command that is neither reused nor blocked.
    run(f, {
      run: 'r-all-reused',
      commands: [
        { name: 'verify', command: 'c', exit: 1, log: 'l', reused: 'r-old' },
        { name: 'typecheck', command: 'c', exit: 1, log: 'l', blocked: 'verify' },
      ],
      start: at(42),
      end: end(42),
    }),
    // Excluded: setup is missing, not 0.
    run(f, {
      run: 'r-setup',
      setup: undefined,
      commands: [{ name: 'verify', command: 'c', exit: 0, log: 'l' }],
      start: at(43),
      end: end(43),
    }),
    // Excluded: never completed.
    run(f, {
      run: 'r-open',
      commands: [{ name: 'verify', command: 'c', exit: 0, log: 'l' }],
      start: at(44),
      end: undefined,
    }),
    // Excluded: leaf scope.
    run(f, {
      run: 'r-leaf',
      scope: 'leaf',
      commands: [{ name: 'verify', command: 'c', exit: 1, log: 'l' }],
      start: at(45),
      end: end(45),
    }),
    // Excluded: start exactly at the UTC midnight after --until.
    run(f, {
      run: 'r-edge-out',
      commands: [{ name: 'verify', command: 'c', exit: 0, log: 'l' }],
      start: at(56),
      end: end(56),
    }),
    // Excluded by the window, after --until.
    run(f, {
      run: 'r-late',
      commands: [{ name: 'verify', command: 'c', exit: 0, log: 'l' }],
      start: at(60),
      end: end(60),
    }),
  ]);
  records(f, 'merge-attempts', [
    // No start at all: windowed by its end before the window, and the earliest row in the file.
    attempt(f, { attempt: 'a-earliest', outcome: 'merged', start: undefined, end: at(15) }),
    // Windowed out: before --since.
    attempt(f, { attempt: 'a-early', outcome: 'red', cause: 'dirty', start: at(20), end: at(20, 1) }),
    attempt(f, { attempt: 'a-red', outcome: 'red', cause: 'verify_red', run: 'p1', start: at(36), end: at(36, 1) }),
    attempt(f, { attempt: 'a-err', outcome: 'red', cause: 'verify_error', run: 'p2', start: at(37), end: at(37, 1) }),
    // Legacy causeless red rows read as unknown.
    attempt(f, { attempt: 'a-causeless', outcome: 'red', start: at(38), end: at(38, 1) }),
    // Legacy ejected rows count red.
    attempt(f, { attempt: 'a-ejected', outcome: 'ejected', start: at(39), end: at(39, 1) }),
    attempt(f, { attempt: 'a-gate', outcome: 'red', cause: 'gate', start: at(40), end: at(40, 1) }),
    attempt(f, { attempt: 'a-conflict', outcome: 'red', cause: 'conflict', start: at(41), end: at(41, 1) }),
    attempt(f, { attempt: 'a-merged', outcome: 'merged', start: at(42), end: at(42, 1) }),
    attempt(f, { attempt: 'a-held', outcome: 'held', start: at(43), end: at(43, 1) }),
    attempt(f, { attempt: 'a-reuse', outcome: 'reuse', start: at(44), end: at(44, 1) }),
    // Windowed by end when start is missing; in the window through end.
    attempt(f, { attempt: 'a-nostart', outcome: 'merged', start: undefined, end: at(45) }),
    // Windowed out: after --until.
    attempt(f, { attempt: 'a-late', outcome: 'red', cause: 'dirty', start: at(60), end: at(60, 1) }),
  ]);
}

const EXPECTED: string = [
  'window: 2025-11-05 .. 2025-11-25',
  'repair rounds: 9 rounds across 9 leaves, 1.00 per leaf',
  '  from review: 6 rounds across 9 leaves, 0.67 per leaf',
  '  from merge: 3 rounds across 9 leaves, 0.33 per leaf',
  '  leaves with no round: 1 of 9 (11.1%)',
  'b pair repairs: 5 pairs across 2 leaves with pairs',
  '  b-rep merged 2025-11-08T00:00:00.000Z: 3 pairs',
  '  b-pre merged 2025-11-15T12:00:00.000Z: 2 pairs',
  'a trips per merged leaf: 8 trips across 9 merged leaves',
  '  b-rep: 1 trips',
  '  twice: 0 trips',
  '  a-fix: 1 trips',
  '  a-rf: 2 trips',
  '  a-vf: 2 trips',
  '  m-round: 0 trips',
  '  b-pre: 0 trips',
  '  twice: 2 trips',
  '  clean: 0 trips',
  'merge verify first-run red: 3 of 6 (50.0%)',
  'merge verify final red: 2 of 6 (33.3%)',
  'merge verify rescued: 1 of 6 (16.7%)',
  'merge attempts red: 6 of 10 (60.0%)',
  '  cause unknown: 2 of 6 red rows (33.3%)',
  '  cause conflict: 1 of 6 red rows (16.7%)',
  '  cause gate: 1 of 6 red rows (16.7%)',
  '  cause verify_error: 1 of 6 red rows (16.7%)',
  '  cause verify_red: 1 of 6 red rows (16.7%)',
  'attempt rows are retained rows',
  'earliest log row: 2025-10-21T00:00:00.000Z',
  'earliest verify run: 2025-10-21T00:00:00.000Z',
  'earliest attempt row: 2025-10-16T00:00:00.000Z',
].join('\n');

test('scoreboard prints rounds, ratios, verify measures and causes from fixture ledgers', async () => {
  const f: Fixture = await fixture();
  try {
    ledgers(f);
    const result = await cli(f, ['scoreboard', '--since', '2025-11-05', '--until', '2025-11-25']);
    expect(result.code).toBe(0);
    expect(result.stderr).toBe('');
    expect(result.stdout).toBe(EXPECTED);
  } finally {
    f.clean();
  }
});

test('scoreboard on empty ledgers prints no data and empty earliest rows', async () => {
  const f: Fixture = await fixture();
  try {
    const result = await cli(f, ['scoreboard', '--since', '2025-11-05', '--until', '2025-11-25']);
    expect(result.code).toBe(0);
    expect(result.stdout).toBe(
      [
        'window: 2025-11-05 .. 2025-11-25',
        'repair rounds: no data',
        'b pair repairs: no data',
        'a trips per merged leaf: no data',
        'merge verify first-run red: no data',
        'merge verify final red: no data',
        'merge verify rescued: no data',
        'merge attempts red: no data',
        'attempt rows are retained rows',
        'earliest log row: empty',
        'earliest verify run: empty',
        'earliest attempt row: empty',
      ].join('\n'),
    );
  } finally {
    f.clean();
  }
});

test('a bad date, a missing --since and --until before --since are refused with the usage line', async () => {
  const f: Fixture = await fixture();
  try {
    const home: string[] = readdirSync(f.home).sort();
    for (const args of [
      ['scoreboard', '--until', '2025-11-25'],
      ['scoreboard', '--since', '11-05-2025'],
      ['scoreboard', '--since', '2025-11-25', '--until', '2025-11-05'],
      ['scoreboard', '--since', '2025-11-25T00:00:00Z'],
    ]) {
      const result = await cli(f, args);
      expect(result.code, args.join(' ')).toBe(1);
      expect(result.stdout, args.join(' ')).toBe('');
      expect(result.stderr, args.join(' ')).toBe(
        'Usage: akrogon scoreboard --since <YYYY-MM-DD> [--until <YYYY-MM-DD>]',
      );
      expect(readdirSync(f.home).sort(), args.join(' ')).toEqual(home);
    }
  } finally {
    f.clean();
  }
});
