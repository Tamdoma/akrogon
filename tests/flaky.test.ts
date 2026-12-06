import { test, expect } from 'bun:test';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { readRepo, type Repo } from '../src/config';
import { deadlineScan } from '../src/deadline';
import { flakyLines } from '../src/flaky';
import { type VerifyRun } from '../src/verify';
import { cli, fixture, holding, leaf, seedRun, type Fixture } from './helpers';

type Step = {
  tree: string;
  command: string;
  exit: number;
  log: string;
  end?: string;
  setup?: number;
  reused?: string;
  failures?: string[];
  rerun?: { exit: number; log: string; failures?: string[] };
};

function run(f: Fixture, step: Step, index: number): VerifyRun {
  return {
    run: `r${index}`,
    repo: f.repo,
    leaf: 'leaf',
    sha: `s${index}`,
    tree: step.tree,
    scope: 'leaf',
    path: '/tmp/x',
    pid: 1,
    boot_id: 'b',
    setup: step.setup ?? 0,
    commands: [
      {
        name: 'test',
        command: step.command,
        exit: step.exit,
        log: step.log,
        ...(step.reused === undefined ? {} : { reused: step.reused }),
        ...(step.failures === undefined ? {} : { failures: step.failures }),
        ...(step.rerun === undefined ? {} : { rerun: step.rerun }),
      },
    ],
    start: '2026-10-14T00:00:00.000Z',
    end: step.end,
  };
}

async function packEvidence(ownerDir: string, members: Record<string, string>): Promise<void> {
  mkdirSync(ownerDir, { recursive: true });
  const bytes: Uint8Array = await new Bun.Archive(members).bytes();
  writeFileSync(resolve(ownerDir, 'evidence.tar.zst'), Bun.zstdCompressSync(bytes, { level: 19 }));
}

test('flaky reports a deleted log when its owner remains without an archive', async (): Promise<void> => {
  const f: Fixture = await fixture();
  try {
    const repo: Repo = readRepo(f.repo, f.root);
    const dir: string = leaf(f, 'leaf', 'merge');
    const log: string = resolve(dir, 'check-test.log');
    writeFileSync(log, '(fail) deleted log\n');
    rmSync(log);
    const steps: Step[] = [
      { tree: 'A', command: 'bun test', exit: 1, log, end: '2026-10-14T01:00:00.000Z' },
      { tree: 'A', command: 'bun test', exit: 0, log, end: '2026-10-14T02:00:00.000Z' },
    ];
    expect(
      await flakyLines(
        repo,
        steps.map((step, index) => run(f, step, index)),
      ),
    ).toEqual([{ name: 'test', test: '(log gone)', count: 1, last: '2026-10-14T02:00:00.000Z' }]);
    const result: Awaited<ReturnType<typeof cli>> = await cli(f, ['log', log]);
    expect(result.code).not.toBe(0);
    expect(result.stderr).toContain(log);
  } finally {
    f.clean();
  }
});

