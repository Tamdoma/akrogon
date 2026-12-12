import { test, expect } from 'bun:test';
import { dirname, resolve } from 'node:path';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fixture, cli, type Fixture } from './helpers';
import { command, run, type Result } from '../src/shell';

function put(root: string, path: string, contents: string = 'x\n'): void {
  mkdirSync(dirname(resolve(root, path)), { recursive: true });
  writeFileSync(resolve(root, path), contents);
}

async function nestedRepo(path: string): Promise<void> {
  mkdirSync(path, { recursive: true });
  await command(['git', 'init', '-q', '-b', 'main', path]);
  await command(['git', 'config', 'user.email', 'test@example.invalid'], path);
  await command(['git', 'config', 'user.name', 'Test'], path);
  writeFileSync(resolve(path, 'brief.md'), 'nested\n');
  await command(['git', 'add', 'brief.md'], path);
  await command(['git', 'commit', '-qm', 'nested'], path);
}

async function stagedIssues(root: string): Promise<{ added: Result; tracked: string[] }> {
  const added: Result = await run(['git', 'add', 'issues'], root);
  expect(added.code, added.stderr).toBe(0);
  const tracked: string[] = (await command(['git', 'ls-files', 'issues'], root)).split('\n').filter((p) => p !== '');
  return { added, tracked };
}

async function allowlistModule(): Promise<typeof import('../src/record-allowlist')> {
  return await import('../src/record-allowlist');
}

function blockText(patterns: readonly string[], begin: string, end: string): string {
  return [begin, ...patterns, end].join('\n') + '\n';
}

test('init allowlist stages exactly the allowlisted files of criterion 1', async () => {
  const f: Fixture = await fixture();
  try {
    expect((await cli(f, ['init'])).code).toBe(0);
    put(f.root, 'issues/log.jsonl');
    put(f.root, 'issues/open/grp/ISSUE.md');
    put(f.root, 'issues/open/grp/EPIC.md');
    for (const file of ['brief.md', 'design.md', 'readiness.yaml', 'state.yaml', 'plan.md', 'review-B.md'])
      put(f.root, `issues/open/grp/leaf/${file}`);
    put(f.root, 'issues/open/grp/leaf/implementation/report.md');
    put(f.root, 'issues/open/grp/leaf/implementation/shot.png');
    put(f.root, 'issues/open/grp/leaf/slots/map-B.md');
    for (const file of ['CHART.md', 'INTAKE.md', 'seats.yaml', 'USAGE.md']) put(f.root, `issues/chart/ch/${file}`);
    put(f.root, 'issues/chart/ch/forks/f1.md');
    put(f.root, 'issues/chart/ch/forks/f1.txt');
    put(f.root, 'issues/chart/ch/slots/keys/map.b64');
    put(f.root, 'issues/chart/ch/slots/merged/map.md');
    put(f.root, 'issues/chart/ch/slots/map-a3.md');
    put(f.root, 'issues/chart/ch/slots/map-A.md');
    put(f.root, 'issues/chart/ch/slots/map-merged.md');
    put(f.root, 'issues/chart/ch/direct/report.md');
    put(f.root, 'issues/chart/ch/direct/x.png');
    put(f.root, 'issues/chart/sources/notes.pdf');
    put(f.root, 'issues/timings.jsonl');
    put(f.root, 'issues/worktrees/w/brief.md');
    put(f.root, 'issues/open/work/implementation/brief.md');
    put(f.root, 'issues/open/work/implementation/implementation/report.md');
    await nestedRepo(resolve(f.root, 'issues/open/grp/leaf/implementation/nested'));
    const { added, tracked } = await stagedIssues(f.root);
    expect(added.stderr).not.toContain('embedded');
    const expected: string[] = [
      'issues/chart/ch/CHART.md',
      'issues/chart/ch/INTAKE.md',
      'issues/chart/ch/USAGE.md',
      'issues/chart/ch/direct/report.md',
      'issues/chart/ch/forks/f1.md',
      'issues/chart/ch/seats.yaml',
      'issues/chart/ch/slots/keys/map.b64',
      'issues/chart/ch/slots/merged/map.md',
      'issues/chart/sources/notes.pdf',
      'issues/config.yaml',
      'issues/log.jsonl',
      'issues/open/grp/EPIC.md',
      'issues/open/grp/ISSUE.md',
      'issues/open/grp/leaf/brief.md',
      'issues/open/grp/leaf/design.md',
      'issues/open/grp/leaf/implementation/report.md',
      'issues/open/grp/leaf/readiness.yaml',
      'issues/open/grp/leaf/state.yaml',
      'issues/open/work/implementation/brief.md',
      'issues/open/work/implementation/implementation/report.md',
    ];
    expect(tracked).toEqual(expected);
  } finally {
    f.clean();
  }
});

