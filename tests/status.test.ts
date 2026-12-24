import { test, expect } from 'bun:test';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  symlinkSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import { resolve } from 'node:path';
import { fixture, cli, leaf, yaml, procFixture, registerTemp, type Fixture } from './helpers';
import { event, log, mergeRecord, needs, prompt, register, seedRunRecord, snapshot, timings } from './status-fixture';
import { command, type Result } from '../src/shell';
import { z } from 'zod';
import { readState, saveState, stateSchema, type State } from '../src/state';

// The Listener and Watcher lines read the host's systemd user manager and hc sessions; tests/hc-status.test.ts
// covers them on a fake systemctl, so exact board comparisons here leave them out.
function withoutLiveness(stdout: string): string {
  return stdout
    .split('\n')
    .filter((line: string) => !/^(Listener|Watcher): /.test(line))
    .join('\n');
}

const columns: string[] = ['LEAF', 'PHASE', 'TIME', 'BLOCKED BY', 'NOTE', 'TURN'];
function cell(output: string, row: string, name: string): string {
  const lines: string[] = output.split('\n');
  const header: string = lines
    .slice(0, lines.indexOf(row))
    .findLast((line) => columns.every((title) => line.includes(title)))!;
  const index: number = columns.indexOf(name);
  const start: number = header.indexOf(name);
  const end: number = index + 1 < columns.length ? header.indexOf(columns[index + 1]) : row.length;
  return row.slice(start, end).trim();
}
function leafRow(output: string, slug: string): string {
  return output.split('\n').find((line) => new RegExp(`^\\s*${slug}\\s`).test(line))!;
}

test('overview reads multiple repos outside git, retains hierarchy and recorded fields without writes', async () => {
  const f: Fixture = await fixture();
  const g: Fixture = await fixture();
  try {
    register(f, { [f.repo]: f.root, other: g.root });
    const failed: string = leaf(
      f,
      'broken',
      'failed',
      {
        done: ['A'],
        attempts: { A: 2, B: 3 },
        fix_rounds: 2,
        verdict: { A: 'fix', B: 'nits' },
        tab: 'w1:t9',
        'blocked-by': ['missing'],
      },
      'epic/job',
    );
    leaf(f, 'ordinary', 'implement');
    const closed: string = leaf(f, 'closed-leaf', 'merged', {}, 'finished');
    mkdirSync(resolve(f.root, 'issues/closed'));
    renameSync(resolve(closed, '..'), resolve(f.root, 'issues/closed/finished'));
    leaf(g, 'remote-leaf', 'check.review', { repo: 'other' });
    mkdirSync(resolve(failed, 'plan.md'));
    mkdirSync(resolve(failed, 'review-A.md'));
    const at: number = Date.now();
    log(f, [
      event(f, 'broken', 'failed', 40, '', at),
      event(f, 'broken', 'implement', 1, '', at),
      event(f, 'broken', 'failed', 7, '', at),
      event(f, 'ordinary', 'failed', 0, '', at),
    ]);
    timings(f, [prompt(f, 'broken', 30, 'delivered', at)]);
    const env: NodeJS.ProcessEnv = procFixture(f).env;
    const before: Record<string, string> = snapshot(resolve(f.root, 'issues'));
    const otherBefore: Record<string, string> = snapshot(resolve(g.root, 'issues'));
    const result: Result = await cli(f, ['status'], f.home, env);
    expect(result.code).toBe(0);
    const rows: string[] = result.stdout.split('\n');
    const row: string = leafRow(result.stdout, 'broken');
    expect(rows[0]).toContain(f.repo);
    expect(rows[0]).toContain('broken');
    expect(cell(result.stdout, row, 'PHASE')).toBe('failed');
    const noteText: string = cell(result.stdout, row, 'NOTE');
    expect(noteText).toContain('done A');
    expect(noteText).toContain('A:2 B:3');
    expect(noteText).toContain('fix rounds 2');
    expect(noteText).toContain('A:fix');
    expect(noteText).toContain('B:nits');
    expect(noteText).not.toContain('w1:t9');
    expect(cell(result.stdout, row, 'BLOCKED BY')).toBe('missing');
    expect(cell(result.stdout, row, 'TIME')).toBe('0h 23m');
    const epic: number = rows.findIndex((line) => line.trim() === 'epic');
    const job: number = rows.findIndex((line) => line.trim() === 'job');
    const broken: number = rows.indexOf(row);
    expect(epic).toBeGreaterThan(0);
    expect(job).toBeGreaterThan(epic);
    expect(broken).toBeGreaterThan(job);
    expect(rows[job].search(/\S/)).toBeGreaterThan(rows[epic].search(/\S/));
    expect(row.search(/\S/)).toBeGreaterThan(rows[job].search(/\S/));
    expect(result.stdout).toContain('remote-leaf');
    expect(result.stdout).not.toContain('closed-leaf');
    expect(result.stdout).not.toContain('no open leaves');
    expect(rows.filter((line) => /^\s*\S+\s+failed\b/.test(line))).toHaveLength(1);
    const ordinary: string = leafRow(result.stdout, 'ordinary');
    expect(cell(result.stdout, ordinary, 'PHASE')).toBe('implement');
    expect(cell(result.stdout, ordinary, 'NOTE')).toBe('');
    expect(cell(result.stdout, ordinary, 'BLOCKED BY')).toBe('');
    expect(cell(result.stdout, ordinary, 'TIME')).toBe('-');
    expect(snapshot(resolve(f.root, 'issues'))).toEqual(before);
    expect(snapshot(resolve(g.root, 'issues'))).toEqual(otherBefore);
  } finally {
    f.clean();
    g.clean();
  }
});

test('time runs from the first delivered prompt to now for a running leaf and is unavailable without one', async () => {
  const f: Fixture = await fixture();
  try {
    leaf(f, 'timed', 'implement');
    const first: string = (await cli(f, ['status'])).stdout;
    expect(first).not.toContain('AGE');
    expect(cell(first, leafRow(first, 'timed'), 'TIME')).toBe('-');
    for (const lines of [[], [prompt(f, 'timed', 30, 'failed')], [prompt(f, 'other', 30)]]) {
      timings(f, lines);
      const result: Result = await cli(f, ['status']);
      expect(result.code).toBe(0);
      expect(cell(result.stdout, leafRow(result.stdout, 'timed'), 'TIME')).toBe('-');
    }
    timings(f, [prompt(f, 'timed', 40, 'failed'), prompt(f, 'timed', 12), prompt(f, 'timed', 5)]);
    const aged: string = (await cli(f, ['status'])).stdout;
    expect(cell(aged, leafRow(aged, 'timed'), 'TIME')).toBe('0h 12m');
  } finally {
    f.clean();
  }
});

test('time for a merged or failed leaf stops at its move into that phase and does not grow', async () => {
  const f: Fixture = await fixture();
  try {
    leaf(f, 'landed', 'merged');
    leaf(f, 'broke', 'failed');
    leaf(f, 'unmoved', 'merged');
    leaf(f, 'reversed', 'failed');
    const at: number = Date.now();
    const write = (shift: number): void => {
      timings(f, [
        prompt(f, 'landed', 1100 + shift, 'delivered', at),
        prompt(f, 'broke', 40 + shift, 'delivered', at),
        prompt(f, 'unmoved', 20 + shift, 'delivered', at),
        prompt(f, 'reversed', 10 + shift, 'delivered', at),
      ]);
      log(f, [
        event(f, 'landed', 'merged', 52 + shift, '', at),
        event(f, 'broke', 'failed', 11 + shift, '', at),
        event(f, 'reversed', 'failed', 15 + shift, '', at),
      ]);
    };
    write(0);
    const now: string = (await cli(f, ['status'])).stdout;
    write(60);
    const later: string = (await cli(f, ['status'])).stdout;
    for (const output of [now, later]) {
      expect(cell(output, leafRow(output, 'landed'), 'TIME')).toBe('17h 28m');
      expect(cell(output, leafRow(output, 'broke'), 'TIME')).toBe('0h 29m');
      expect(cell(output, leafRow(output, 'unmoved'), 'TIME')).toBe('-');
      expect(cell(output, leafRow(output, 'reversed'), 'TIME')).toBe('-');
    }
  } finally {
    f.clean();
  }
});

for (const directory of ['missing', 'empty']) {
  test(`overview reports no open leaves for a ${directory} open directory without writes`, async () => {
    const f: Fixture = await fixture();
    try {
      register(f, { [f.repo]: f.root });
      const open: string = resolve(f.root, 'issues/open');
      if (directory === 'missing') rmSync(open, { recursive: true });
      const before: Record<string, string> = snapshot(resolve(f.root, 'issues'));
      const result: Result = await cli(f, ['status'], f.home);
      expect(result.code).toBe(0);
      expect(withoutLiveness(result.stdout)).toBe(`${f.repo}\n  no open leaves`);
      expect(result.stderr).toBe('');
      expect(result.stdout.split('\n').filter((line) => /^\s*\S+\s+failed\b/.test(line))).toHaveLength(0);
      expect(existsSync(open)).toBe(directory === 'empty');
      expect(snapshot(resolve(f.root, 'issues'))).toEqual(before);
    } finally {
      f.clean();
    }
  });
}