test('flaky lists a command red then green on the same tree by failed test, and nothing else', async (): Promise<void> => {
  const f: Fixture = await fixture();
  try {
    const repo: Repo = readRepo(f.repo, f.root);
    const redLog: string = resolve(f.root, 'issues/open/issue/leaf/red.log');
    mkdirSync(resolve(f.root, 'issues/open/issue/leaf'), { recursive: true });
    writeFileSync(
      redLog,
      'test:owner | (pass) fine [1.00ms]\ntest:owner | (fail) browser owner > dies with run [5012.00ms]\n',
    );
    const green: string = resolve(f.root, 'issues/open/issue/leaf/green.log');
    const steps: Step[] = [
      // Listed: red then green on tree A, recorded out of order so only end time orders them.
      { tree: 'A', command: 'bun test', exit: 0, log: green, end: '2026-10-14T02:00:00.000Z' },
      { tree: 'A', command: 'bun test', exit: 1, log: redLog, end: '2026-10-14T01:00:00.000Z' },
      // Not listed: red then red, green only, a different command, setup failed, never finished.
      { tree: 'B', command: 'bun test', exit: 1, log: redLog, end: '2026-10-14T01:00:00.000Z' },
      { tree: 'B', command: 'bun test', exit: 1, log: redLog, end: '2026-10-14T02:00:00.000Z' },
      { tree: 'C', command: 'bun test', exit: 0, log: green, end: '2026-10-14T01:00:00.000Z' },
      { tree: 'D', command: 'bun test', exit: 1, log: redLog, end: '2026-10-14T01:00:00.000Z' },
      { tree: 'D', command: 'bun test --other', exit: 0, log: green, end: '2026-10-14T02:00:00.000Z' },
      { tree: 'E', command: 'bun test', exit: 1, log: redLog, end: '2026-10-14T01:00:00.000Z', setup: 1 },
      { tree: 'E', command: 'bun test', exit: 0, log: green, end: '2026-10-14T02:00:00.000Z' },
      { tree: 'F', command: 'bun test', exit: 1, log: redLog },
      { tree: 'F', command: 'bun test', exit: 0, log: green, end: '2026-10-14T02:00:00.000Z' },
    ];
    expect(
      await flakyLines(
        repo,
        steps.map((step, index) => run(f, step, index)),
      ),
    ).toEqual([{ name: 'test', test: 'browser owner > dies with run', count: 1, last: '2026-10-14T02:00:00.000Z' }]);
  } finally {
    f.clean();
  }
});

test('flaky lists failed test names from plain and packed red logs, fails on broken archives and reports a member an archive lacks as gone', async (): Promise<void> => {
  const f: Fixture = await fixture();
  try {
    const repo: Repo = readRepo(f.repo, f.root);
    const dir: string = leaf(f, 'leaf', 'merge');
    const content: string =
      'test:owner | (pass) fine [1.00ms]\ntest:owner | (fail) browser owner > dies with run [5012.00ms]\ntest:owner | (fail) browser owner > flakes on retry [3.00ms]\n';
    const log: string = resolve(dir, 'check-test.log');
    writeFileSync(log, content);
    const green: string = resolve(dir, 'check-green.log');
    const flip: Step[] = [
      { tree: 'A', command: 'bun test', exit: 1, log, end: '2026-10-14T01:00:00.000Z' },
      { tree: 'A', command: 'bun test', exit: 0, log: green, end: '2026-10-14T02:00:00.000Z' },
    ];
    const names: { name: string; test: string; count: number; last: string }[] = [
      { name: 'test', test: 'browser owner > dies with run', count: 1, last: '2026-10-14T02:00:00.000Z' },
      { name: 'test', test: 'browser owner > flakes on retry', count: 1, last: '2026-10-14T02:00:00.000Z' },
    ];
    expect(
      (
        await flakyLines(
          repo,
          flip.map((step, index) => run(f, step, index)),
        )
      ).sort((a, b) => a.test.localeCompare(b.test)),
    ).toEqual(names);

    rmSync(log);
    await packEvidence(dirname(dir), { 'leaf/check-test.log': content });
    expect(
      (
        await flakyLines(
          repo,
          flip.map((step, index) => run(f, step, index)),
        )
      ).sort((a, b) => a.test.localeCompare(b.test)),
    ).toEqual(names);

    const gone: Step[] = [
      {
        tree: 'A',
        command: 'bun test',
        exit: 1,
        log: resolve(f.root, 'issues/open/none/leaf/x.log'),
        end: '2026-10-14T01:00:00.000Z',
      },
      { tree: 'A', command: 'bun test', exit: 0, log: green, end: '2026-10-14T02:00:00.000Z' },
    ];
    expect(
      await flakyLines(
        repo,
        gone.map((step, index) => run(f, step, index)),
      ),
    ).toEqual([{ name: 'test', test: '(log gone)', count: 1, last: '2026-10-14T02:00:00.000Z' }]);

    const broken: string = resolve(f.root, 'issues/open/bad/evidence.tar.zst');
    mkdirSync(resolve(f.root, 'issues/open/bad'), { recursive: true });
    writeFileSync(broken, Buffer.from('not a zstd archive'));
    const brokenRun: Step[] = [
      {
        tree: 'A',
        command: 'bun test',
        exit: 1,
        log: resolve(f.root, 'issues/open/bad/leaf/check.log'),
        end: '2026-10-14T01:00:00.000Z',
      },
      { tree: 'A', command: 'bun test', exit: 0, log: green, end: '2026-10-14T02:00:00.000Z' },
    ];
    await expect(
      flakyLines(
        repo,
        brokenRun.map((step, index) => run(f, step, index)),
      ),
    ).rejects.toThrow(broken);

    const present: string = resolve(f.root, 'issues/open/present');
    await packEvidence(present, { 'other.log': 'x' });
    const absent: Step[] = [
      {
        tree: 'A',
        command: 'bun test',
        exit: 1,
        log: resolve(f.root, 'issues/open/present/leaf/check.log'),
        end: '2026-10-14T01:00:00.000Z',
      },
      { tree: 'A', command: 'bun test', exit: 0, log: green, end: '2026-10-14T02:00:00.000Z' },
    ];
    expect(
      await flakyLines(
        repo,
        absent.map((step, index) => run(f, step, index)),
      ),
    ).toEqual([{ name: 'test', test: '(log gone)', count: 1, last: '2026-10-14T02:00:00.000Z' }]);
  } finally {
    f.clean();
  }
});