test('the chain reaches epic and dropped direct-owner leaf cores and prunes noise copies', async () => {
  const f: Fixture = await fixture();
  try {
    expect((await cli(f, ['init'])).code).toBe(0);
    put(f.root, 'issues/open/ep/EPIC.md');
    put(f.root, 'issues/open/ep/iss/ISSUE.md');
    for (const file of ['brief.md', 'state.yaml', 'plan.md']) put(f.root, `issues/open/ep/iss/lfx/${file}`);
    put(f.root, 'issues/open/ep/iss/lfx/implementation/report.md');
    put(f.root, 'issues/open/ep/iss/lfx/implementation/shot.png');
    put(f.root, 'issues/open/ep/iss/lfx/implementation/runs/x/config.yaml');
    put(f.root, 'issues/open/ep/iss/lfx/implementation/runs/x/brief.md');
    put(f.root, 'issues/chart/ch/direct/owner/ISSUE.md');
    for (const file of ['brief.md', 'state.yaml', 'plan.md', 'review-B.md'])
      put(f.root, `issues/chart/ch/direct/owner/lfy/${file}`);
    put(f.root, 'issues/chart/ch/direct/owner/lfy/implementation/report.md');
    put(f.root, 'issues/chart/ch/direct/owner/implementation/brief.md');
    put(f.root, 'issues/chart/ch/direct/owner/implementation/implementation/report.md');
    put(f.root, 'issues/open/ep/iss/implementation/brief.md');
    put(f.root, 'issues/open/ep/iss/implementation/implementation/report.md');
    put(f.root, 'issues/parked/prk/l1/brief.md');
    put(f.root, 'issues/parked/prk/l1/plan.md');
    put(f.root, 'issues/closed/cls/l2/brief.md');
    const { tracked } = await stagedIssues(f.root);
    expect(tracked).toEqual([
      'issues/chart/ch/direct/owner/ISSUE.md',
      'issues/chart/ch/direct/owner/implementation/brief.md',
      'issues/chart/ch/direct/owner/implementation/implementation/report.md',
      'issues/chart/ch/direct/owner/lfy/brief.md',
      'issues/chart/ch/direct/owner/lfy/implementation/report.md',
      'issues/chart/ch/direct/owner/lfy/state.yaml',
      'issues/closed/cls/l2/brief.md',
      'issues/config.yaml',
      'issues/open/ep/EPIC.md',
      'issues/open/ep/iss/ISSUE.md',
      'issues/open/ep/iss/implementation/brief.md',
      'issues/open/ep/iss/implementation/implementation/report.md',
      'issues/open/ep/iss/lfx/brief.md',
      'issues/open/ep/iss/lfx/implementation/report.md',
      'issues/open/ep/iss/lfx/state.yaml',
      'issues/parked/prk/l1/brief.md',
    ]);
  } finally {
    f.clean();
  }
});

test('init ignore write is idempotent, drops retired lines, keeps user lines and foreign blocks', async () => {
  const retired: string[] = ['issues/open/**/*.log', 'issues/parked/**/*.log', 'issues/chart/*/direct/**/*.log'];
  // Already holding the block: a second init changes nothing.
  const f1: Fixture = await fixture();
  try {
    expect((await cli(f1, ['init'])).code).toBe(0);
    const once: string = readFileSync(resolve(f1.root, '.gitignore'), 'utf8');
    expect((await cli(f1, ['init'])).code).toBe(0);
    expect(readFileSync(resolve(f1.root, '.gitignore'), 'utf8')).toBe(once);
    const mod = await allowlistModule();
    expect(once).toContain(blockText(mod.ALLOWLIST_PATTERNS, mod.ALLOWLIST_BEGIN, mod.ALLOWLIST_END));
    expect(once.split('\n').filter((line) => line === mod.ALLOWLIST_BEGIN)).toHaveLength(1);
  } finally {
    f1.clean();
  }
  // Retired per-folder log lines are removed; user lines survive; exactly one block.
  const f2: Fixture = await fixture();
  try {
    writeFileSync(resolve(f2.root, '.gitignore'), '.env\nlocal-build/\n' + retired.join('\n') + '\n');
    expect((await cli(f2, ['init'])).code).toBe(0);
    const written: string = readFileSync(resolve(f2.root, '.gitignore'), 'utf8');
    for (const line of retired) expect(written).not.toContain(line);
    expect(written.startsWith('.env\nlocal-build/\n')).toBe(true);
    const mod = await allowlistModule();
    expect(written).toContain(blockText(mod.ALLOWLIST_PATTERNS, mod.ALLOWLIST_BEGIN, mod.ALLOWLIST_END));
  } finally {
    f2.clean();
  }
  // A user's own issues/worktrees/ line above the block stays.
  const f3: Fixture = await fixture();
  try {
    writeFileSync(resolve(f3.root, '.gitignore'), '.env\nissues/worktrees/\n');
    expect((await cli(f3, ['init'])).code).toBe(0);
    const written: string = readFileSync(resolve(f3.root, '.gitignore'), 'utf8');
    expect(written.split('\n').filter((line) => line === 'issues/worktrees/')).toHaveLength(1);
    const mod = await allowlistModule();
    const begin: number = written.indexOf(mod.ALLOWLIST_BEGIN);
    expect(begin).toBeGreaterThan(-1);
    expect(written.indexOf('issues/worktrees/')).toBeLessThan(begin);
    expect(written.split('\n').filter((line) => line === '/issues/worktrees/')).toHaveLength(1);
    expect(written.split('\n').filter((line) => line === '/issues/seeds/')).toHaveLength(1);
    expect(written.indexOf('/issues/seeds/')).toBeGreaterThan(written.indexOf('/issues/worktrees/', begin));
  } finally {
    f3.clean();
  }
  // Another tool's marked block is untouched even when it holds retired lines.
  const f4: Fixture = await fixture();
  try {
    const foreign: string = '# >>> tamdoma-framework >>>\nissues/open/**/*.log\n.spec/\n# <<< tamdoma-framework <<<\n';
    writeFileSync(resolve(f4.root, '.gitignore'), '.env\n' + foreign + retired[0] + '\n');
    expect((await cli(f4, ['init'])).code).toBe(0);
    const written: string = readFileSync(resolve(f4.root, '.gitignore'), 'utf8');
    expect(written).toContain(foreign);
    const outsideForeign: string = written.replace(foreign, '');
    expect(outsideForeign).not.toContain('issues/open/**/*.log');
  } finally {
    f4.clean();
  }
});