test('leftovers lists kept paths by reason and host items, skips missing paths and in-use work, and writes nothing', async () => {
  const f: Fixture = await fixture();
  try {
    const keptDir: string = registerTemp(resolve(f.home, 'kept-worktree'));
    mkdirSync(keptDir, { recursive: true });
    writeFileSync(resolve(keptDir, 'file'), 'x');
    const busyDir: string = resolve(f.home, 'busy-worktree');
    mkdirSync(busyDir, { recursive: true });
    const gone: string = resolve(f.home, 'gone-worktree');
    const report: string = resolve(f.home, `reconcile/${f.repo}.json`);
    mkdirSync(resolve(f.home, 'reconcile'), { recursive: true });
    writeFileSync(
      report,
      JSON.stringify({
        kept: [
          { path: keptDir, reason: 'uncommitted changes' },
          { path: gone, reason: 'uncommitted changes' },
          { path: busyDir, reason: 'active leaf' },
          { path: busyDir, reason: 'verify 123 in progress' },
          { path: busyDir, reason: 'live pane inside' },
          { path: busyDir, reason: 'state.batch' },
        ],
      }) + '\n',
    );
    writeFileSync(
      resolve(f.home, 'reconcile-host.json'),
      JSON.stringify({
        kept: [
          { path: 'akrogon-lstray.slice', reason: 'process inside' },
          { path: 'akrogon-lown.slice', reason: 'own slice' },
          { path: 'akrogon-lrun.slice', reason: 'live run record' },
          { path: 'akrogon-ltab.slice', reason: 'live tab' },
          { path: 'akrogon-lpanes.slice', reason: 'pane list unavailable' },
          { path: resolve(f.home, 'host-gone'), reason: 'retired' },
          { path: resolve(f.home, 'host-junk'), reason: 'retired' },
        ],
      }) + '\n',
    );
    mkdirSync(resolve(f.home, 'host-junk'), { recursive: true });
    const before: Record<string, string> = snapshot(f.home);
    const result: Result = await cli(f, ['leftovers'], f.home);
    expect(result.code).toBe(0);
    expect(result.stdout).toBe(
      `${f.repo}\n` +
        '  uncommitted changes\n' +
        '    ~/kept-worktree\n\n' +
        'host\n' +
        '  pane list unavailable\n' +
        '    akrogon-lpanes.slice\n' +
        '  process inside\n' +
        '    akrogon-lstray.slice\n' +
        '  retired\n' +
        '    ~/host-junk',
    );
    const board: Result = await cli(f, ['status'], f.home);
    expect(board.code).toBe(0);
    expect(withoutLiveness(board.stdout)).toBe(`${f.repo}\n  no open leaves`);
    expect(snapshot(f.home)).toEqual(before);
    // Host items still list with zero registered repos.
    const global: object = Bun.YAML.parse(readFileSync(resolve(f.home, 'config.yaml'), 'utf8')) as object;
    yaml(resolve(f.home, 'config.yaml'), { ...global, repos: {} });
    const empty: Result = await cli(f, ['leftovers'], f.home);
    expect(empty.code).toBe(0);
    expect(empty.stdout).toContain('host');
    expect(empty.stdout).toContain('akrogon-lstray.slice');
    expect(empty.stdout).not.toContain(`${f.repo}\n`);
  } finally {
    f.clean();
  }
});

test('leftovers fails naming the kept report when it is invalid or unreadable', async () => {
  const f: Fixture = await fixture();
  const folder: string = resolve(f.home, 'reconcile');
  try {
    mkdirSync(folder, { recursive: true });
    const report: string = resolve(folder, `${f.repo}.json`);
    writeFileSync(report, '{"kept": [');
    const invalid: Result = await cli(f, ['leftovers'], f.home);
    expect(invalid.code).not.toBe(0);
    expect(invalid.stdout).not.toContain('no leftovers');
    expect(invalid.stderr).toContain(report);
    writeFileSync(report, JSON.stringify({ kept: [] }) + '\n');
    chmodSync(folder, 0o600);
    const denied: Result = await cli(f, ['leftovers'], f.home);
    expect(denied.code).not.toBe(0);
    expect(denied.stdout).not.toContain('no leftovers');
    expect(denied.stderr).toContain(report);
  } finally {
    chmodSync(folder, 0o755);
    f.clean();
  }
});

test('incomplete repositories report exact paths before readable trees and exit nonzero', async () => {
  const f: Fixture = await fixture();
  const g: Fixture = await fixture();
  try {
    leaf(g, 'visible', 'implement', { repo: 'good' });
    register(f, { bad: f.root, good: g.root });
    const path: string = leaf(f, 'bad-leaf', 'implement', { repo: 'bad' });
    const state: string = resolve(path, 'state.yaml');
    const original: string = readFileSync(state, 'utf8');
    const verify = async (failingPath: string): Promise<void> => {
      const result: Result = await cli(f, ['status'], f.home);
      expect(result.code).toBe(1);
      const diagnostic: { unreadable: string; path: string } = z
        .object({ unreadable: z.string(), path: z.string() })
        .parse(JSON.parse(result.stdout.split('\n')[0]));
      expect(diagnostic.unreadable).toBe('bad');
      expect(diagnostic.path).toBe(failingPath);
      expect(result.stdout.indexOf('bad')).toBeLessThan(result.stdout.indexOf('visible'));
      expect(result.stdout).toContain('visible');
      expect(result.stdout).not.toContain('no open leaves');
    };
    rmSync(state);
    symlinkSync(resolve(f.home, 'missing-state.yaml'), state);
    await verify(state);
    rmSync(state);
    for (const malformed of ['slug: [', 'slug: bad-leaf\nphase: invalid']) {
      writeFileSync(state, malformed);
      await verify(state);
    }
    writeFileSync(state, original);
    const history: string = resolve(f.root, 'issues/log.jsonl');
    for (const malformed of ['{', '{}', event(f, 'bad-leaf', 'implement', 1).replace('"slot":"B"', '"slot":"D"')]) {
      writeFileSync(history, malformed);
      await verify(history);
    }
    rmSync(history);
    mkdirSync(history);
    await verify(history);
    rmSync(history, { recursive: true });
    const open: string = resolve(f.root, 'issues/open');
    rmSync(open, { recursive: true });
    mkdirSync(resolve(f.root, 'issues/parked/resting'), { recursive: true });
    for (const make of [(): void => undefined, (): void => mkdirSync(open)]) {
      make();
      const empty: Result = await cli(f, ['status'], f.home);
      expect(empty.code).toBe(0);
      expect(empty.stdout).not.toContain('unreadable');
      expect(withoutLiveness(empty.stdout).split('\n')[0]).toBe('bad');
      expect(cell(empty.stdout, leafRow(empty.stdout, 'resting'), 'PHASE')).toBe('parked');
      expect(empty.stdout).not.toContain('no open leaves');
      expect(cell(empty.stdout, leafRow(empty.stdout, 'visible'), 'PHASE')).toBe('implement');
    }
    rmSync(open, { recursive: true });
    writeFileSync(open, 'file');
    await verify(open);
    rmSync(open);
    mkdirSync(open);
    const config: string = resolve(f.root, 'issues/config.yaml');
    for (const malformed of ['checks: [', 'checks: invalid']) {
      writeFileSync(config, malformed);
      await verify(config);
    }
    const missing: string = resolve(f.home, 'missing');
    register(f, { bad: missing, good: g.root });
    await verify(missing);
  } finally {
    f.clean();
    g.clean();
  }
});

test('repo mismatch identifies both keys in overview and detail while healthy repos remain visible', async () => {
  const f: Fixture = await fixture();
  const g: Fixture = await fixture();
  try {
    const path: string = leaf(f, 'wrong-key', 'plan.synthesis', { repo: 'other' });
    leaf(g, 'visible', 'implement', { repo: 'healthy' });
    register(f, { [f.repo]: f.root, healthy: g.root });
    const before: Record<string, string> = snapshot(resolve(f.root, 'issues'));
    const overview: Result = await cli(f, ['status'], f.home);
    expect(overview.code).not.toBe(0);
    const diagnostic: { unreadable: string; path: string; error: string } = z
      .object({ unreadable: z.string(), path: z.string(), error: z.string() })
      .parse(JSON.parse(overview.stdout.split('\n')[0]));
    expect(diagnostic).toMatchObject({ unreadable: f.repo, path: resolve(path, 'state.yaml') });
    expect(overview.stdout).toContain('visible');
    const detail: Result = await cli(f, ['status', 'wrong-key']);
    expect(detail.code).not.toBe(0);
    for (const error of [diagnostic.error, detail.stderr]) {
      expect(error).toContain(path);
      expect(error).toMatch(/stored[^\n]*other/i);
      expect(error).toMatch(new RegExp(`registered[^\\n]*${f.repo}`, 'i'));
    }
    expect(snapshot(resolve(f.root, 'issues'))).toEqual(before);
  } finally {
    f.clean();
    g.clean();
  }
});

test('a leaf with the removed hand_built key is unreadable while healthy repos remain visible', async () => {
  const f: Fixture = await fixture();
  const g: Fixture = await fixture();
  try {
    const legacyPath: string = leaf(f, 'legacy', 'implement', { hand_built: true });
    leaf(g, 'visible', 'implement', { repo: 'healthy' });
    register(f, { [f.repo]: f.root, healthy: g.root });
    const result: Result = await cli(f, ['status'], f.home);
    expect(result.code).not.toBe(0);
    const diagnostic: { unreadable: string; path: string; error: string } = z
      .object({ unreadable: z.string(), path: z.string(), error: z.string() })
      .parse(JSON.parse(result.stdout.split('\n')[0]));
    expect(diagnostic.path).toBe(resolve(legacyPath, 'state.yaml'));
    expect(diagnostic.error).toContain('hand_built');
    expect(result.stdout).toContain('visible');
  } finally {
    f.clean();
    g.clean();
  }
});

test('overview rejects repo mismatches and duplicate slugs within an open repo', async () => {
  const f: Fixture = await fixture();
  try {
    const path: string = leaf(f, 'same', 'implement', { repo: 'wrong' });
    expect((await cli(f, ['status'])).code).not.toBe(0);
    saveState(path, { ...readState(path), repo: f.repo });
    leaf(f, 'same', 'implement', {}, 'another');
    const result: Result = await cli(f, ['status']);
    expect(result.code).not.toBe(0);
    expect(result.stdout).toContain('same');
  } finally {
    f.clean();
  }
});

test('detail resolves authoritative closed state from a worktree, limits history, and never reads prose or writes', async () => {
  const f: Fixture = await fixture();
  try {
    const path: string = leaf(f, 'selected', 'merged');
    mkdirSync(resolve(f.root, 'issues/closed'));
    renameSync(resolve(path, '..'), resolve(f.root, 'issues/closed/issue'));
    const authoritative: string = resolve(f.root, 'issues/closed/issue/selected');
    mkdirSync(resolve(authoritative, 'plan.md'));
    const worktree: string = resolve(f.home, 'worktree');
    await command(['git', 'worktree', 'add', '-b', 'detail', worktree], f.root);
    leaf({ ...f, root: worktree }, 'selected', 'failed');
    log(
      f,
      Array.from({ length: 13 }, (_, index) =>
        event(f, 'selected', index % 2 === 0 ? 'implement' : 'merged', 20 - index, `record-${index}`),
      ).flatMap((line) => [line, event(f, 'other', 'merged', 0)]),
    );
    const env: NodeJS.ProcessEnv = procFixture(f).env;
    const before: Record<string, string> = snapshot(resolve(f.root, 'issues'));
    const inertBefore: Record<string, string> = snapshot(resolve(worktree, 'issues'));
    const result: Result = await cli(f, ['status', 'selected'], worktree, env);
    expect(result.code).toBe(0);
    const stateText: string = result.stdout.split(/^History\s*:\s*$/m)[0];
    expect(stateText).not.toMatch(/^(priority|slot):/m);
    const state: State = stateSchema.parse(Bun.YAML.parse(stateText));
    expect(state).toEqual(readState(authoritative));
    expect(result.stdout).toContain(resolve(authoritative, 'plan.md'));
    const records: { slug: string; head: string; slot: string }[] = result.stdout
      .split(/^History\s*:\s*$/m)[1]
      .split('\n')
      .filter((line) => line.trimStart().startsWith('{'))
      .map((line) => z.object({ slug: z.string(), head: z.string(), slot: z.string() }).parse(JSON.parse(line)));
    expect(records).toHaveLength(10);
    expect(records.map((record) => record.head)).toEqual(
      Array.from({ length: 10 }, (_, index) => `record-${index + 3}`),
    );
    expect(records.every((record) => record.slug === 'selected' && record.slot === 'B')).toBe(true);
    expect(snapshot(resolve(f.root, 'issues'))).toEqual(before);
    expect(snapshot(resolve(worktree, 'issues'))).toEqual(inertBefore);
    rmSync(resolve(f.root, 'issues/log.jsonl'));
    rmSync(resolve(authoritative, 'plan.md'), { recursive: true });
    const noHistory: Result = await cli(f, ['status', 'selected'], worktree, env);
    expect(noHistory.code).toBe(0);
    expect(noHistory.stdout).toContain('unavailable');
    expect(noHistory.stdout).toContain(resolve(authoritative, 'plan.md'));
    expect((await cli(f, ['status', 'missing'], worktree, env)).code).not.toBe(0);
    expect((await cli(f, ['status', 'selected', 'extra'], worktree, env)).code).not.toBe(0);
  } finally {
    f.clean();
  }
});