// A legacy row without stored names keeps an owner's older archive readable for flaky after
// completion deletes the plain log the archive never held.
test('flaky reports a legacy red log as gone after completion deletes it beside an older archive', async (): Promise<void> => {
  const f: Fixture = await fixture();
  try {
    const dir: string = leaf(f, 'leaf', 'merge', holding(f));
    await packEvidence(dirname(dir), { 'leaf/old.log': 'old\n' });
    const log: string = resolve(dir, 'check-test.log');
    writeFileSync(log, '(fail) alpha\n');
    const green: string = resolve(dir, 'check-green.log');
    seedRun(f, run(f, { tree: 'A', command: 'bun test', exit: 1, log, end: '2026-10-14T01:00:00.000Z' }, 0));
    seedRun(f, run(f, { tree: 'A', command: 'bun test', exit: 0, log: green, end: '2026-10-14T02:00:00.000Z' }, 1));
    const before: Awaited<ReturnType<typeof cli>> = await cli(f, ['flaky']);
    expect(before.code).toBe(0);
    expect(before.stdout).toContain('alpha');
    expect((await cli(f, ['phase', 'leaf', 'merged'])).code).toBe(0);
    const after: Awaited<ReturnType<typeof cli>> = await cli(f, ['flaky']);
    expect(after.code, after.stderr).toBe(0);
    expect(after.stdout).toContain('(log gone)');
    expect(after.stdout).not.toContain('alpha');
  } finally {
    f.clean();
  }
});