test('the committed .gitignore carries the exported block and ignores the right paths', async () => {
  const f: Fixture = await fixture();
  try {
    const mod = await allowlistModule();
    const committed: string = readFileSync(resolve(import.meta.dir, '../.gitignore'), 'utf8');
    const block: string = blockText(mod.ALLOWLIST_PATTERNS, mod.ALLOWLIST_BEGIN, mod.ALLOWLIST_END);
    expect(committed).toContain(block);
    writeFileSync(resolve(f.root, '.gitignore'), committed);
    put(f.root, 'issues/timings.jsonl');
    put(f.root, 'issues/open/g/l/plan.md');
    put(f.root, 'issues/open/g/l/brief.md');
    put(f.root, 'issues/chart/ch/slots/keys/map.b64');
    put(f.root, 'issues/chart/ch/slots/merged/map.md');
    put(f.root, 'issues/chart/ch/slots/map-a3.md');
    put(f.root, 'issues/chart/ch/slots/map-A.md');
    put(f.root, 'issues/chart/ch/slots/map-merged.md');
    for (const path of [
      'issues/timings.jsonl',
      'issues/open/g/l/plan.md',
      'issues/chart/ch/slots/map-a3.md',
      'issues/chart/ch/slots/map-A.md',
      'issues/chart/ch/slots/map-merged.md',
    ]) {
      const ignored: Result = await run(['git', 'check-ignore', '--no-index', path], f.root);
      expect(ignored.code, `${path} must be ignored`).toBe(0);
    }
    for (const path of [
      'issues/open/g/l/brief.md',
      'issues/chart/ch/slots/keys/map.b64',
      'issues/chart/ch/slots/merged/map.md',
    ]) {
      const visible: Result = await run(['git', 'check-ignore', '--no-index', path], f.root);
      expect(visible.code, `${path} must not be ignored`).toBe(1);
    }
  } finally {
    f.clean();
  }
});

test('sync commits a changed allowlisted file and not a new non-allowlisted one', async () => {
  const f: Fixture = await fixture();
  try {
    expect((await cli(f, ['init'])).code).toBe(0);
    put(f.root, 'issues/open/g/l/state.yaml', 'slug: l\n');
    await command(['git', 'add', 'issues'], f.root);
    await command(['git', 'commit', '-m', 'baseline'], f.root);
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
    put(f.root, 'issues/open/g/l/state.yaml', 'slug: l\nchanged: yes\n');
    put(f.root, 'issues/open/g/l/plan.md');
    const result: Result = await cli(f, ['sync']);
    expect(result.code, result.stderr).toBe(0);
    const remote: string[] = (
      await command(['git', 'ls-tree', '-r', '--name-only', 'main'], resolve(f.home, 'remote.git'))
    )
      .split('\n')
      .filter((p) => p !== '');
    expect(remote).toContain('issues/open/g/l/state.yaml');
    expect(remote).not.toContain('issues/open/g/l/plan.md');
    expect(await command(['git', 'show', 'main:issues/open/g/l/state.yaml'], resolve(f.home, 'remote.git'))).toBe(
      'slug: l\nchanged: yes',
    );
  } finally {
    f.clean();
  }
});