test('busy durations appear in NOTE for every recorded seat without writes', async () => {
  const f: Fixture = await fixture();
  try {
    const now: number = Date.now();
    leaf(f, 'long', 'implement', {
      busy_since: { A: new Date(now - 62 * 60000).toISOString(), B: new Date(now - 1503 * 60000).toISOString() },
    });
    leaf(f, 'short', 'implement', {
      busy_since: { A: new Date(now - 2 * 60000).toISOString(), B: new Date(now + 60000).toISOString() },
    });
    leaf(f, 'empty', 'implement');
    const env: NodeJS.ProcessEnv = procFixture(f).env;
    const before: Record<string, string> = snapshot(resolve(f.root, 'issues'));
    const result: Result = await cli(f, ['status'], f.home, env);
    expect(result.code).toBe(0);
    expect(cell(result.stdout, leafRow(result.stdout, 'long'), 'NOTE')).toContain('busy A 1h 02m');
    expect(cell(result.stdout, leafRow(result.stdout, 'long'), 'NOTE')).toContain('busy B 25h 03m');
    expect(cell(result.stdout, leafRow(result.stdout, 'short'), 'NOTE')).toContain('busy A 0h 02m');
    expect(cell(result.stdout, leafRow(result.stdout, 'short'), 'NOTE')).toContain('busy B 0h 00m');
    expect(cell(result.stdout, leafRow(result.stdout, 'empty'), 'NOTE')).not.toContain('busy');
    expect(snapshot(resolve(f.root, 'issues'))).toEqual(before);
  } finally {
    f.clean();
  }
});

for (const nesting of ['', 'invalid', 'epic/issue/extra/invalid']) {
  test(`status reports invalid open/${nesting} while showing another repo without writes`, async () => {
    const f: Fixture = await fixture();
    const g: Fixture = await fixture();
    try {
      register(f, { [f.repo]: f.root, good: g.root });
      leaf(g, 'visible', 'implement', { repo: 'good' });
      const source: string = leaf(f, 'invalid', 'implement');
      const path: string = resolve(f.root, 'issues/open', nesting);
      mkdirSync(path, { recursive: true });
      renameSync(resolve(source, 'state.yaml'), resolve(path, 'state.yaml'));
      rmSync(source, { recursive: true });
      const before: Record<string, string> = snapshot(f.root);
      const overview: Result = await cli(f, ['status'], f.home);
      expect(overview.code).toBe(1);
      expect(overview.stdout).toContain(`"unreadable":"${f.repo}"`);
      expect(overview.stdout).toContain(resolve(path, 'state.yaml'));
      expect(overview.stdout).toContain('visible');
      expect(snapshot(f.root)).toEqual(before);
      for (const area of ['open', 'closed']) {
        const detailed: Result = await cli(f, ['status', 'invalid']);
        expect(detailed.code).toBe(1);
        expect(detailed.stderr).toContain(resolve(f.root, 'issues', area, nesting, 'state.yaml'));
        if (area === 'open') renameSync(resolve(f.root, 'issues/open'), resolve(f.root, 'issues/closed'));
      }
      renameSync(resolve(f.root, 'issues/closed'), resolve(f.root, 'issues/open'));
      expect(snapshot(f.root)).toEqual(before);
    } finally {
      f.clean();
      g.clean();
    }
  });
}

for (const owner of ['issue', 'epic/issue']) {
  test(`status identifies dormant ${owner}/resting and prefers open or closed leaves`, async () => {
    const f: Fixture = await fixture();
    try {
      const parked: string = resolve(f.root, 'issues/parked', owner, 'resting');
      mkdirSync(parked, { recursive: true });
      writeFileSync(resolve(parked, 'state.yaml'), 'slug: [');
      const before: Record<string, string> = snapshot(f.root);
      const result: Result = await cli(f, ['status', 'resting']);
      expect(result.code).toBe(1);
      expect(result.stderr).toContain('Missing leaf: resting (parked)');
      for (const slug of ['absent', 'issue', 'epic']) {
        const missing: Result = await cli(f, ['status', slug]);
        expect(missing.code).toBe(1);
        expect(missing.stderr).toContain(`Missing leaf: ${slug}`);
        expect(missing.stderr.split('\n').find((line) => line.startsWith('error: '))).toBe(
          `error: Missing leaf: ${slug}`,
        );
      }
      expect(snapshot(f.root)).toEqual(before);
      leaf(f, 'resting', 'implement');
      for (const area of ['open', 'closed']) {
        const active: Result = await cli(f, ['status', 'resting']);
        expect(active.code).toBe(0);
        expect(active.stdout).toContain('phase: implement');
        if (area === 'open') renameSync(resolve(f.root, 'issues/open'), resolve(f.root, 'issues/closed'));
      }
    } finally {
      f.clean();
    }
  });
}

test('--charts lists every chart with taken counts, fog items, stage and age', async () => {
  const f: Fixture = await fixture();
  try {
    const store: string = resolve(f.root, 'issues/chart');
    mkdirSync(resolve(store, 'routed/forks'), { recursive: true });
    writeFileSync(
      resolve(store, 'routed/CHART.md'),
      '# Chart: routed\n\n## Forks taken\n- one\n\n## Fog\n- a gap\n- another\n\nHanded off 2026-09-11\n',
    );
    writeFileSync(resolve(store, 'routed/forks/one.md'), '# One\n\n## Question\nq\n\n## Taken\nyes\n');
    writeFileSync(resolve(store, 'routed/forks/two.md'), '# Two\n\n## Question\nq\n\n## Taken\n');
    mkdirSync(resolve(store, 'blank'), { recursive: true });
    writeFileSync(resolve(store, 'blank/CHART.md'), '# Chart: blank\n\n## Fog\n- None.\n');
    const result: Result = await cli(f, ['status', '--charts']);
    expect(result.code).toBe(0);
    expect(result.stdout).not.toContain('no open leaves');
    const routed: string = result.stdout.split('\n').find((line) => /^\s*routed\s/.test(line))!;
    expect(routed).toMatch(/routed\s+1\/2\s+2\s+handed off\s+\d+m$/);
    const blank: string = result.stdout.split('\n').find((line) => /^\s*blank\s/.test(line))!;
    expect(blank).toMatch(/blank\s+0\/0\s+0\s+empty\s+\d+m$/);
    expect((await cli(f, ['status', 'x', '--charts'])).code).not.toBe(0);
    rmSync(store, { recursive: true });
    expect(withoutLiveness((await cli(f, ['status', '--charts'])).stdout)).toBe(`${f.repo}\n  no charts`);
  } finally {
    f.clean();
  }
});

test('--charts derives stage from last terminal marker line', async () => {
  const f: Fixture = await fixture();
  try {
    const store: string = resolve(f.root, 'issues/chart');
    mkdirSync(resolve(store, 'trailing'), { recursive: true });
    writeFileSync(
      resolve(store, 'trailing/CHART.md'),
      '# Chart: trailing\n\n## Fog\n- None.\n\nHanded off 2026-09-11 into foo\n',
    );
    mkdirSync(resolve(store, 'forward'), { recursive: true });
    writeFileSync(
      resolve(store, 'forward/CHART.md'),
      '# Chart: forward\n\n## Fog\n- None.\n\nHeld 2026-09-15: waiting\n\nHanded off 2026-09-17\n',
    );
    mkdirSync(resolve(store, 'backward'), { recursive: true });
    writeFileSync(
      resolve(store, 'backward/CHART.md'),
      '# Chart: backward\n\n## Fog\n- None.\n\nHanded off 2026-09-11\n\nHeld 2026-09-15: waiting\n',
    );
    mkdirSync(resolve(store, 'buried'), { recursive: true });
    writeFileSync(
      resolve(store, 'buried/CHART.md'),
      '# Chart: buried\n\n## Fog\n- None.\n\n## Off route\n- Closed the gap on x\n',
    );
    mkdirSync(resolve(store, 'shuttered/forks'), { recursive: true });
    writeFileSync(
      resolve(store, 'shuttered/CHART.md'),
      '# Chart: shuttered\n\n## Fog\n- None.\n\nClosed 2026-09-12: done\n',
    );
    writeFileSync(resolve(store, 'shuttered/forks/keep.md'), '# Keep\n\n## Question\nq\n\n## Taken\n');
    const result: Result = await cli(f, ['status', '--charts']);
    expect(result.code).toBe(0);
    const row = (name: string): string =>
      result.stdout.split('\n').find((line) => new RegExp(`^\\s*${name}\\s`).test(line))!;
    expect(row('trailing')).toMatch(/trailing\s+0\/0\s+0\s+handed off\s+\d+m$/);
    expect(row('forward')).toMatch(/forward\s+0\/0\s+0\s+handed off\s+\d+m$/);
    expect(row('backward')).toMatch(/backward\s+0\/0\s+0\s+held\s+\d+m$/);
    expect(row('buried')).toMatch(/buried\s+0\/0\s+0\s+empty\s+\d+m$/);
    expect(row('shuttered')).toMatch(/shuttered\s+0\/1\s+0\s+closed\s+\d+m$/);
    rmSync(store, { recursive: true });
    mkdirSync(store, { recursive: true });
    writeFileSync(resolve(store, 'CHART.md'), '# Chart: solo\n\n## Fog\n- None.\n\nHeld 2026-09-15: waiting\n');
    const single: Result = await cli(f, ['status', '--charts']);
    expect(single.code).toBe(0);
    const solo: string = single.stdout.split('\n').find((line) => /^\s*chart\s/.test(line))!;
    expect(solo).toMatch(/chart\s+0\/0\s+0\s+held\s+\d+m$/);
  } finally {
    f.clean();
  }
});