test('a failed script names its innermost token, its wrapper adds nothing and a named stream beside it still lists the title', async (): Promise<void> => {
  const f: Fixture = await fixture();
  try {
    const repo: Repo = readRepo(f.repo, f.root);
    const dir: string = leaf(f, 'leaf', 'merge');
    const fanout: string = resolve(dir, 'check-red.log');
    writeFileSync(
      fanout,
      [
        'grp-a | t:custom | Exited with code 3',
        'grp-a | t:named  | (fail) named > breaks [0.18ms]',
        'grp-a | t:named  | Exited with code 1',
        'grp-a | t:sig    | Signaled: SIGTERM',
        'grp-a | Exited with code 3',
        'framework:verify:rest-c | test:variant-parity | Exited with code 1',
        'framework:verify:rest-c | Exited with code 1',
        // Whole-token prefixes only: test:a is not a token prefix of test:ab.
        'test:a | Exited with code 2',
        'test:ab | Exited with code 3',
        // A bare (fail) on no stream suppresses nothing.
        '(fail) bare title [1.00ms]',
      ].join('\n') + '\n',
    );
    const green: string = resolve(dir, 'check-green.log');
    const wrapped: string = resolve(dir, 'check-wrapped.log');
    writeFileSync(wrapped, readFileSync(fanout, 'utf8').replace(/grp-a/g, 'wrap-b'));
    const step = (log: string, exit: number, end: string): Step => ({
      tree: 'A',
      command: 'bun run all',
      exit,
      log,
      end,
    });
    const steps: Step[] = [
      step(fanout, 1, '2026-10-14T01:00:00.000Z'),
      step(green, 0, '2026-10-14T02:00:00.000Z'),
      // The same failed script under another wrapper is the same name.
      step(wrapped, 1, '2026-10-14T03:00:00.000Z'),
      step(green, 0, '2026-10-14T04:00:00.000Z'),
    ];
    expect(
      (
        await flakyLines(
          repo,
          steps.map((item, index) => run(f, item, index)),
        )
      ).sort((a, b) => a.test.localeCompare(b.test)),
    ).toEqual([
      { name: 'test', test: '(script) t:custom', count: 2, last: '2026-10-14T04:00:00.000Z' },
      { name: 'test', test: '(script) test:a', count: 2, last: '2026-10-14T04:00:00.000Z' },
      { name: 'test', test: '(script) test:ab', count: 2, last: '2026-10-14T04:00:00.000Z' },
      { name: 'test', test: '(script) test:variant-parity', count: 2, last: '2026-10-14T04:00:00.000Z' },
      { name: 'test', test: 'bare title', count: 2, last: '2026-10-14T04:00:00.000Z' },
      { name: 'test', test: 'named > breaks', count: 2, last: '2026-10-14T04:00:00.000Z' },
    ]);
  } finally {
    f.clean();
  }
});

test('an unnamed failure takes its stream script, an unnamed without one stays bare, and a title holding a pipe survives', async (): Promise<void> => {
  const f: Fixture = await fixture();
  try {
    const repo: Repo = readRepo(f.repo, f.root);
    const dir: string = leaf(f, 'leaf', 'merge');
    const log: string = resolve(dir, 'check-red.log');
    writeFileSync(
      log,
      [
        'framework:verify:rest-a      | test:emdash-kit     | (fail) (unnamed) [7668.89ms]',
        'framework:verify:rest-a      | test:emdash-kit     | (fail) (unnamed) [7201.11ms]',
        'framework:verify:rest-a      | test:emdash-kit     | Exited with code 1',
        'framework:verify:rest-a      | Exited with code 1',
        '(fail) (unnamed) [4.00ms]',
        '(fail) outer | (fail) inner [2.00ms]',
      ].join('\n') + '\n',
    );
    const green: string = resolve(dir, 'check-green.log');
    const steps: Step[] = [
      { tree: 'A', command: 'bun test', exit: 1, log, end: '2026-10-14T01:00:00.000Z' },
      { tree: 'A', command: 'bun test', exit: 0, log: green, end: '2026-10-14T02:00:00.000Z' },
    ];
    expect(
      (
        await flakyLines(
          repo,
          steps.map((item, index) => run(f, item, index)),
        )
      ).sort((a, b) => a.test.localeCompare(b.test)),
    ).toEqual([
      { name: 'test', test: '(unnamed)', count: 1, last: '2026-10-14T02:00:00.000Z' },
      { name: 'test', test: '(unnamed) test:emdash-kit', count: 1, last: '2026-10-14T02:00:00.000Z' },
      { name: 'test', test: 'outer | (fail) inner', count: 1, last: '2026-10-14T02:00:00.000Z' },
    ]);
  } finally {
    f.clean();
  }
});