test('--reports prints each open report with the owner the leaf and chart files give it', async () => {
  const f: Fixture = await fixture();
  const g: Fixture = await fixture();
  try {
    register(f, { [f.repo]: f.root, other: g.root });
    const seeds: string = resolve(f.root, 'issues/seeds');
    mkdirSync(seeds, { recursive: true });
    for (let n: number = 1; n <= 11; n++)
      writeFileSync(
        resolve(seeds, `${n}-report-${n}.md`),
        `# Report ${n}\n\nSource: acme/p#${n}\nURL: https://github.com/acme/p/issues/${n}\n\nbody\n`,
      );
    const stored = (root: string, area: string, slug: string, repo: string, sources: string[]): void => {
      mkdirSync(resolve(root, 'issues', area, 'owner', slug), { recursive: true });
      yaml(resolve(root, 'issues', area, 'owner', slug, 'state.yaml'), {
        slug,
        phase: 'implement',
        created: '2026-09-10',
        repo,
        'blocked-by': [],
        sources,
      });
    };
    stored(f.root, 'open', 'near-leaf', f.repo, ['acme/p#1', 'acme/p#8']);
    stored(f.root, 'parked', 'resting', f.repo, ['acme/p#2']);
    stored(g.root, 'open', 'far-leaf', 'other', ['acme/p#3']);
    stored(f.root, 'closed', 'shut', f.repo, ['acme/p#6']);
    const chart = (root: string, name: string, intake: string, marker: string = ''): void => {
      mkdirSync(resolve(root, 'issues/chart', name), { recursive: true });
      const path: string = resolve(root, 'issues/chart', name, 'CHART.md');
      writeFileSync(path, `# Chart: ${name}\n\n## Fog\n- None.\n${marker}`);
      const old: number = Date.now() / 1000 - 2 * 86400;
      utimesSync(path, old, old);
      writeFileSync(resolve(root, 'issues/chart', name, 'INTAKE.md'), intake);
    };
    const intake = (lines: string[], body: string = ''): string =>
      `# Intake\n\n## Provenance\n\n${lines.map((line) => `${line}\n`).join('')}\n## Source: acme/p#0\n\n${body}\n`;
    chart(
      f.root,
      'live',
      intake([
        '- GitHub: acme/p#4',
        '- GitHub: acme/p#8',
        '- GitHub: acme/p#9',
        '- GitHub: acme/p#10 (from the operator)',
      ]),
    );
    chart(g.root, 'far-chart', intake(['- GitHub: acme/p#5', '- GitHub: acme/p#9']));
    chart(f.root, 'done', intake(['- GitHub: acme/p#6']), '\nHanded off 2026-09-11\n');
    chart(f.root, 'quoted', intake(['- Operator: 2026-09-10'], '- GitHub: acme/p#11\n'));
    const result: Result = await cli(f, ['status', '--reports']);
    expect(result.code).toBe(0);
    expect(result.stdout).toBe(
      [
        f.repo,
        `  acme/p#1  leaf ${f.repo}/near-leaf`,
        `  acme/p#2  parked leaf ${f.repo}/resting`,
        '  acme/p#3  leaf other/far-leaf',
        `  acme/p#4  chart ${f.repo}/live 2d`,
        '  acme/p#5  chart other/far-chart 2d',
        `  acme/p#6  none: closed leaf ${f.repo}/shut, ended chart ${f.repo}/done`,
        '  acme/p#7  none',
        `  acme/p#8  leaf ${f.repo}/near-leaf`,
        `  acme/p#9  chart ${f.repo}/live 2d, chart other/far-chart 2d`,
        `  acme/p#10  chart ${f.repo}/live 2d`,
        '  acme/p#11  none',
      ].join('\n'),
    );
    const outside: Result = await cli(f, ['status', '--reports'], f.home);
    expect(outside.code).toBe(0);
    expect(outside.stdout).toStartWith(`${f.repo}\n  acme/p#1  leaf`);
    expect(outside.stdout).toEndWith('other\n  no open reports');
    for (const args of [
      ['status', '--reports', '--charts'],
      ['status', '--reports', '--json'],
      ['status', 'x', '--reports'],
    ])
      expect((await cli(f, args)).code).not.toBe(0);
  } finally {
    f.clean();
    g.clean();
  }
});

test('delivery errors surface as prompt tokens unless the seat is busy', async () => {
  const f: Fixture = await fixture();
  try {
    const err = (code: string) => ({
      command: ['herdr', 'agent', 'prompt'],
      code,
      message: 'slow',
      pane: 'p1',
      session: 's1',
      at: '2026-09-19T00:00:00.000Z',
    });
    const idle: string = leaf(f, 'prompt-idle', 'implement');
    saveState(idle, { ...readState(idle), delivery_error: { A: err('timeout') }, attempts: { A: 2, B: 0 } });
    const busyAt: string = new Date(Date.now() - 60000).toISOString();
    const mixed: string = leaf(f, 'prompt-mixed', 'implement', { busy_since: { B: busyAt } });
    saveState(mixed, {
      ...readState(mixed),
      delivery_error: { A: err('timeout'), B: err('agent_not_ready') },
      attempts: { A: 1, B: 0 },
    });
    const hidden: string = leaf(f, 'prompt-hidden', 'implement', { busy_since: { A: busyAt } });
    saveState(hidden, { ...readState(hidden), delivery_error: { A: err('timeout') } });
    leaf(f, 'legacy-clean', 'implement');
    const result: Result = await cli(f, ['status']);
    expect(result.code).toBe(0);
    const idleNote: string = cell(result.stdout, leafRow(result.stdout, 'prompt-idle'), 'NOTE');
    expect(idleNote).toContain('A prompt timeout');
    expect(idleNote).toContain('A:2');
    const mixedNote: string = cell(result.stdout, leafRow(result.stdout, 'prompt-mixed'), 'NOTE');
    expect(mixedNote).toContain('A prompt timeout');
    expect(mixedNote).toContain('A:1');
    expect(mixedNote).not.toContain('B prompt');
    expect(mixedNote).toContain('busy B');
    const hiddenNote: string = cell(result.stdout, leafRow(result.stdout, 'prompt-hidden'), 'NOTE');
    expect(hiddenNote).not.toContain('prompt');
    expect(hiddenNote).toContain('busy A');
    expect(cell(result.stdout, leafRow(result.stdout, 'legacy-clean'), 'NOTE')).not.toContain('prompt');
  } finally {
    f.clean();
  }
});

test('failed leaves show cause and reason in NOTE and terminal phases suppress busy', async () => {
  const f: Fixture = await fixture();
  try {
    const now: number = Date.now();
    const busy: string = new Date(now - 62 * 60000).toISOString();
    leaf(f, 'with-cause', 'failed', {
      failure: { cause: 'blocked', phase: 'implement', slot: 'B', reason: 'needs api key' },
      busy_since: { A: busy },
    });
    leaf(f, 'legacy-failed', 'failed', { busy_since: { A: busy } });
    leaf(f, 'done-leaf', 'merged', { busy_since: { A: busy, B: busy } });
    leaf(f, 'active-leaf', 'implement', { busy_since: { A: busy } });
    const result: Result = await cli(f, ['status']);
    expect(result.code).toBe(0);
    expect(cell(result.stdout, leafRow(result.stdout, 'with-cause'), 'NOTE')).toContain('failed blocked needs api key');
    expect(cell(result.stdout, leafRow(result.stdout, 'legacy-failed'), 'NOTE')).toBe('failed');
    expect(cell(result.stdout, leafRow(result.stdout, 'with-cause'), 'NOTE')).not.toContain('busy');
    expect(cell(result.stdout, leafRow(result.stdout, 'legacy-failed'), 'NOTE')).not.toContain('busy');
    expect(cell(result.stdout, leafRow(result.stdout, 'done-leaf'), 'NOTE')).not.toContain('busy');
    expect(cell(result.stdout, leafRow(result.stdout, 'active-leaf'), 'NOTE')).toContain('busy A 1h 02m');
  } finally {
    f.clean();
  }
});

test('status prints Missing lines after Failed lines and before the repo section without env values', async () => {
  const f: Fixture = await fixture();
  try {
    leaf(f, 'broken', 'failed');
    leaf(f, 'needy', 'implement');
    const withReadiness: string = leaf(f, 'with-readiness', 'implement');
    yaml(resolve(withReadiness, 'readiness.yaml'), needs(f, 'with-readiness'));
    writeFileSync(resolve(f.root, '.env'), 'OTHER=secretvalue123\n');
    const overview: Result = await cli(f, ['status']);
    expect(overview.code).toBe(0);
    const missing: string = `Missing: ${f.repo}/with-readiness env FOO in ${f.repo}: ask the vault for FOO`;
    expect(overview.stdout).toContain(missing);
    const rows: string[] = overview.stdout.split('\n');
    const failedIndex: number = rows.findIndex((line) => line.startsWith('Failed: '));
    const missingIndex: number = rows.indexOf(missing);
    const sectionIndex: number = rows.indexOf(f.repo);
    expect(failedIndex).toBeGreaterThanOrEqual(0);
    expect(missingIndex).toBeGreaterThan(failedIndex);
    expect(sectionIndex).toBeGreaterThan(missingIndex);
    expect(rows.filter((line) => line.startsWith('Missing: '))).toHaveLength(1);
    expect(overview.stdout).not.toContain('secretvalue123');
    expect(overview.stdout).not.toContain(`${f.repo}/needy `);
    expect(overview.stdout).not.toContain(`${f.repo}/broken `);
    writeFileSync(resolve(f.root, '.env'), 'OTHER=secretvalue123\nFOO=fill\n');
    const filled: Result = await cli(f, ['status']);
    expect(filled.code).toBe(0);
    expect(filled.stdout).not.toContain('Missing:');
    expect(filled.stdout).not.toContain('secretvalue123');
  } finally {
    f.clean();
  }
});

test('status detail prints Missing lines between state and History without env values', async () => {
  const f: Fixture = await fixture();
  try {
    const path: string = leaf(f, 'needs-env', 'implement');
    yaml(resolve(path, 'readiness.yaml'), needs(f, 'needs-env'));
    writeFileSync(resolve(f.root, '.env'), 'OTHER=secretvalue123\n');
    const detail: Result = await cli(f, ['status', 'needs-env']);
    expect(detail.code).toBe(0);
    const missing: string = `Missing: ${f.repo}/needs-env env FOO in ${f.repo}: ask the vault for FOO`;
    expect(detail.stdout).toContain(missing);
    expect(detail.stdout.indexOf(missing)).toBeGreaterThan(detail.stdout.indexOf('phase: implement'));
    expect(detail.stdout.indexOf('History:')).toBeGreaterThan(detail.stdout.indexOf(missing));
    expect(detail.stdout).not.toContain('secretvalue123');
    const plain: Result = await cli(f, ['status']);
    expect(plain.stdout).not.toContain('secretvalue123');
  } finally {
    f.clean();
  }
});