test('a recorded log outside the issues grammar reads as a plain file while a missing one is still gone', async (): Promise<void> => {
  const f: Fixture = await fixture();
  try {
    const repo: Repo = readRepo(f.repo, f.root);
    const held: string = resolve(f.home, 'chart/direct/check-test-1.log');
    mkdirSync(resolve(f.home, 'chart/direct'), { recursive: true });
    writeFileSync(held, '(fail) alpha\n');
    const missing: string = resolve(f.home, 'chart/direct/check-test-2.log');
    const green: string = resolve(f.home, 'chart/direct/check-green.log');
    const steps: Step[] = [
      { tree: 'A', command: 'bun test', exit: 1, log: held, end: '2026-10-14T01:00:00.000Z' },
      { tree: 'A', command: 'bun test', exit: 0, log: green, end: '2026-10-14T02:00:00.000Z' },
      { tree: 'B', command: 'bun test', exit: 1, log: missing, end: '2026-10-14T03:00:00.000Z' },
      { tree: 'B', command: 'bun test', exit: 0, log: green, end: '2026-10-14T04:00:00.000Z' },
    ];
    expect(
      (
        await flakyLines(
          repo,
          steps.map((item, index) => run(f, item, index)),
        )
      ).sort((a, b) => a.test.localeCompare(b.test)),
    ).toEqual([
      { name: 'test', test: '(log gone)', count: 1, last: '2026-10-14T04:00:00.000Z' },
      { name: 'test', test: 'alpha', count: 1, last: '2026-10-14T02:00:00.000Z' },
    ]);
    seedRun(f, run(f, steps[0], 10));
    seedRun(f, run(f, steps[1], 11));
    seedRun(f, run(f, steps[2], 12));
    seedRun(f, run(f, steps[3], 13));
    const result: Awaited<ReturnType<typeof cli>> = await cli(f, ['flaky']);
    expect(result.code).toBe(0);
    expect(result.stdout).toContain('alpha');
    expect(result.stdout).toContain('(log gone)');
  } finally {
    f.clean();
  }
});

test('a stored failures name survives its red log while a fieldless row still reads its log', async (): Promise<void> => {
  const f: Fixture = await fixture();
  try {
    const repo: Repo = readRepo(f.repo, f.root);
    const dir: string = leaf(f, 'leaf', 'merge');
    const storedLog: string = resolve(dir, 'check-stored.log');
    writeFileSync(storedLog, '(fail) alpha\n');
    rmSync(storedLog);
    const goneLog: string = resolve(dir, 'check-gone.log');
    const green: string = resolve(dir, 'check-green.log');
    const steps: Step[] = [
      // The stored names answer for the red run whose log is gone; no log is opened.
      { tree: 'A', command: 'bun test', exit: 1, log: storedLog, end: '2026-10-14T01:00:00.000Z', failures: ['alpha'] },
      { tree: 'A', command: 'bun test', exit: 0, log: green, end: '2026-10-14T02:00:00.000Z' },
      // A row without the field keeps reading its log and reports a retired one as gone.
      { tree: 'B', command: 'bun test', exit: 1, log: goneLog, end: '2026-10-14T01:00:00.000Z' },
      { tree: 'B', command: 'bun test', exit: 0, log: green, end: '2026-10-14T04:00:00.000Z' },
    ];
    expect(
      (
        await flakyLines(
          repo,
          steps.map((step, index) => run(f, step, index)),
        )
      ).sort((a, b) => a.test.localeCompare(b.test)),
    ).toEqual([
      { name: 'test', test: '(log gone)', count: 1, last: '2026-10-14T04:00:00.000Z' },
      { name: 'test', test: 'alpha', count: 1, last: '2026-10-14T02:00:00.000Z' },
    ]);
    seedRun(f, run(f, steps[0], 10));
    seedRun(f, run(f, steps[1], 11));
    seedRun(f, run(f, steps[2], 12));
    seedRun(f, run(f, steps[3], 13));
    const result: Awaited<ReturnType<typeof cli>> = await cli(f, ['flaky']);
    expect(result.code).toBe(0);
    expect(result.stdout).toContain('alpha');
    expect(result.stdout).toContain('(log gone)');
  } finally {
    f.clean();
  }
});