test('merged leaves show gaps in open and closed detail but not overview', async () => {
  const f: Fixture = await fixture();
  try {
    const merged: string = leaf(f, 'done-ready', 'merged');
    yaml(resolve(merged, 'readiness.yaml'), {
      inputs: [
        {
          kind: 'file',
          name: 'required.pem',
          holder: f.repo,
          purpose: 'certificate',
          consumers: ['done-ready'],
          steps: 'restore required.pem',
          source: 'operator certificate',
          done: 'file present',
        },
      ],
      produces: [],
      grants: [],
      retained: [],
      proofs: [],
    });
    const open: string = leaf(f, 'still-open', 'implement');
    yaml(resolve(open, 'readiness.yaml'), needs(f, 'still-open'));
    const overview: Result = await cli(f, ['status']);
    expect(overview.code).toBe(0);
    expect(overview.stdout).toContain(`Missing: ${f.repo}/still-open env FOO`);
    expect(overview.stdout).not.toContain(`Missing: ${f.repo}/done-ready`);
    const detail: Result = await cli(f, ['status', 'done-ready']);
    expect(detail.code).toBe(0);
    const missing: string = `Missing: ${f.repo}/done-ready file required.pem in ${f.repo}: restore required.pem`;
    expect(detail.stdout).toContain(missing);
    expect(detail.stdout.indexOf('History:')).toBeGreaterThan(detail.stdout.indexOf(missing));
    const closed: string = resolve(f.root, 'issues/closed/issue');
    mkdirSync(closed, { recursive: true });
    renameSync(merged, resolve(closed, 'done-ready'));
    const closedDetail: Result = await cli(f, ['status', 'done-ready']);
    expect(closedDetail.code).toBe(0);
    expect(closedDetail.stdout).toContain(missing);
  } finally {
    f.clean();
  }
});

test('invalid readiness.yaml reports its path in overview and detail', async () => {
  const f: Fixture = await fixture();
  try {
    leaf(f, 'healthy', 'implement');
    const bad: string = leaf(f, 'bad-readiness', 'implement');
    const file: string = resolve(bad, 'readiness.yaml');
    writeFileSync(file, 'inputs: [\n');
    const chart: string = resolve(f.root, 'issues/chart/local-waiting/CHART.md');
    mkdirSync(resolve(chart, '..'), { recursive: true });
    writeFileSync(chart, '# local\n\n## Waiting steps\n- Local step is owed.\n');
    const overview: Result = await cli(f, ['status']);
    expect(overview.code).toBe(1);
    expect(overview.stdout).toContain('  waiting steps: local-waiting');
    const diagnostic: { unreadable: string; path: string; error: string } = z
      .object({ unreadable: z.string(), path: z.string(), error: z.string() })
      .parse(JSON.parse(overview.stdout.split('\n')[0]));
    expect(diagnostic.unreadable).toBe(f.repo);
    expect(diagnostic.path).toBe(file);
    expect(diagnostic.error).toContain(file);
    const detail: Result = await cli(f, ['status', 'bad-readiness']);
    expect(detail.code).not.toBe(0);
    expect(detail.stderr).toContain(file);
    writeFileSync(file, 'inputs: []\n');
    const stillBad: Result = await cli(f, ['status']);
    expect(stillBad.code).toBe(1);
    expect(stillBad.stdout.split('\n')[0]).toContain(file);
  } finally {
    f.clean();
  }
});

test('TURN names the holder and later stamp places', async () => {
  const f: Fixture = await fixture();
  try {
    leaf(f, 'aa', 'merge', { merge_stamp: new Date(Date.now() - 20 * 60000).toISOString() });
    leaf(f, 'bb', 'merge', { merge_stamp: new Date(Date.now() - 10 * 60000).toISOString() });
    const result: Result = await cli(f, ['status']);
    expect(result.code).toBe(0);
    expect(cell(result.stdout, leafRow(result.stdout, 'aa'), 'TURN')).toBe('holder');
    expect(cell(result.stdout, leafRow(result.stdout, 'bb'), 'TURN')).toBe('2');
  } finally {
    f.clean();
  }
});

test('TURN orders unstamped merge leaves by last to: merge record and marks no record last', async () => {
  const f: Fixture = await fixture();
  try {
    leaf(f, 'queued', 'merge');
    leaf(f, 'waiting', 'merge');
    leaf(f, 'unmarked', 'merge');
    log(f, [mergeRecord(f, 'queued', 15), mergeRecord(f, 'waiting', 10), mergeRecord(f, 'queued', 5)]);
    const result: Result = await cli(f, ['status']);
    expect(result.code).toBe(0);
    expect(cell(result.stdout, leafRow(result.stdout, 'waiting'), 'TURN')).toBe('holder');
    expect(cell(result.stdout, leafRow(result.stdout, 'queued'), 'TURN')).toBe('2');
    expect(cell(result.stdout, leafRow(result.stdout, 'unmarked'), 'TURN')).toBe('3 no merge record');
  } finally {
    f.clean();
  }
});

test('TURN is empty for ineligible merge leaves and non-merge leaves', async () => {
  const f: Fixture = await fixture();
  try {
    leaf(f, 'hold', 'failed');
    leaf(f, 'manual', 'merge', { 'blocked-by': ['hold'] });
    leaf(f, 'building', 'implement');
    const result: Result = await cli(f, ['status']);
    expect(result.code).toBe(0);
    expect(cell(result.stdout, leafRow(result.stdout, 'manual'), 'TURN')).toBe('');
    expect(cell(result.stdout, leafRow(result.stdout, 'building'), 'TURN')).toBe('');
  } finally {
    f.clean();
  }
});
test('status detail prints the seats the next agent start uses with the file each came from', async () => {
  const f: Fixture = await fixture();
  try {
    leaf(f, 'seated', 'implement');
    const index: string = resolve(f.root, 'issues/open/issue/ISSUE.md');
    writeFileSync(index, '---\nslots:\n  a: {harness: fake, model: index-a, effort: low}\n---\n# Issue\n');
    const repoConfig: object = Bun.YAML.parse(readFileSync(resolve(f.root, 'issues/config.yaml'), 'utf8')) as object;
    yaml(resolve(f.root, 'issues/config.yaml'), {
      ...repoConfig,
      slots: { b: { harness: 'fake', model: 'repo-b', effort: 'medium' } },
    });
    const result: Result = await cli(f, ['status', 'seated']);
    expect(result.code).toBe(0);
    const lines: string[] = result.stdout.split('\n');
    const label: number = lines.findIndex((line) => /seats/i.test(line) && /next agent start/i.test(line));
    expect(label).toBeGreaterThan(lines.findIndex((line) => line.startsWith('phase:')));
    expect(label).toBeGreaterThan(lines.findIndex((line) => line === 'History:'));
    const block: Record<string, { harness: string; model: string; effort: string; source: string }> = z
      .record(
        z.string(),
        z.strictObject({ harness: z.string(), model: z.string(), effort: z.string(), source: z.string() }),
      )
      .parse(Bun.YAML.parse(lines.slice(label + 1).join('\n')));
    expect(block.a).toEqual({ harness: 'fake', model: 'index-a', effort: 'low', source: index });
    expect(block.b).toEqual({
      harness: 'fake',
      model: 'repo-b',
      effort: 'medium',
      source: resolve(f.root, 'issues/config.yaml'),
    });
  } finally {
    f.clean();
  }
});

test('overview NOTE marks only leaves whose seat comes from an index', async () => {
  const f: Fixture = await fixture();
  try {
    leaf(f, 'seated', 'implement');
    const index: string = resolve(f.root, 'issues/open/issue/ISSUE.md');
    writeFileSync(
      index,
      '---\nslots:\n  a: {harness: fake, model: index-a, effort: low}\n  b: {harness: fake, model: index-b, effort: low}\n---\n# Issue\n',
    );
    leaf(f, 'plain', 'implement', {}, 'other');
    writeFileSync(resolve(f.root, 'issues/open/other/ISSUE.md'), '# Other\nno front matter\n');
    leaf(f, 'deep', 'implement', {}, 'epic/child');
    const epic: string = resolve(f.root, 'issues/open/epic/EPIC.md');
    writeFileSync(epic, '---\nslots:\n  a: {harness: fake, model: epic-a, effort: low}\n---\n# Epic\n');
    writeFileSync(resolve(f.root, 'issues/open/epic/child/ISSUE.md'), '# Child\n');
    const result: Result = await cli(f, ['status']);
    expect(result.code).toBe(0);
    const note: string = cell(result.stdout, leafRow(result.stdout, 'seated'), 'NOTE');
    expect(note.match(/seats ISSUE\.md/g)).toHaveLength(1);
    expect(cell(result.stdout, leafRow(result.stdout, 'plain'), 'NOTE')).toBe('');
    expect(cell(result.stdout, leafRow(result.stdout, 'deep'), 'NOTE')).toBe('seats EPIC.md');
  } finally {
    f.clean();
  }
});

const malformedIndexes: Record<string, string> = {
  'unparseable front matter': '---\nslots: [\n---\n# Issue\n',
  'missing seat field': '---\nslots:\n  a: {harness: fake, model: index-a}\n---\n# Issue\n',
};

test('status rejects malformed epic front matter when the issue overrides both seats', async () => {
  const f: Fixture = await fixture();
  try {
    leaf(f, 'shadowed', 'implement', {}, 'epic/issue');
    writeFileSync(
      resolve(f.root, 'issues/open/epic/issue/ISSUE.md'),
      '---\nslots:\n  a: {harness: fake, model: issue-a, effort: high}\n  b: {harness: fake, model: issue-b, effort: medium}\n---\n# Issue\n',
    );
    const epic: string = resolve(f.root, 'issues/open/epic/EPIC.md');
    writeFileSync(epic, '---\nslots: [\n---\n# Epic\n');
    const detail: Result = await cli(f, ['status', 'shadowed']);
    expect(detail.code).not.toBe(0);
    expect(detail.stderr).toContain(epic);
    const overview: Result = await cli(f, ['status']);
    expect(overview.code).toBe(1);
    const diagnostic: { unreadable: string; path: string; error: string } = z
      .object({ unreadable: z.string(), path: z.string(), error: z.string() })
      .parse(JSON.parse(overview.stdout.split('\n')[0]));
    expect(diagnostic.path).toBe(epic);
  } finally {
    f.clean();
  }
});

for (const [name, content] of Object.entries(malformedIndexes)) {
  test(`malformed index (${name}) reports unreadable in overview and fails detail naming the file`, async () => {
    const f: Fixture = await fixture();
    try {
      leaf(f, 'indexed', 'implement');
      const index: string = resolve(f.root, 'issues/open/issue/ISSUE.md');
      writeFileSync(index, content);
      const overview: Result = await cli(f, ['status']);
      expect(overview.code).toBe(1);
      const diagnostic: { unreadable: string; path: string; error: string } = z
        .object({ unreadable: z.string(), path: z.string(), error: z.string() })
        .parse(JSON.parse(overview.stdout.split('\n')[0]));
      expect(diagnostic.unreadable).toBe(f.repo);
      expect(diagnostic.path).toBe(index);
      expect(diagnostic.error).toContain(index);
      const detail: Result = await cli(f, ['status', 'indexed']);
      expect(detail.code).not.toBe(0);
      expect(detail.stderr).toContain(index);
    } finally {
      f.clean();
    }
  });
}

test('closing markers are listed and logs report nothing', async () => {
  const f: Fixture = await fixture();
  try {
    register(f, { [f.repo]: f.root });
    const closedLog: string = resolve(f.root, 'issues/closed/finished/leaf/check-a-1.log');
    mkdirSync(resolve(closedLog, '..'), { recursive: true });
    writeFileSync(closedLog, 'alpha\n');
    const closedMarker: string = resolve(f.root, 'issues/closed/moved');
    mkdirSync(closedMarker, { recursive: true });
    writeFileSync(resolve(closedMarker, '.closing'), '');
    const ended: string = resolve(f.root, 'issues/chart/ended');
    mkdirSync(resolve(ended, 'direct'), { recursive: true });
    writeFileSync(resolve(ended, 'CHART.md'), '# Chart: ended\n\n## Fog\n- None.\n\nClosed 2026-10-15\n');
    writeFileSync(resolve(ended, 'direct/check-d-1.log'), 'chart\n');
    const chartMarker: string = resolve(f.root, 'issues/chart/halted');
    mkdirSync(chartMarker, { recursive: true });
    writeFileSync(resolve(chartMarker, 'CHART.md'), '# Chart: halted\n\n## Fog\n- None.\n\nHeld 2026-10-15\n');
    writeFileSync(resolve(chartMarker, '.closing'), '');
    const openChart: string = resolve(f.root, 'issues/chart/live');
    mkdirSync(resolve(openChart, 'direct'), { recursive: true });
    writeFileSync(resolve(openChart, 'CHART.md'), '# Chart: live\n\n## Fog\n- a gap\n');
    writeFileSync(resolve(openChart, 'direct/check-e-1.log'), 'live\n');
    const merged: string = leaf(f, 'done-leaf', 'merged', {}, 'issue');
    leaf(f, 'quiet-leaf', 'implement', {}, 'calm');
    writeFileSync(resolve(merged, '../.closing'), '');

    const listed: Result = await cli(f, ['status']);
    expect(listed.code).toBe(0);
    const lines: string[] = listed.stdout.split('\n');
    expect(lines.some((line) => line.startsWith('Unpacked: '))).toBe(false);
    const closing: string[] = lines.filter((line) => line.startsWith('Closing: '));
    expect(closing.some((line) => line.includes('issues/closed/moved') && !line.includes('pack'))).toBe(true);
    expect(closing.some((line) => line.includes('issues/chart/halted') && !line.includes('pack'))).toBe(true);
    expect(
      lines.some(
        (line) =>
          line.startsWith('Closing: ') &&
          line.includes('issues/open/issue') &&
          line.includes('akrogon next') &&
          line.includes('done-leaf'),
      ),
    ).toBe(true);
    expect(closing.some((line) => line.includes('issues/closed/finished'))).toBe(false);
    expect(closing.some((line) => line.includes('issues/chart/ended'))).toBe(false);
    expect(closing.some((line) => line.includes('issues/chart/live'))).toBe(false);
    expect(closing.some((line) => line.includes('issues/open/') && line.includes('calm'))).toBe(false);
  } finally {
    f.clean();
  }
});

test('status shows the run line only while a listed run waits', async () => {
  const f: Fixture = await fixture();
  try {
    // No records, an unlisted run, and listed runs with nobody waiting all print nothing.
    expect((await cli(f, ['status'])).stdout).not.toMatch(/run line/);
    seedRunRecord(f, { run: 'unlisted', full: false });
    expect((await cli(f, ['status'])).stdout).not.toMatch(/run line/);
    seedRunRecord(f, { run: 'r-live', since: '2026-10-26T10:00:00Z' });
    seedRunRecord(f, { run: 'r-ended', state: 'ended', since: '2026-10-26T10:00:01Z' });
    expect((await cli(f, ['status'])).stdout).not.toMatch(/run line/);
    // A foreign-only wait prints no run line inside this repo, in plain status or --charts.
    seedRunRecord(f, { run: 'other-h', repo: 'other', leaf: 'oleaf', since: '2026-10-26T10:00:04Z' });
    seedRunRecord(f, {
      run: 'other-w',
      repo: 'other',
      leaf: 'oleaf2',
      state: 'waiting',
      since: '2026-10-26T10:00:05Z',
    });
    const foreignOnly: string = (await cli(f, ['status'])).stdout;
    expect(foreignOnly).not.toMatch(/run line/);
    expect(foreignOnly).not.toMatch(/other-w/);
    expect((await cli(f, ['status', '--charts'])).stdout).not.toMatch(/run line/);
    const foreignOutside: string = (await cli(f, ['status'], '/')).stdout;
    expect(foreignOutside).toMatch(/run line/);
    expect(foreignOutside).toMatch(/waiting\s+oleaf2 · test · queued \d+h \d+m ago\s+other-w/);
    // While listed runs wait: the holder first per repo, then waiters numbered per repo.
    seedRunRecord(f, { run: 'repo-w1', leaf: 'leaf-two', state: 'waiting', since: '2026-10-26T10:00:02Z' });
    seedRunRecord(f, { run: 'repo-w2', leaf: 'leaf-one', state: 'waiting', since: '2026-10-26T10:00:03Z' });
    const board: string = (await cli(f, ['status'], '/')).stdout;
    expect(board).toMatch(/run line/);
    const at = (text: string): number => board.indexOf(text);
    expect(board.match(new RegExp(`^  ${f.repo}$`, 'gm'))).toHaveLength(1);
    expect(board).toMatch(/^  other$/m);
    expect(board).toMatch(/running\s+seeded · test · queued \d+h \d+m ago\s+r-live/);
    expect(board).toMatch(/waiting\s+leaf-two · test · queued \d+h \d+m ago\s+repo-w1/);
    expect(board).toMatch(/waiting\s+leaf-one · test · queued \d+h \d+m ago\s+repo-w2/);
    expect(board).toMatch(/running\s+oleaf · test · queued \d+h \d+m ago\s+other-h/);
    expect(board).toMatch(/waiting\s+oleaf2 · test · queued \d+h \d+m ago\s+other-w/);
    expect(at('r-live')).toBeLessThan(at('repo-w1'));
    expect(at('repo-w1')).toBeLessThan(at('repo-w2'));
    expect(board).not.toMatch(/unlisted/);
    // An ended record still holds its repo's line until removal, so it shows its real state.
    expect(board).toMatch(/ended\s+seeded · test · queued \d+h \d+m ago\s+r-ended/);
    // Inside this repo only this repo's run block shows, in plain status and --charts.
    const inside: string = (await cli(f, ['status'])).stdout;
    expect(inside).toMatch(/run line/);
    expect(inside).toMatch(/running\s+seeded · test · queued \d+h \d+m ago\s+r-live/);
    expect(inside).toMatch(/waiting\s+leaf-two · test · queued \d+h \d+m ago\s+repo-w1/);
    expect(inside).toMatch(/waiting\s+leaf-one · test · queued \d+h \d+m ago\s+repo-w2/);
    expect(inside).toMatch(/ended\s+seeded · test · queued \d+h \d+m ago\s+r-ended/);
    expect(inside).not.toMatch(/^  other$/m);
    expect(inside).not.toMatch(/other-h|other-w|oleaf/);
    const insideCharts: string = (await cli(f, ['status', '--charts'])).stdout;
    expect(insideCharts).toMatch(/run line/);
    expect(insideCharts).toMatch(/repo-w1/);
    expect(insideCharts).not.toMatch(/^  other$/m);
    expect(insideCharts).not.toMatch(/other-w|oleaf2/);
  } finally {
    f.clean();
  }
});