test('a reused green entry adds no flip, while a real later green still records one', async (): Promise<void> => {
  const f: Fixture = await fixture();
  try {
    const repo: Repo = readRepo(f.repo, f.root);
    const dir: string = leaf(f, 'leaf', 'merge');
    const redLog: string = resolve(dir, 'check-red.log');
    writeFileSync(redLog, '(fail) alpha\n');
    const greenLog: string = resolve(dir, 'check-green.log');
    const steps: Step[] = [
      { tree: 'A', command: 'bun test', exit: 1, log: redLog, end: '2026-10-14T01:00:00.000Z' },
      // Reused receipt copies of the same green add no observation.
      {
        tree: 'A',
        command: 'bun test',
        exit: 0,
        log: greenLog,
        end: '2026-10-14T02:00:00.000Z',
        reused: 'earlier-green',
      },
      // A real green run of the command records the flip.
      { tree: 'A', command: 'bun test', exit: 0, log: greenLog, end: '2026-10-14T03:00:00.000Z' },
    ];
    expect(
      await flakyLines(
        repo,
        steps.map((step, index) => run(f, step, index)),
      ),
    ).toEqual([{ name: 'test', test: 'alpha', count: 1, last: '2026-10-14T03:00:00.000Z' }]);
  } finally {
    f.clean();
  }
});

test('a rerun that saves a red tree counts its recovery once and keeps the earlier red names', async (): Promise<void> => {
  const f: Fixture = await fixture();
  try {
    const repo: Repo = readRepo(f.repo, f.root);
    const first = { exit: 1, log: '/gone/first.log', failures: ['alpha', 'beta'] };
    const second = { exit: 1, log: '/gone/second.log', failures: ['alpha'] };
    const steps: Step[] = [
      {
        tree: 'A',
        command: 'bun test',
        exit: 1,
        log: '/gone/a.log',
        end: '2026-10-14T01:00:00.000Z',
        failures: ['alpha', 'beta'],
        rerun: first,
      },
      { tree: 'A', command: 'bun test', exit: 0, log: '/gone/b.log', end: '2026-10-14T02:00:00.000Z', rerun: second },
    ];
    expect(
      (
        await flakyLines(
          repo,
          steps.map((step, index) => run(f, step, index)),
        )
      ).sort((a, b) => a.test.localeCompare(b.test)),
    ).toEqual([
      { name: 'test', test: 'alpha', count: 1, last: '2026-10-14T02:00:00.000Z' },
      { name: 'test', test: 'beta', count: 1, last: '2026-10-14T02:00:00.000Z' },
    ]);
  } finally {
    f.clean();
  }
});

test('a rerun row counts each first-run failure its rerun passed as one flip', async (): Promise<void> => {
  const f: Fixture = await fixture();
  try {
    const repo: Repo = readRepo(f.repo, f.root);
    const rerun = { exit: 1, log: '/gone/first.log', failures: ['alpha', 'beta'] };
    const steps: Step[] = [
      { tree: 'A', command: 'bun test', exit: 0, log: '/gone/a.log', end: '2026-10-14T01:00:00.000Z', rerun },
      {
        tree: 'B',
        command: 'bun test',
        exit: 1,
        log: '/gone/b.log',
        end: '2026-10-14T02:00:00.000Z',
        failures: ['beta'],
        rerun,
      },
    ];
    expect(
      (
        await flakyLines(
          repo,
          steps.map((step, index) => run(f, step, index)),
        )
      ).sort((a, b) => a.test.localeCompare(b.test)),
    ).toEqual([
      { name: 'test', test: 'alpha', count: 2, last: '2026-10-14T02:00:00.000Z' },
      { name: 'test', test: 'beta', count: 1, last: '2026-10-14T01:00:00.000Z' },
    ]);
  } finally {
    f.clean();
  }
});