test('plain status names charts with waiting steps in both layouts', async () => {
  const f: Fixture = await fixture();
  const g: Fixture = await fixture();
  try {
    register(f, { [f.repo]: f.root, other: g.root });
    const store: string = resolve(f.root, 'issues/chart');
    const write = (file: string, body: string): void => {
      mkdirSync(resolve(file, '..'), { recursive: true });
      writeFileSync(file, body);
    };
    const waiting: string =
      '- Owner: the door. Origin: issues/chart/solo-leaf-implement/CHART.md Off route ("a later chart under signpost 4a, opened after 15 akrogon leaves run inline"). Action: open that chart. Due check: a read of the leaf count. Done check: the chart is opened.\n';
    const ago = (days: number): string => {
      const date: Date = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
      return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`;
    };
    write(resolve(store, 'CHART.md'), `# root\n\n## Waiting steps\n${waiting}`);
    write(resolve(store, 'waiting-ended/CHART.md'), `# ended\n\n## Waiting steps\n${waiting}\nClosed ${ago(61)}\n`);
    write(resolve(store, 'waiting-open/CHART.md'), `# open\n\n## Waiting steps\n${waiting}`);
    write(resolve(store, 'none-chart/CHART.md'), '# none\n\n## Waiting steps\n- none\n');
    write(resolve(store, 'pending-only/CHART.md'), `# pending\n\n## Pending steps\n${waiting}`);
    write(resolve(store, 'pending-only/forks/signposts.md'), '# Signposts\n\n## Needs\n\n- N1 pending: thing\n');
    write(resolve(store, 'needs-only/CHART.md'), '# needs\n\n## Waiting steps\n- none\n');
    write(resolve(store, 'needs-only/forks/signposts.md'), '# Signposts\n\n## Needs\n\n- N1 late: thing\n');
    write(resolve(store, 'offroute-only/CHART.md'), `# off\n\n## Off route\n${waiting}`);
    write(resolve(store, 'empty-chart/CHART.md'), '# empty\n\n## Waiting steps\n');
    write(resolve(g.root, 'issues/chart/quiet/CHART.md'), '# quiet\n\n## Waiting steps\n- nothing\n');
    write(resolve(g.root, 'issues/chart/foreign-open/CHART.md'), `# foreign\n\n## Waiting steps\n${waiting}`);
    expect((await cli(f, ['pause'], g.root)).code).toBe(0);
    const outsideResult: Result = await cli(f, ['status'], '/');
    expect(outsideResult.code, outsideResult.stderr).toBe(0);
    const outsideLines: string[] = outsideResult.stdout
      .split('\n')
      .filter((line: string) => line.includes('waiting steps:'));
    expect(outsideLines).toEqual([
      '  waiting steps: chart, waiting-ended, waiting-open',
      '  waiting steps: foreign-open',
    ]);
    expect(outsideResult.stdout).toMatch(/^other \(paused\)$/m);
    const inside: Result = await cli(f, ['status'], f.root);
    expect(inside.code, inside.stderr).toBe(0);
    expect(inside.stdout.split('\n')).toContain(f.repo);
    expect(inside.stdout).toContain('  waiting steps: chart, waiting-ended, waiting-open');
    expect(inside.stdout.split('\n').filter((line: string) => line.includes('waiting steps:'))).toHaveLength(1);
    expect(inside.stdout).not.toMatch(/^other\b/m);
    expect(inside.stdout).not.toContain('foreign-open');
    expect(inside.stdout).not.toContain('(paused)');
    const inverse: Result = await cli(f, ['status'], g.root);
    expect(inverse.code, inverse.stderr).toBe(0);
    expect(inverse.stdout).toMatch(/^other \(paused\)$/m);
    expect(inverse.stdout).toContain('  waiting steps: foreign-open');
    expect(inverse.stdout.split('\n').filter((line: string) => line.includes('waiting steps:'))).toHaveLength(1);
    expect(inverse.stdout).not.toMatch(new RegExp(`^${f.repo}$`, 'm'));
    expect(inverse.stdout).not.toContain('waiting-ended');
    // A foreign chart that cannot be read leaves status inside this repo unchanged.
    const before: string = inside.stdout;
    mkdirSync(resolve(g.root, 'issues/chart/bad-chart/CHART.md'), { recursive: true });
    const afterBadForeign: Result = await cli(f, ['status'], f.root);
    expect(afterBadForeign.code, afterBadForeign.stderr).toBe(0);
    expect(afterBadForeign.stdout).toEqual(before);
  } finally {
    f.clean();
    g.clean();
  }
});

test('one-chart-reader: --charts taken counts only answered Taken sections and json agrees', async () => {
  const f: Fixture = await fixture();
  try {
    const store: string = resolve(f.root, 'issues/chart');
    const chart = (name: string, fork: string): void => {
      mkdirSync(resolve(store, name, 'forks'), { recursive: true });
      writeFileSync(resolve(store, name, 'CHART.md'), `# Chart: ${name}\n\n## Fog\n- None.\n`);
      writeFileSync(resolve(store, name, 'forks', 'one.md'), fork);
    };
    chart('open-empty', '# One\n\n## Taken\n\n## Needs\nnone\n');
    chart('open-subheads', '# One\n\n## Taken\n\n### Detail\n\n## Needs\nnone\n');
    chart('open-seedonly', '# One\n\n## Taken\n\n## Operator decision (alice, 2026-01-01)\n\n## Needs\nnone\n');
    chart(
      'taken-seedbody',
      '# One\n\n## Taken\n\n## Operator decision (alice, 2026-01-01)\n\nthe answer\n\n## Needs\nnone\n',
    );
    chart(
      'taken-seedfooter',
      '# One\n\n## Taken\n\n## Operator decision (alice, 2026-01-01)\n\nthe answer\n\nseed decision from acme/p#1, taken at import\n\n## Needs\nnone\n',
    );
    chart('taken-fenced', '# One\n\n## Taken\n\n```\nthe answer\n```\n');
    chart('taken-crlf', '# One\r\n\r\n## Taken\r\nthe answer\r\n');
    chart('taken-second', '# One\n\n## Taken\n\n## Research (x)\n\ntext\n\n## Taken\n\nthe answer\n');
    chart('open-fencedfake', '# One\n\n```md\n## Taken\nthe answer\n```\n\n## Needs\nnone\n');
    const result: Result = await cli(f, ['status', '--charts']);
    expect(result.code, result.stderr).toBe(0);
    const row = (name: string): string =>
      result.stdout.split('\n').find((line) => new RegExp(`^\\s*${name}\\s`).test(line))!;
    expect(row('open-empty')).toMatch(/open-empty\s+0\/1\s/);
    expect(row('open-subheads')).toMatch(/open-subheads\s+0\/1\s/);
    expect(row('open-seedonly')).toMatch(/open-seedonly\s+0\/1\s/);
    expect(row('taken-seedbody')).toMatch(/taken-seedbody\s+1\/1\s/);
    expect(row('taken-seedfooter')).toMatch(/taken-seedfooter\s+1\/1\s/);
    expect(row('taken-fenced')).toMatch(/taken-fenced\s+1\/1\s/);
    expect(row('taken-crlf')).toMatch(/taken-crlf\s+1\/1\s/);
    expect(row('taken-second')).toMatch(/taken-second\s+1\/1\s/);
    expect(row('open-fencedfake')).toMatch(/open-fencedfake\s+0\/1\s/);
    const json: Result = await cli(f, ['status', '--json']);
    expect(json.code, json.stderr).toBe(0);
    const envelope: { repos: { name: string; charts: string[][] }[] } = JSON.parse(json.stdout);
    const charts: string[][] = envelope.repos.find((repo) => repo.name === f.repo)!.charts;
    const cell = (name: string): string | undefined => charts.find((line) => line[0].trim() === name)?.[1];
    expect(cell('open-empty')).toBe('0/1');
    expect(cell('open-subheads')).toBe('0/1');
    expect(cell('open-seedonly')).toBe('0/1');
    expect(cell('taken-seedbody')).toBe('1/1');
    expect(cell('taken-seedfooter')).toBe('1/1');
    expect(cell('taken-fenced')).toBe('1/1');
    expect(cell('taken-crlf')).toBe('1/1');
    expect(cell('taken-second')).toBe('1/1');
    expect(cell('open-fencedfake')).toBe('0/1');
  } finally {
    f.clean();
  }
});

test('one-chart-reader: --charts stage follows the last unfenced end marker', async () => {
  const f: Fixture = await fixture();
  try {
    const store: string = resolve(f.root, 'issues/chart');
    const chart = (name: string, body: string): void => {
      mkdirSync(resolve(store, name), { recursive: true });
      writeFileSync(resolve(store, name, 'CHART.md'), body);
    };
    chart('fencedmarker', '# Chart: fencedmarker\n\n## Fog\n- a gap\n\n```\nClosed 2026-01-01\n```\n');
    chart('wordsbefore', '# Chart: wordsbefore\n\n## Fog\n- None.\n\nClosed at intake 2026-09-18: x\n');
    chart('impossible', '# Chart: impossible\n\n## Fog\n- None.\n\nClosed 2026-02-31\n');
    chart('futuredate', '# Chart: futuredate\n\n## Fog\n- None.\n\nClosed 2999-01-01\n');
    chart('oopsdate', '# Chart: oopsdate\n\n## Fog\n- None.\n\nClosed 2026-01-01oops\n');
    chart('closedown', '# Chart: closedown\n\n## Fog\n- a gap\n\nClosedown 2026-01-01\n');
    chart('bulletmarker', '# Chart: bulletmarker\n\n## Fog\n- a gap\n\n- Closed 2026-01-01\n');
    chart(
      'suffixedheld',
      '# Chart: suffixedheld\n\n## Fog\n- None.\n\nClosed 2026-01-01\n\nHeld 2026-12-01 (dropped x)\n',
    );
    const result: Result = await cli(f, ['status', '--charts']);
    expect(result.code, result.stderr).toBe(0);
    const row = (name: string): string =>
      result.stdout.split('\n').find((line) => new RegExp(`^\\s*${name}\\s`).test(line))!;
    expect(row('fencedmarker')).toMatch(/charting\s+\d+m$/);
    expect(row('wordsbefore')).toMatch(/closed\s+\d+m$/);
    expect(row('impossible')).toMatch(/closed\s+\d+m$/);
    expect(row('futuredate')).toMatch(/closed\s+\d+m$/);
    expect(row('oopsdate')).toMatch(/closed\s+\d+m$/);
    expect(row('closedown')).toMatch(/charting\s+\d+m$/);
    expect(row('bulletmarker')).toMatch(/charting\s+\d+m$/);
    expect(row('suffixedheld')).toMatch(/held\s+\d+m$/);
  } finally {
    f.clean();
  }
});

test('one-chart-reader: --charts fog counts only the exact Fog field', async () => {
  const f: Fixture = await fixture();
  try {
    const store: string = resolve(f.root, 'issues/chart');
    const chart = (name: string, body: string): void => {
      mkdirSync(resolve(store, name), { recursive: true });
      writeFileSync(resolve(store, name, 'CHART.md'), body);
    };
    chart('decoyfog', '# Chart: decoyfog\n\n## Fog - examples\n- one\n- two\n\n## Fog\n- real\n');
    chart('fencedfog', '# Chart: fencedfog\n\n## Fog\n- real\n\n```\n- fenced\n```\n');
    chart('afterh1', '# Chart: afterh1\n\n## Fog\n- real\n\n# Top\n- outside\n');
    const result: Result = await cli(f, ['status', '--charts']);
    expect(result.code, result.stderr).toBe(0);
    const row = (name: string): string =>
      result.stdout.split('\n').find((line) => new RegExp(`^\\s*${name}\\s`).test(line))!;
    expect(row('decoyfog')).toMatch(/decoyfog\s+0\/0\s+1\s/);
    expect(row('fencedfog')).toMatch(/fencedfog\s+0\/0\s+1\s/);
    expect(row('afterh1')).toMatch(/afterh1\s+0\/0\s+1\s/);
  } finally {
    f.clean();
  }
});

test('one-chart-reader: --reports held chart owns its reports and a later end releases them', async () => {
  const f: Fixture = await fixture();
  try {
    const seeds: string = resolve(f.root, 'issues/seeds');
    mkdirSync(seeds, { recursive: true });
    for (let n: number = 1; n <= 7; n++)
      writeFileSync(
        resolve(seeds, `${n}-report-${n}.md`),
        `# Report ${n}\n\nSource: acme/p#${n}\nURL: https://github.com/acme/p/issues/${n}\n\nbody\n`,
      );
    const chart = (name: string, intake: string, marker: string = ''): void => {
      mkdirSync(resolve(f.root, 'issues/chart', name), { recursive: true });
      const path: string = resolve(f.root, 'issues/chart', name, 'CHART.md');
      writeFileSync(path, `# Chart: ${name}\n\n## Fog\n- None.\n${marker}`);
      const old: number = Date.now() / 1000 - 2 * 86400;
      utimesSync(path, old, old);
      writeFileSync(resolve(f.root, 'issues/chart', name, 'INTAKE.md'), intake);
    };
    const intake = (source: string): string => `# Intake\n\n## Provenance\n\n- GitHub: ${source}\n`;
    chart('heldchart', intake('acme/p#1'), '\nHeld 2026-12-01 (dropped x)\n');
    chart('heldfuture', intake('acme/p#2'), '\nHeld 2999-01-01\n');
    chart('closedafter', intake('acme/p#3'), '\nHeld 2026-12-01\n\nClosed 2026-12-02: done\n');
    chart('handedafter', intake('acme/p#4'), '\nHeld 2026-12-01\n\nHanded off 2026-12-02 into x\n');
    chart('leafwins', intake('acme/p#5'), '\nHeld 2026-12-01\n');
    chart('decoyprov', '# Intake\n\n## Provenance (example)\n\n- GitHub: acme/p#6\n');
    chart(
      'realprov',
      '# Intake\n\n## Provenance (example)\n\n- GitHub: acme/p#99\n\n## Provenance\n\n- GitHub: acme/p#7\n',
    );
    mkdirSync(resolve(f.root, 'issues/open/owner/leafwins'), { recursive: true });
    writeFileSync(
      resolve(f.root, 'issues/open/owner/leafwins/state.yaml'),
      Bun.YAML.stringify({
        slug: 'leafwins',
        phase: 'implement',
        created: '2026-09-10',
        repo: f.repo,
        'blocked-by': [],
        sources: ['acme/p#5'],
      }),
    );
    const result: Result = await cli(f, ['status', '--reports']);
    expect(result.code, result.stderr).toBe(0);
    const line = (source: string): string =>
      result.stdout.split('\n').find((entry) => entry.startsWith(`  ${source} `))!;
    expect(line('acme/p#1')).toBe(`  acme/p#1  held chart ${f.repo}/heldchart 2d`);
    expect(line('acme/p#2')).toBe(`  acme/p#2  held chart ${f.repo}/heldfuture 2d`);
    expect(line('acme/p#3')).toBe(`  acme/p#3  none: ended chart ${f.repo}/closedafter`);
    expect(line('acme/p#4')).toBe(`  acme/p#4  none: ended chart ${f.repo}/handedafter`);
    expect(line('acme/p#5')).toBe(`  acme/p#5  leaf ${f.repo}/leafwins`);
    expect(line('acme/p#6')).toBe('  acme/p#6  none');
    expect(line('acme/p#7')).toBe(`  acme/p#7  chart ${f.repo}/realprov 2d`);
  } finally {
    f.clean();
  }
});

test('taken-provenance-heading-forms: --charts counts dated Taken forms and pending placeholders only, json agrees', async () => {
  const f: Fixture = await fixture();
  try {
    const store: string = resolve(f.root, 'issues/chart');
    const chart = (name: string, fork: string): void => {
      mkdirSync(resolve(store, name, 'forks'), { recursive: true });
      writeFileSync(resolve(store, name, 'CHART.md'), `# Chart: ${name}\n\n## Fog\n- None.\n`);
      writeFileSync(resolve(store, name, 'forks', 'one.md'), fork);
    };
    chart('taken-datedparen', '# One\n\n## Taken (2026-10-13)\n\nthe answer\n');
    chart('taken-roundsand', '# One\n\n## Taken, round 2 and 3, 2026-12-18 (operator, verbatim)\n\nthe answer\n');
    chart('taken-roundone', '# One\n\n## Taken, round 4, 2026-12-18 (operator, verbatim)\n\nthe answer\n');
    chart('taken-datedcomma', '# One\n\n## Taken, 2026-12-18\n\nthe answer\n');
    chart('open-questionlist', '# One\n\n## Taken (Q1, Q2)\n\nthe answer\n');
    chart('open-partialdated', '# One\n\n## Taken, partial 2026-12-18\n\nthe answer\n');
    chart('open-baddate', '# One\n\n## Taken (2026-02-31)\n\nthe answer\n');
    chart('open-backtickprose', '# One\n\n## Taken` is a heading form\n\nthe answer\n');
    chart(
      'taken-datedseed',
      '# One\n\n## Taken (2026-10-13)\n\n## Operator decision (alice, 2026-01-01)\n\nthe answer\n\n## Needs\nnone\n',
    );
    chart(
      'open-datedseedonly',
      '# One\n\n## Taken (2026-10-13)\n\n## Operator decision (alice, 2026-01-01)\n\n## Needs\nnone\n',
    );
    chart('taken-multisection', '# One\n\n## Taken (2026-10-13)\n\nfirst\n\n## Taken, 2026-12-18\n\nsecond\n');
    chart('open-pendingdash', '# One\n\n## Taken\n\n- pending\n');
    chart('open-pendingstar', '# One\n\n## Taken\n\n* Pending\n');
    chart('open-pendingbare', '# One\n\n## Taken\n\npending\n');
    chart('open-pendingspaced', '# One\n\n## Taken\n\n-   PENDING\n');
    chart('taken-pendingasked', '# One\n\n## Taken\n\n- pending (asked 2026-12-19)\n');
    chart('taken-pendingthenanswer', '# One\n\n## Taken\n\n- pending\n\nthe answer\n');
    chart('taken-pendinglater', '# One\n\n## Taken\n\n- pending\n\n## Taken, 2026-12-18\n\nthe answer\n');
    chart('taken-fencedpending', '# One\n\n## Taken\n\n```\n- pending\n```\n');
    const result: Result = await cli(f, ['status', '--charts']);
    expect(result.code, result.stderr).toBe(0);
    const row = (name: string): string =>
      result.stdout.split('\n').find((line) => new RegExp(`^\\s*${name}\\s`).test(line))!;
    const taken: string[] = [
      'taken-datedparen',
      'taken-roundsand',
      'taken-roundone',
      'taken-datedcomma',
      'taken-datedseed',
      'taken-multisection',
      'taken-pendingasked',
      'taken-pendingthenanswer',
      'taken-pendinglater',
      'taken-fencedpending',
    ];
    const open: string[] = [
      'open-questionlist',
      'open-partialdated',
      'open-baddate',
      'open-backtickprose',
      'open-datedseedonly',
      'open-pendingdash',
      'open-pendingstar',
      'open-pendingbare',
      'open-pendingspaced',
    ];
    for (const name of taken) expect(row(name), name).toMatch(new RegExp(`${name}\\s+1/1\\s`));
    for (const name of open) expect(row(name), name).toMatch(new RegExp(`${name}\\s+0/1\\s`));
    const json: Result = await cli(f, ['status', '--json']);
    expect(json.code, json.stderr).toBe(0);
    const envelope: { repos: { name: string; charts: string[][] }[] } = JSON.parse(json.stdout);
    const charts: string[][] = envelope.repos.find((repo) => repo.name === f.repo)!.charts;
    const cell = (name: string): string | undefined => charts.find((line) => line[0].trim() === name)?.[1];
    for (const name of taken) expect(cell(name), name).toBe('1/1');
    for (const name of open) expect(cell(name), name).toBe('0/1');
  } finally {
    f.clean();
  }
});

test('taken-provenance-heading-forms: --reports owns dated Provenance identities only with a matching Source heading', async () => {
  const f: Fixture = await fixture();
  try {
    const seeds: string = resolve(f.root, 'issues/seeds');
    mkdirSync(seeds, { recursive: true });
    for (let n: number = 1; n <= 8; n++)
      writeFileSync(
        resolve(seeds, `${n}-report-${n}.md`),
        `# Report ${n}\n\nSource: acme/p#${n}\nURL: https://github.com/acme/p/issues/${n}\n\nbody\n`,
      );
    const chart = (name: string, intake: string): void => {
      mkdirSync(resolve(f.root, 'issues/chart', name), { recursive: true });
      const path: string = resolve(f.root, 'issues/chart', name, 'CHART.md');
      writeFileSync(path, `# Chart: ${name}\n\n## Fog\n- None.\n`);
      const old: number = Date.now() / 1000 - 2 * 86400;
      utimesSync(path, old, old);
      writeFileSync(resolve(f.root, 'issues/chart', name, 'INTAKE.md'), intake);
    };
    chart(
      'importedowner',
      '# Intake\n\n## Provenance (imported 2026-12-19)\n\n- GitHub: acme/p#1\n\n## Source: acme/p#1\n\nbody\n',
    );
    chart('datedowner', '# Intake\n\n## Provenance 2026-12-19\n\n- GitHub: acme/p#2\n\n## Source: acme/p#2\n\nbody\n');
    chart('nosource', '# Intake\n\n## Provenance (imported 2026-12-19)\n\n- GitHub: acme/p#3\n');
    chart(
      'copiedreport',
      '# Intake\n\n## Provenance\n\n- GitHub: acme/p#4\n\n## Source: acme/p#4\n\ncopied\n\n## Provenance 2026-12-19\n\n- GitHub: acme/p#5\n',
    );
    chart(
      'baddateprov',
      '# Intake\n\n## Provenance (imported 2026-02-31)\n\n- GitHub: acme/p#6\n\n## Source: acme/p#6\n\nbody\n',
    );
    chart(
      'dupechart',
      '# Intake\n\n## Provenance\n\n- GitHub: acme/p#7\n\n## Provenance 2026-12-19\n\n- GitHub: acme/p#7\n\n## Source: acme/p#7\n\nbody\n',
    );
    chart('secondlist', '# Intake\n\n## Provenance\n\n- GitHub: acme/p#7\n');
    chart(
      'outsidefield',
      '# Intake\n\n## Provenance 2026-12-19\n\n- none\n\n## Source: acme/p#8\n\n- GitHub: acme/p#8\n',
    );
    const result: Result = await cli(f, ['status', '--reports']);
    expect(result.code, result.stderr).toBe(0);
    const line = (source: string): string =>
      result.stdout.split('\n').find((entry) => entry.startsWith(`  ${source} `))!;
    expect(line('acme/p#1')).toBe(`  acme/p#1  chart ${f.repo}/importedowner 2d`);
    expect(line('acme/p#2')).toBe(`  acme/p#2  chart ${f.repo}/datedowner 2d`);
    expect(line('acme/p#3')).toBe('  acme/p#3  none');
    expect(line('acme/p#4')).toBe(`  acme/p#4  chart ${f.repo}/copiedreport 2d`);
    expect(line('acme/p#5')).toBe('  acme/p#5  none');
    expect(line('acme/p#6')).toBe('  acme/p#6  none');
    expect(line('acme/p#7')).toBe(`  acme/p#7  chart ${f.repo}/dupechart 2d, chart ${f.repo}/secondlist 2d`);
    expect(line('acme/p#8')).toBe('  acme/p#8  none');
  } finally {
    f.clean();
  }
});