test('flaky --since keeps flips whose green run ends at or after the UTC midnight and counts in-window flips only', async (): Promise<void> => {
  const f: Fixture = await fixture();
  try {
    const redLog: string = resolve(f.root, 'issues/open/issue/leaf/red.log');
    mkdirSync(resolve(f.root, 'issues/open/issue/leaf'), { recursive: true });
    writeFileSync(redLog, '(fail) alpha\n(fail) beta\n');
    const green: string = resolve(f.root, 'issues/open/issue/leaf/green.log');
    const steps: Step[] = [
      // alpha: out-of-window pair (green end before the date), a second pair also ending before the edge, then one in-window pair.
      { tree: 'A', command: 'bun test', exit: 1, log: redLog, end: '2026-10-14T20:00:00.000Z', failures: ['alpha'] },
      { tree: 'A', command: 'bun test', exit: 0, log: green, end: '2026-10-14T21:00:00.000Z' },
      { tree: 'A', command: 'bun test', exit: 1, log: redLog, end: '2026-10-15T20:00:00.000Z', failures: ['alpha'] },
      { tree: 'A', command: 'bun test', exit: 0, log: green, end: '2026-10-15T23:00:00.000Z' },
      { tree: 'A', command: 'bun test', exit: 1, log: redLog, end: '2026-10-16T00:30:00.000Z', failures: ['alpha'] },
      { tree: 'A', command: 'bun test', exit: 0, log: green, end: '2026-10-16T01:00:00.000Z' },
      // beta: a single in-window pair whose green end is exactly the midnight edge.
      { tree: 'B', command: 'bun test', exit: 1, log: redLog, end: '2026-10-15T20:00:00.000Z', failures: ['beta'] },
      { tree: 'B', command: 'bun test', exit: 0, log: green, end: '2026-10-16T00:00:00.000Z' },
    ];
    const runs: VerifyRun[] = steps.map((step, index) => run(f, step, index));
    for (const item of runs) seedRun(f, item);
    const result: Awaited<ReturnType<typeof cli>> = await cli(f, ['flaky', '--since', '2026-10-16']);
    expect(result.code).toBe(0);
    expect(result.stdout).toBe('1 2026-10-16T01:00:00.000Z test alpha\n1 2026-10-16T00:00:00.000Z test beta');
    const bare: Awaited<ReturnType<typeof cli>> = await cli(f, ['flaky']);
    expect(bare.code).toBe(0);
    expect(bare.stdout).toBe('3 2026-10-16T01:00:00.000Z test alpha\n1 2026-10-16T00:00:00.000Z test beta');
  } finally {
    f.clean();
  }
});

test('flaky --since drops a flip whose green end is before the date and refuses a bad date before any state work', async (): Promise<void> => {
  const f: Fixture = await fixture();
  try {
    const redLog: string = resolve(f.root, 'issues/open/issue/leaf/red.log');
    mkdirSync(resolve(f.root, 'issues/open/issue/leaf'), { recursive: true });
    writeFileSync(redLog, '(fail) alpha\n');
    const green: string = resolve(f.root, 'issues/open/issue/leaf/green.log');
    const steps: Step[] = [
      { tree: 'A', command: 'bun test', exit: 1, log: redLog, end: '2026-10-14T01:00:00.000Z', failures: ['alpha'] },
      { tree: 'A', command: 'bun test', exit: 0, log: green, end: '2026-10-15T23:59:59.000Z' },
    ];
    for (const [index, step] of steps.entries()) seedRun(f, run(f, step, index));
    const dropped: Awaited<ReturnType<typeof cli>> = await cli(f, ['flaky', '--since', '2026-10-16']);
    expect(dropped.code).toBe(0);
    expect(dropped.stdout).toBe('');
    for (const bad of [
      ['flaky', '--since', 'not-a-date'],
      ['flaky', '--since', '2026-13-01'],
      ['flaky', '--since'],
      ['flaky', '--since', '2026-10-16', 'extra'],
    ]) {
      const refused: Awaited<ReturnType<typeof cli>> = await cli(f, bad);
      expect(refused.code).not.toBe(0);
      expect(refused.stderr).toContain('akrogon flaky [--since <YYYY-MM-DD>]');
    }
  } finally {
    f.clean();
  }
});

// A stopped leg's failure names (done-criterion 7 of land-leg-deadline): today's scan names
// without `(no test name)`, plus one `(script) <name>` per innermost in-flight chain. A chain is
// in flight when it printed output and is not finished; it is finished by its own `Done in` line,
// its own `Exited with code` line, or an ancestor's `Done in` line. An ancestor's
// `Exited with code` finishes nothing below it, and an earlier `(fail)` line on the same chain
// does not hide its in-flight name.
test('a deadline scan names the innermost in-flight chain of the kept 2026-12-05 framework log', () => {
  const fixture: string = readFileSync(resolve(import.meta.dir, 'fixtures/deadline-core-lane-b.log'), 'utf8');
  expect(deadlineScan(fixture)).toEqual({
    names: [
      'private browser boundary > after a font check ends its private browser and runtime are gone; the version read cleans up the same way',
      '(script) framework:core-lane-b',
      '(script) test:satellite-network',
    ],
    inflight: ['test:satellite-network'],
  });
});

test('a deadline scan finishes chains by their own or ancestor finish lines only', () => {
  // Own Exited lines finish their own chains only: with every chain below lane-b finished and
  // lane-b itself still in flight, the innermost in-flight chain is lane-b itself.
  expect(
    deadlineScan(
      [
        'lane-b | test:a | some output',
        'lane-b | test:b | more output',
        'lane-b | test:a | Exited with code 0',
        'lane-b | test:b | Exited with code 1',
      ].join('\n'),
    ),
  ).toEqual({ names: ['(script) test:b', '(script) lane-b'], inflight: ['lane-b'] });

  // The parent's own Done in finishes the children: nothing is in flight.
  expect(
    deadlineScan(
      ['lane-b | test:a | some output', 'lane-b | test:b | more output', 'lane-b | Done in 2.00s'].join('\n'),
    ).inflight,
  ).toEqual([]);
  expect(deadlineScan(['lane-b | test:a | some output', 'lane-b | Done in 2.00s'].join('\n')).names).toEqual([
    '(no test name)',
  ]);

  // An ancestor's Exited with code finishes nothing below it: the child is the innermost in flight.
  // The scan reads output written before the stop, so the ancestor's own nonzero exit is a real
  // script failure of the same scan, beside the in-flight child.
  expect(deadlineScan(['lane-b | test:a | some output', 'lane-b | Exited with code 143'].join('\n'))).toEqual({
    names: ['(script) lane-b', '(script) test:a'],
    inflight: ['test:a'],
  });

  // An earlier (fail) on the same chain does not hide the chain's in-flight name.
  expect(
    deadlineScan(['lane-b | test:a | (fail) breaks here [1.00ms]', 'lane-b | test:a | still hanging'].join('\n')),
  ).toEqual({ names: ['breaks here', '(script) test:a'], inflight: ['test:a'] });

  // Two in-flight chains list once each in first-output order.
  expect(
    deadlineScan(['lane-a | test:x | hanging', 'lane-b | test:y | hanging too', 'lane-a | test:x | again'].join('\n'))
      .inflight,
  ).toEqual(['test:x', 'test:y']);

  // Output that prints no chain at all names nothing in flight.
  expect(deadlineScan('some plain output\nanother line').inflight).toEqual([]);
  expect(deadlineScan('').names).toEqual(['(no test name)']);
});
