import { test, expect } from 'bun:test';
import { dirname, resolve } from 'node:path';
import {
  appendFileSync,
  readFileSync,
  existsSync,
  mkdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
  readdirSync,
  statSync,
} from 'node:fs';
import {
  fixture,
  cli,
  leaf,
  yaml,
  fakeGh,
  procFixture,
  type GhFixture,
  type ProcFixture,
  type Fixture,
  greenReceipt,
  verified,
  holding,
} from './helpers';
import { readState, saveState, type Batch, type Failure, type State } from '../src/state';
import { command, run, type Result } from '../src/shell';
import type { GhStep } from './fake-gh';
import { z } from 'zod';
import {
  blockNotices,
  hcCore,
  hcFixture,
  noticeFiles,
  noticeFolder,
  type HcCore,
  type HcFixture,
  stopCoresAfterFile,
} from './hc-fixture';
import { noticeId } from '../src/notice';

stopCoresAfterFile();

function bytes(path: string): string {
  return readFileSync(resolve(path, 'state.yaml'), 'utf8');
}
// The skip line a pass prints for a leaf it could not finish: repo, path, slug and error, no source.
const skipLine = z.object({ repo: z.string(), path: z.string(), slug: z.string(), error: z.string() }).strict();
// Each herdr-app tab rename akrogon asked for, as [tab, name], all through the fixture core's app home.
function renames(f: HcFixture): string[][] {
  const calls = f.core.appCalls().filter((call) => call.argv[1] === 'tab.rename');
  for (const call of calls) expect(call.home).toBe(f.core.appHome);
  return calls.map((call) => [call.argv[3], call.argv[5]]);
}
function renameWarnings(result: Result): { warning: string; slug: string; tab: string; name: string; error: string }[] {
  return result.stderr
    .split('\n')
    .filter((line) => line.startsWith('{'))
    .map((line) =>
      z
        .object({ warning: z.string(), slug: z.string(), tab: z.string(), name: z.string(), error: z.string() })
        .parse(JSON.parse(line)),
    )
    .filter((line) => line.warning === 'tab rename failed');
}
// A leaf held by an open blocker: the move's own-leaf pass (plan D14) starts no seat for it, so the
// case sees only the move's own rename.
function parked(f: HcFixture, slug: string, phase: string, extra: object): string {
  leaf(f, `${slug}-blocker`, 'plan.synthesis', {}, `${slug}-blocker-issue`);
  return leaf(f, slug, phase, { ...extra, 'blocked-by': [`${slug}-blocker`] });
}
const seatRefusal: string =
  'Leaf is failed. A seat cannot resume it. Operator recovery omits --slot after the blocker is resolved.';
test('valid phase transition rejects a mismatched repo key without changing state or history', async () => {
  const f: Fixture = await fixture();
  try {
    const path: string = leaf(f, 'wrong-key', 'plan.synthesis', { repo: 'other' });
    const before: string = bytes(path);
    const history: string = resolve(f.root, 'issues/log.jsonl');
    writeFileSync(history, '');
    const result: Result = await cli(f, ['phase', 'wrong-key', 'implement', '--slot', 'A']);
    expect(result.code).not.toBe(0);
    expect(result.stderr).toContain(path);
    expect(result.stderr).toMatch(/stored[^\n]*other/i);
    expect(result.stderr).toContain(`registered key "${f.repo}"`);
    expect(bytes(path)).toBe(before);
    expect(readFileSync(history, 'utf8')).toBe('');
  } finally {
    f.clean();
  }
});

test('real same-slot and different-slot races record once and refuse stale moves unchanged', async () => {
  const f: Fixture = await fixture();
  try {
    const stamp: string = '2026-09-11T12:00:00.000Z';
    const path: string = leaf(f, 'race', 'check.review', {
      busy_since: { A: stamp },
      busy_notified: { A: stamp },
    });
    const same: Result[] = await Promise.all([
      cli(f, ['phase', 'race', 'merge', '--slot', 'A', '--verdict', 'ready']),
      cli(f, ['phase', 'race', 'merge', '--slot', 'A', '--verdict', 'ready']),
    ]);
    expect(same.map((r) => r.code).sort()).toEqual([0, 1]);
    expect(readState(path).done).toEqual(['A']);
    const before: string = bytes(path);
    expect((await cli(f, ['phase', 'race', 'implement', '--slot', 'B'])).code).not.toBe(0);
    expect(bytes(path)).toBe(before);
    expect((await cli(f, ['phase', 'race', 'merge', '--slot', 'B', '--verdict', 'ready'])).code).toBe(0);
    expect(readState(path)).toMatchObject({
      phase: 'merge',
      busy_since: { A: stamp },
      busy_notified: { A: stamp },
    });
    const moved: string = bytes(path);
    expect((await cli(f, ['phase', 'race', 'merge', '--slot', 'B', '--verdict', 'ready'])).code).not.toBe(0);
    expect(bytes(path)).toBe(moved);
    const other: string = leaf(f, 'other', 'check.review');
    const different: Result[] = await Promise.all(
      ['A', 'B'].map((slot) => cli(f, ['phase', 'other', 'merge', '--slot', slot, '--verdict', 'ready'])),
    );
    expect(different.every((r) => r.code === 0)).toBe(true);
    expect(different.filter((r) => r.stdout === 'moved merge')).toHaveLength(1);
    expect(readState(other)).toMatchObject({ phase: 'merge', done: [], attempts: { A: 0, B: 0 } });
    expect(readFileSync(resolve(f.root, 'issues/log.jsonl'), 'utf8').trim().split('\n')).toHaveLength(2);
  } finally {
    f.clean();
  }
});

test('review fix routes to check.repair, B hands to A past the configured count, rechecks only B, permits operator restart', async () => {
  const f: Fixture = await fixture();
  try {
    yaml(resolve(f.root, 'issues/config.yaml'), { fix_rounds: 1, grounding: 'none' });
    const path: string = leaf(f, 'repair', 'check.review');
    const proc = procFixture(f);
    expect((await cli(f, ['phase', 'repair', 'merge', '--slot', 'A'])).code).not.toBe(0);
    expect((await cli(f, ['phase', 'repair', 'merge', '--slot', 'A', '--verdict', 'nits'])).stdout).toBe('recorded');
    expect((await cli(f, ['phase', 'repair', 'check.repair', '--slot', 'B', '--verdict', 'fix'])).stdout).toBe(
      'moved check.repair',
    );
    expect(readState(path).fix_rounds).toBe(0);
    expect((await cli(f, ['phase', 'repair', 'merge', '--slot', 'A'])).code).not.toBe(0);
    expect((await cli(f, ['phase', 'repair', 'check.fix', '--slot', 'B', '--pairs', '0'])).stdout).toBe(
      'moved check.fix',
    );
    expect(readState(path).fix_rounds).toBe(1);
    expect((await cli(f, ['phase', 'repair', 'check.review'])).code).toBe(0);
    expect((await cli(f, ['phase', 'repair', 'merge', '--slot', 'A', '--verdict', 'ready'])).code).not.toBe(0);
    expect((await cli(f, ['phase', 'repair', 'check.repair', '--slot', 'B', '--verdict', 'fix'])).stdout).toBe(
      'moved check.repair',
    );
    expect(readState(path).fix_rounds).toBe(1);
    expect(
      (await cli(f, ['phase', 'repair', 'check.fix', '--slot', 'B', '--pairs', '0'], f.root, proc.env)).stdout,
    ).toBe('moved check.fix');
    expect(readState(path)).toMatchObject({ phase: 'check.fix', fix_rounds: 2 });
    expect(readState(path).failure).toBeUndefined();
    expect(
      (await cli(f, ['phase', 'repair', 'failed', '--slot', 'A', '--reason', 'needs a decision'], f.root, proc.env))
        .stdout,
    ).toBe('moved failed');
    expect((await cli(f, ['phase', 'repair', 'implement'], f.root, proc.env)).code).toBe(0);
    expect(readState(path)).toMatchObject({ phase: 'implement', fix_rounds: 2 });
    const cappedPath: string = leaf(f, 'capped', 'check.repair', { fix_rounds: 1 });
    expect((await cli(f, ['phase', 'capped', 'check.fix'], f.root, proc.env)).stdout).toBe('moved check.fix');
    expect(readState(cappedPath)).toMatchObject({
      phase: 'check.fix',
      fix_rounds: 2,
    });
    expect(readState(cappedPath).failure).toBeUndefined();
    const log = JSON.parse(readFileSync(resolve(f.root, 'issues/log.jsonl'), 'utf8').split('\n')[0]);
    expect(log).toMatchObject({
      from: 'check.review',
      to: 'check.repair',
      slot: 'B',
      verdict: { A: 'nits', B: 'fix' },
      fix_rounds: 0,
      session: null,
    });
    expect(Object.keys(log).sort()).toEqual(
      [
        'ts',
        'repo',
        'slug',
        'from',
        'to',
        'slot',
        'attempts',
        'fix_rounds',
        'verdict',
        'head',
        'diff',
        'session',
      ].sort(),
    );
  } finally {
    f.clean();
  }
});

test('a fix verdict with check.fix requested moves a non-direct leaf with sole reviewer B straight to check.fix', async () => {
  const f: Fixture = await fixture();
  try {
    yaml(resolve(f.root, 'issues/config.yaml'), { implement: 'inline', grounding: 'none' });
    const path: string = leaf(f, 'direct-fix', 'check.review');
    const moved: Result = await cli(f, ['phase', 'direct-fix', 'check.fix', '--slot', 'B', '--verdict', 'fix']);
    expect(moved.stdout).toBe('moved check.fix');
    expect(readState(path)).toMatchObject({ phase: 'check.fix', fix_rounds: 1 });
    const row = JSON.parse(readFileSync(resolve(f.root, 'issues/log.jsonl'), 'utf8').trim());
    expect(row).toMatchObject({ from: 'check.review', to: 'check.fix', slot: 'B', verdict: { B: 'fix' } });
    const checkPath: string = leaf(f, 'check-ok', 'check.review');
    const checkBefore: string = bytes(checkPath);
    const ok: Result = await cli(f, ['phase', 'check-ok', 'check.fix', '--slot', 'B', '--verdict', 'fix', '--check']);
    expect(ok.code).toBe(0);
    expect(ok.stdout).toBe('ok');
    expect(bytes(checkPath)).toBe(checkBefore);
    yaml(resolve(f.root, 'issues/config.yaml'), { grounding: 'none' });
    const subPath: string = leaf(f, 'sub-fix', 'check.review', { fix_rounds: 1 });
    const sub: Result = await cli(f, ['phase', 'sub-fix', 'check.fix', '--slot', 'B', '--verdict', 'fix']);
    expect(sub.stdout).toBe('moved check.fix');
    expect(readState(subPath)).toMatchObject({ phase: 'check.fix', fix_rounds: 2 });
  } finally {
    f.clean();
  }
});

test('a check.fix request from check.review is refused without a fix verdict, a sole required B or a non-direct leaf, and fix keeps the check.repair path', async () => {
  const f: Fixture = await fixture();
  try {
    yaml(resolve(f.root, 'issues/config.yaml'), { implement: 'inline', grounding: 'none' });
    const history: string = resolve(f.root, 'issues/log.jsonl');
    const rows = (): number =>
      existsSync(history) ? readFileSync(history, 'utf8').trim().split('\n').filter(Boolean).length : 0;
    const notFixPath: string = leaf(f, 'rf-not-fix', 'check.review');
    const notFixBefore: string = bytes(notFixPath);
    const notFix: Result = await cli(f, ['phase', 'rf-not-fix', 'check.fix', '--slot', 'B', '--verdict', 'ready']);
    expect(notFix.code).not.toBe(0);
    expect(bytes(notFixPath)).toBe(notFixBefore);
    const notFixCheck: Result = await cli(f, [
      'phase',
      'rf-not-fix',
      'check.fix',
      '--slot',
      'B',
      '--verdict',
      'ready',
      '--check',
    ]);
    expect(notFixCheck.code).not.toBe(0);
    expect(bytes(notFixPath)).toBe(notFixBefore);
    expect(rows()).toBe(0);
    expect((await cli(f, ['phase', 'rf-not-fix', 'check.repair', '--slot', 'B', '--verdict', 'fix'])).stdout).toBe(
      'moved check.repair',
    );
    expect(readState(notFixPath)).toMatchObject({ phase: 'check.repair', fix_rounds: 0 });
    const directPath: string = leaf(f, 'rf-direct', 'check.review', { direct: true });
    const directBefore: string = bytes(directPath);
    const direct: Result = await cli(f, ['phase', 'rf-direct', 'check.fix', '--slot', 'B', '--verdict', 'fix']);
    expect(direct.code).not.toBe(0);
    expect(bytes(directPath)).toBe(directBefore);
    expect(rows()).toBe(1);
    expect((await cli(f, ['phase', 'rf-direct', 'check.repair', '--slot', 'B', '--verdict', 'fix'])).stdout).toBe(
      'moved check.repair',
    );
    expect(readState(directPath)).toMatchObject({ phase: 'check.repair', fix_rounds: 0 });
    yaml(resolve(f.root, 'issues/config.yaml'), { grounding: 'none' });
    const blindPath: string = leaf(f, 'rf-blind', 'check.review');
    const blindBefore: string = bytes(blindPath);
    const blind: Result = await cli(f, ['phase', 'rf-blind', 'check.fix', '--slot', 'B', '--verdict', 'fix']);
    expect(blind.code).not.toBe(0);
    expect(bytes(blindPath)).toBe(blindBefore);
    expect(rows()).toBe(2);
    expect((await cli(f, ['phase', 'rf-blind', 'check.repair', '--slot', 'B', '--verdict', 'fix'])).stdout).toBe(
      'recorded',
    );
    expect((await cli(f, ['phase', 'rf-blind', 'merge', '--slot', 'A', '--verdict', 'nits'])).stdout).toBe(
      'moved check.repair',
    );
    expect(readState(blindPath)).toMatchObject({ phase: 'check.repair', fix_rounds: 0 });
    yaml(resolve(f.root, 'issues/config.yaml'), { implement: 'inline', grounding: 'none' });
    const repairPath: string = leaf(f, 'keep-repair', 'check.review');
    expect((await cli(f, ['phase', 'keep-repair', 'check.repair', '--slot', 'B', '--verdict', 'fix'])).stdout).toBe(
      'moved check.repair',
    );
    expect(readState(repairPath)).toMatchObject({ phase: 'check.repair', fix_rounds: 0 });
    const mergePath: string = leaf(f, 'keep-merge', 'check.review');
    expect((await cli(f, ['phase', 'keep-merge', 'merge', '--slot', 'B', '--verdict', 'fix'])).stdout).toBe(
      'moved check.repair',
    );
    expect(readState(mergePath)).toMatchObject({ phase: 'check.repair', fix_rounds: 0 });
  } finally {
    f.clean();
  }
});

test('a leaf whose state a command left read-only still moves through phase', async () => {
  const f: Fixture = await fixture();
  try {
    procFixture(f);
    const path: string = leaf(f, 'read-only', 'plan.synthesis');
    saveState(path, readState(path));
    expect(statSync(resolve(path, 'state.yaml')).mode & 0o777).toBe(0o444);
    const moved: Result = await cli(f, ['phase', 'read-only', 'implement', '--slot', 'A']);
    expect(moved.stdout).toBe('moved implement');
    expect(readState(path).phase).toBe('implement');
  } finally {
    f.clean();
  }
});

test('a failed move logs the state failure object while a moved record omits failure and prints in status', async () => {
  const f: Fixture = await fixture();
  try {
    const proc: ProcFixture = procFixture(f);
    const path: string = leaf(f, 'log-failure', 'plan.synthesis');
    const moved: Result = await cli(f, ['phase', 'log-failure', 'implement', '--slot', 'A']);
    expect(moved.stdout).toBe('moved implement');
    const history: string = resolve(f.root, 'issues/log.jsonl');
    const lines: string[] = readFileSync(history, 'utf8').trim().split('\n');
    const movedRecord = JSON.parse(lines[0]);
    expect(movedRecord).toMatchObject({ from: 'plan.synthesis', to: 'implement' });
    expect('failure' in movedRecord).toBe(false);
    const status: Result = await cli(f, ['status', 'log-failure']);
    expect(status.code).toBe(0);
    expect(status.stdout).toContain('History:');
    expect(status.stdout).toContain(lines[0]);
    const failed: Result = await cli(
      f,
      ['phase', 'log-failure', 'failed', '--slot', 'A', '--reason', 'seats disagree'],
      f.root,
      proc.env,
    );
    expect(failed.stdout).toBe('moved failed');
    const failedRecord = JSON.parse(readFileSync(history, 'utf8').trim().split('\n')[1]);
    expect(failedRecord).toMatchObject({ from: 'implement', to: 'failed' });
    expect(failedRecord.failure).toEqual(readState(path).failure);
    expect(failedRecord.failure).toMatchObject({
      cause: 'blocked',
      phase: 'implement',
      slot: 'A',
      reason: 'seats disagree',
    });
  } finally {
    f.clean();
  }
});

test('handoff to review refuses a dirty worktree at every move and issue files on the branch, then passes', async () => {
  const f: Fixture = await fixture();
  try {
    const worktree: string = resolve(f.home, 'wt');
    await command(['git', 'worktree', 'add', '-b', 'dirty', worktree], f.root);
    const path: string = leaf(f, 'dirty', 'implement', { worktree });
    writeFileSync(resolve(worktree, 'work'), 'done\n');
    await verified(f, 'dirty', 'leaf');
    const refused: Result = await cli(f, ['phase', 'dirty', 'check.review', '--slot', 'A']);
    expect(refused.code).not.toBe(0);
    expect(refused.stderr).toContain('Uncommitted work');
    expect(readState(path).phase).toBe('implement');
    await command(['git', 'add', 'work'], worktree);
    await command(['git', 'commit', '-m', 'work'], worktree);
    mkdirSync(resolve(worktree, 'issues/open/issue/dirty'), { recursive: true });
    writeFileSync(resolve(worktree, 'issues/open/issue/dirty/review-B.md'), 'stray artifact\n');
    await command(['git', 'add', 'issues'], worktree);
    await command(['git', 'commit', '-m', 'artifact on branch'], worktree);
    await verified(f, 'dirty', 'leaf');
    const artifacts: Result = await cli(f, ['phase', 'dirty', 'check.review', '--slot', 'A']);
    expect(artifacts.code).not.toBe(0);
    expect(artifacts.stderr).toContain('Issue files on leaf branch');
    expect(readState(path).phase).toBe('implement');
    await command(['git', 'reset', '--hard', 'HEAD~1'], worktree);
    await verified(f, 'dirty', 'leaf');
    expect((await cli(f, ['phase', 'dirty', 'check.review', '--slot', 'A'])).code).toBe(0);
    expect(readState(path).phase).toBe('check.review');
    writeFileSync(resolve(worktree, 'lesson'), 'late\n');
    const late: Result = await cli(f, ['phase', 'dirty', 'merge', '--slot', 'A', '--verdict', 'ready']);
    expect(late.code).not.toBe(0);
    expect(late.stderr).toContain('Uncommitted work');
    expect(readState(path).phase).toBe('check.review');
  } finally {
    f.clean();
  }
});

test('a move refuses while a registered worker worktree remains and passes once it is removed, while failed recovery and plain dirs never block', async () => {
  const f: Fixture = await fixture();
  try {
    const store: string = resolve(f.home, '.akrogon/worktrees', f.repo);
    const worktree: string = resolve(f.home, 'wt');
    await command(['git', 'worktree', 'add', '-b', 'workers', worktree], f.root);
    const path: string = leaf(f, 'workers', 'implement', { worktree });
    writeFileSync(resolve(worktree, 'work'), 'done\n');
    await command(['git', 'add', 'work'], worktree);
    await command(['git', 'commit', '-m', 'work'], worktree);
    await verified(f, 'workers', 'leaf');
    const worker: string = resolve(store, 'workers-u1');
    await command(['git', 'worktree', 'add', '--detach', worker], worktree);
    mkdirSync(resolve(store, 'workers-u2'), { recursive: true });
    const refused: Result = await cli(f, ['phase', 'workers', 'check.review', '--slot', 'A']);
    expect(refused.code).not.toBe(0);
    expect(refused.stderr).toContain(worker);
    expect(refused.stderr).toContain('git worktree remove');
    expect(refused.stderr).not.toContain('workers-u2');
    expect(readState(path).phase).toBe('implement');
    await command(['git', 'worktree', 'remove', worker], f.root);
    expect((await cli(f, ['phase', 'workers', 'check.review', '--slot', 'A'])).code).toBe(0);
    expect(readState(path).phase).toBe('check.review');
    const peerWorktree: string = resolve(store, 'workers-u1');
    await command(['git', 'worktree', 'add', '-b', 'workers-u1', peerWorktree], f.root);
    leaf(f, 'workers-u1', 'implement', { worktree: peerWorktree });
    const peer: Result = await cli(f, ['phase', 'workers', 'merge', '--slot', 'B', '--verdict', 'ready']);
    expect(peer.code).toBe(0);
    expect(readState(path).done).toContain('B');
    const closedStore: string = resolve(f.root, 'issues/closed/issue');
    mkdirSync(closedStore, { recursive: true });
    const peerPath: string = resolve(f.root, 'issues/open/issue/workers-u1');
    await command(['git', 'worktree', 'remove', peerWorktree], f.root);
    await command(['mv', peerPath, resolve(closedStore, 'workers-u1')]);
    await command(['git', 'worktree', 'add', '--detach', peerWorktree], f.root);
    const shadowed: Result = await cli(f, [
      'phase',
      'workers',
      'merge',
      '--slot',
      'A',
      '--verdict',
      'ready',
      '--check',
    ]);
    expect(shadowed.code).not.toBe(0);
    expect(shadowed.stderr).toContain(peerWorktree);
    await command(['git', 'worktree', 'remove', peerWorktree], f.root);
    const failedPath: string = leaf(f, 'stuck', 'failed', {
      failure: { cause: 'blocked', phase: 'implement', slot: 'A', reason: 'x' },
    });
    await command(['git', 'worktree', 'add', '--detach', resolve(store, 'stuck-u1')], f.root);
    const recovered: Result = await cli(f, ['phase', 'stuck', 'implement']);
    expect(recovered.code).toBe(0);
    expect(readState(failedPath).phase).toBe('implement');
  } finally {
    f.clean();
  }
});

test('an open peer checkout recorded through a symlinked worktree store is not taken for a worker', async () => {
  const f: Fixture = await fixture();
  try {
    const real: string = resolve(f.home, 'real-store');
    mkdirSync(real);
    mkdirSync(resolve(f.home, '.akrogon/worktrees'), { recursive: true });
    const store: string = resolve(f.home, '.akrogon/worktrees', f.repo);
    symlinkSync(real, store);
    const worktree: string = resolve(store, 'linked');
    await command(['git', 'worktree', 'add', '-b', 'linked', worktree], f.root);
    const path: string = leaf(f, 'linked', 'implement', { worktree });
    writeFileSync(resolve(worktree, 'work'), 'done\n');
    await command(['git', 'add', 'work'], worktree);
    await command(['git', 'commit', '-m', 'work'], worktree);
    await verified(f, 'linked', 'leaf');
    const peerWorktree: string = resolve(store, 'linked-u1');
    await command(['git', 'worktree', 'add', '-b', 'linked-u1', peerWorktree], f.root);
    leaf(f, 'linked-u1', 'implement', { worktree: peerWorktree });
    const moved: Result = await cli(f, ['phase', 'linked', 'check.review', '--slot', 'A']);
    expect(moved.stderr).not.toContain('Worker worktrees remain');
    expect(moved.code).toBe(0);
    expect(readState(path).phase).toBe('check.review');
  } finally {
    f.clean();
  }
});

test('completion prints only when the owner finishes, stays silent on inner issues and retries', async () => {
  const f: Fixture = await fixture();
  try {
    // merge_stamp fixes the queue order the dropped Promise.all race relied on; the
    // one-holder-per-repo rule requires sequential merges.
    leaf(f, 'one', 'merge', { ...holding(f), merge_stamp: '2026-10-05T20:00:00Z' }, 'epic/first');
    leaf(f, 'two', 'merge', { ...holding(f), merge_stamp: '2026-10-05T20:00:01Z' }, 'epic/first');
    leaf(f, 'three', 'merge', { ...holding(f), merge_stamp: '2026-10-05T20:00:02Z' }, 'epic/second');
    mkdirSync(resolve(f.root, 'issues/chart/epic'), { recursive: true });
    writeFileSync(resolve(f.root, 'issues/chart/epic/CHART.md'), '# Chart: epic\n');
    greenReceipt(f, await command(['git', 'rev-parse', 'HEAD'], f.root), 'merge');
    const race: Result[] = [];
    for (const slug of ['one', 'two']) race.push(await cli(f, ['phase', slug, 'merged']));
    expect(race.every((r) => r.code === 0)).toBe(true);
    for (const r of race) {
      expect(r.stdout).not.toContain('issue complete');
      expect(r.stdout).not.toContain('epic complete');
    }
    expect(existsSync(resolve(f.root, 'issues/open/epic'))).toBe(true);
    const final: Result = await cli(f, ['phase', 'three', 'merged']);
    expect(final.code).toBe(0);
    expect(final.stdout.split('\n').filter((line) => line.includes('complete'))).toEqual(['epic complete epic']);
    expect(existsSync(resolve(f.root, 'issues/closed/epic/first/one/state.yaml'))).toBe(true);
    expect(existsSync(resolve(f.root, 'issues/open/epic'))).toBe(false);
    expect(existsSync(resolve(f.root, 'issues/chart/epic/CHART.md'))).toBe(true);
    expect(existsSync(resolve(f.root, 'issues/closed/epic/chart'))).toBe(false);
    const repeated: Result = await cli(f, ['phase', 'three', 'merged']);
    expect(repeated.code).not.toBe(0);
    expect(repeated.stdout).not.toContain('complete');
    leaf(f, 'penultimate', 'merge', { ...holding(f), merge_stamp: '2026-10-05T20:00:03Z' }, 'standalone');
    leaf(f, 'last', 'merge', { ...holding(f), merge_stamp: '2026-10-05T20:00:04Z' }, 'standalone');
    const standalone: Result[] = [];
    for (const slug of ['penultimate', 'last']) standalone.push(await cli(f, ['phase', slug, 'merged']));
    expect(standalone.every((r) => r.code === 0)).toBe(true);
    expect(standalone.flatMap((r) => r.stdout.split('\n')).filter((line) => line.includes('complete'))).toEqual([
      'issue complete standalone',
    ]);
    expect(existsSync(resolve(f.root, 'issues/closed/standalone/last/state.yaml'))).toBe(true);
  } finally {
    f.clean();
  }
});

function snapshot(dir: string, prefix: string = ''): Map<string, Buffer> {
  return new Map(
    readdirSync(dir).flatMap((entry): [string, Buffer][] => {
      const path: string = resolve(dir, entry);
      const name: string = prefix === '' ? entry : `${prefix}/${entry}`;
      return statSync(path).isDirectory() ? [...snapshot(path, name)] : [[name, readFileSync(path)]];
    }),
  );
}

test('completion leaves a chart holding a same-slug draft in place and keeps the inventory readable', async () => {
  const f: Fixture = await fixture();
  try {
    const alpha: string = leaf(f, 'alpha', 'merge', holding(f), 'epic/one');
    leaf(f, 'beta', 'merge', holding(f), 'epic/two');
    const chart: string = resolve(f.root, 'issues/chart/epic');
    const slot: string = resolve(chart, 'slots/leaf-draft/alpha');
    mkdirSync(slot, { recursive: true });
    writeFileSync(resolve(chart, 'CHART.md'), '# Chart: epic\n');
    writeFileSync(resolve(slot, 'state.yaml'), readFileSync(resolve(alpha, 'state.yaml')));
    const before: Map<string, Buffer> = snapshot(chart);
    greenReceipt(f, await command(['git', 'rev-parse', 'HEAD'], f.root), 'merge');
    for (const slug of ['alpha', 'beta']) expect((await cli(f, ['phase', slug, 'merged'])).code).toBe(0);
    expect(snapshot(chart)).toEqual(before);
    const all: Result = await cli(f, ['next', '--all'], f.root, procFixture(f).env);
    expect(all.code).toBe(0);
    expect(all.stderr).not.toContain('Invalid leaf depth');
    expect(all.stderr).not.toContain('Duplicate leaf slug');
    expect((await cli(f, ['status', 'alpha'])).code).toBe(0);
  } finally {
    f.clean();
  }
});

test('failed log preserves committed state and failed container rename retries without replay', async () => {
  const f: Fixture = await fixture();
  try {
    const path: string = leaf(f, 'log-error', 'plan.synthesis');
    mkdirSync(resolve(f.root, 'issues/log.jsonl'));
    const failed: Result = await cli(f, ['phase', 'log-error', 'implement']);
    expect(failed.code).not.toBe(0);
    expect(failed.stderr).toContain('implement');
    expect(failed.stderr).toContain('committed');
    expect(failed.stderr).toContain('log append failed');
    expect(failed.stderr).toContain('EISDIR');
    expect(readState(path).phase).toBe('implement');
    const before: string = bytes(path);
    expect((await cli(f, ['phase', 'log-error', 'implement'])).code).not.toBe(0);
    expect(bytes(path)).toBe(before);
    rmSync(resolve(f.root, 'issues/log.jsonl'), { recursive: true });
    leaf(f, 'close-error', 'merged', {}, 'closing');
    mkdirSync(resolve(f.root, 'issues/closed/closing'), { recursive: true });
    expect((await cli(f, ['phase', 'close-error', 'merged'])).code).not.toBe(0);
    rmSync(resolve(f.root, 'issues/closed/closing'), { recursive: true });
    const retried: Result = await cli(f, ['phase', 'close-error', 'merged']);
    expect(retried.stdout).not.toContain('issue complete');
    expect(retried.stdout).not.toContain('epic complete');
    expect(existsSync(resolve(f.root, 'issues/closed/closing/close-error/state.yaml'))).toBe(true);
    expect(existsSync(resolve(f.root, 'issues/log.jsonl'))).toBe(false);
  } finally {
    f.clean();
  }
});

test('failed log diagnostics report committed state without replay', async () => {
  const f: Fixture = await fixture();
  try {
    const path: string = leaf(f, 'diagnostic-error', 'plan.synthesis');
    yaml(resolve(f.root, 'issues/config.yaml'), { default_branch: 'missing-base', grounding: 'none' });
    const failed: Result = await cli(f, ['phase', 'diagnostic-error', 'implement']);
    expect(failed.code).not.toBe(0);
    expect(failed.stderr).toContain('implement');
    expect(failed.stderr).toContain('committed');
    expect(failed.stderr).toContain('log append failed');
    expect(failed.stderr).toContain('merge-base');
    expect(failed.stderr).toContain('origin/missing-base');
    expect(failed.stderr).toContain('Not a valid object name');
    expect(readState(path).phase).toBe('implement');
    const before: string = bytes(path);
    yaml(resolve(f.root, 'issues/config.yaml'), { grounding: 'none' });
    const retried: Result = await cli(f, ['phase', 'diagnostic-error', 'implement']);
    expect(retried.code).not.toBe(0);
    expect(retried.stderr).toContain('Illegal move');
    expect(bytes(path)).toBe(before);
    expect(existsSync(resolve(f.root, 'issues/log.jsonl'))).toBe(false);
  } finally {
    f.clean();
  }
});

async function sourceWorktree(f: Fixture, name: string): Promise<string> {
  const worktree: string = resolve(f.home, name);
  await command(['git', 'worktree', 'add', '-b', name, worktree], f.root);
  writeFileSync(resolve(worktree, `${name}.txt`), name);
  await command(['git', 'add', `${name}.txt`], worktree);
  await command(['git', 'commit', '-m', name], worktree);
  greenReceipt(f, await command(['git', 'rev-parse', 'HEAD'], worktree), 'merge');
  return worktree;
}

test('asymmetric and empty leaf sources defer until epic completion under open locks', async () => {
  const f: Fixture = await fixture();
  try {
    const gh: GhFixture = fakeGh(f);
    const first: string = await sourceWorktree(f, 'earlier');
    const last: string = await sourceWorktree(f, 'trigger');
    let head: string = await command(['git', 'rev-parse', 'HEAD'], last);
    expect(head).not.toBe(await command(['git', 'rev-parse', 'HEAD'], f.root));
    expect(head).not.toBe(await command(['git', 'rev-parse', 'HEAD'], first));
    leaf(
      f,
      'one',
      'merge',
      { ...holding(f), worktree: first, sources: ['team/project#1', 'team/project#2'] },
      'epic/first',
    );
    leaf(f, 'empty', 'merged', {}, 'epic/first');
    const main: string = await command(['git', 'rev-parse', 'refs/remotes/origin/main'], f.root);
    const second: string = leaf(
      f,
      'two',
      'check.review',
      { worktree: last, sources: ['team/project#2', 'team/project#3'] },
      'epic/second',
    );
    expect((await cli(f, ['phase', 'one', 'merged'], f.root, gh.env)).code).toBe(0);
    expect(existsSync(gh.db + '.calls')).toBe(false);
    await command(['git', 'rebase', 'origin/main'], last);
    head = await command(['git', 'rev-parse', 'HEAD'], last);
    greenReceipt(f, head, 'merge');
    saveState(second, {
      ...readState(second),
      phase: 'merge',
      batch: { attempt: 'a1', built_on: main, holder: { base: main, head }, applied: true },
    });
    const probe: NonNullable<GhStep['probe']> = {
      open: resolve(f.root, 'issues/open/epic'),
      closed: resolve(f.root, 'issues/closed/epic'),
      lock: resolve(f.home, '.lock'),
      worktree: last,
    };
    writeFileSync(
      gh.db,
      JSON.stringify(
        [1, 2, 3].flatMap((): GhStep[] => [
          { stdout: '{"state":"OPEN"}', probe },
          { stdout: '', probe },
        ]),
      ),
    );
    const result: Result = await cli(f, ['phase', 'two', 'merged'], f.root, {
      ...gh.env,
      GH_HOST: 'elsewhere.invalid',
      GH_REPO: 'elsewhere/other',
    });
    expect(result).toMatchObject({ code: 0 });
    expect(JSON.parse(readFileSync(gh.db, 'utf8'))).toEqual([]);
    expect(
      readFileSync(gh.db + '.probes', 'utf8')
        .trim()
        .split('\n'),
    ).toHaveLength(6);
    const calls: { args: string[]; cwd: string }[] = readFileSync(gh.db + '.calls', 'utf8')
      .trim()
      .split('\n')
      .map((line) => z.object({ args: z.array(z.string()), cwd: z.string() }).parse(JSON.parse(line)));
    expect(
      calls
        .filter((call) => call.args[1] === 'close')
        .map((call) => call.args)
        .sort(),
    ).toEqual(
      [1, 2, 3].map((n) => ['issue', 'close', '-R', 'team/project', String(n), '--comment', 'delivered by two']),
    );
    expect(
      calls
        .filter((call) => call.args[1] === 'view')
        .map((call) => call.args)
        .sort(),
    ).toEqual([1, 2, 3].map((n) => ['issue', 'view', '-R', 'team/project', String(n), '--json', 'state']));
    expect(calls.every((call) => call.cwd === f.root)).toBe(true);
    expect(
      readFileSync(gh.db + '.probes', 'utf8')
        .trim()
        .split('\n')
        .map((line) => z.object({ host: z.string() }).parse(JSON.parse(line)).host),
    ).toEqual(Array(6).fill('github.com'));
  } finally {
    f.clean();
  }
});

test('source retries recheck state, skip CLOSED, and continue after final failures without moving', async () => {
  const f: Fixture = await fixture();
  try {
    const gh: GhFixture = fakeGh(f);
    const worktree: string = await sourceWorktree(f, 'source');
    const sources: string[] = [
      'team/project#1',
      'team/project#2',
      'team/project#3',
      'team/project#4',
      'team/project#5',
      'team/project#6',
      'team/project#8',
      'team/project#7',
    ];
    leaf(f, 'source', 'merge', { ...holding(f), worktree, sources });
    const view = (n: number, stdout: string = '{"state":"OPEN"}', code: number = 0): GhStep => ({
      args: ['issue', 'view', '-R', 'team/project', String(n), '--json', 'state'],
      stdout,
      code,
      stderr: code ? 'view failure' : '',
    });
    const close = (n: number, code: number = 0): GhStep => ({
      args: ['issue', 'close', '-R', 'team/project', String(n), '--comment', 'delivered by source'],
      stdout: '',
      code,
      stderr: code ? 'close failure' : '',
    });
    writeFileSync(
      gh.db,
      JSON.stringify([
        view(1, '{"state":"CLOSED"}'),
        view(2),
        close(2, 1),
        view(2),
        { stdout: JSON.stringify([[{ body: 'delivered by source extra' }]]) },
        close(2),
        view(3),
        close(3, 1),
        view(3, '{"state":"CLOSED"}'),
        view(4),
        close(4, 1),
        view(4),
        { stdout: '[[]]' },
        close(4, 1),
        view(5, '', 1),
        view(5, '', 1),
        view(6, '{"state":"INVALID"}'),
        view(8, '{malformed-json'),
        view(7),
        close(7),
        // The move's own-leaf pass (plan D14) retries the closure once: sources closed by now
        // read CLOSED, #4 and #5 fail their view twice, #6 and #8 answer as before.
        view(1, '{"state":"CLOSED"}'),
        view(2, '{"state":"CLOSED"}'),
        view(3, '{"state":"CLOSED"}'),
        view(4, '', 1),
        view(4, '', 1),
        view(5, '', 1),
        view(5, '', 1),
        view(6, '{"state":"INVALID"}'),
        view(8, '{malformed-json'),
        view(7, '{"state":"CLOSED"}'),
      ]),
    );
    const result: Result = await cli(f, ['phase', 'source', 'merged'], f.root, gh.env);
    expect(result.code).not.toBe(0);
    const lines: unknown[] = result.stderr
      .split('\n')
      .filter((line) => /^\s*\{.*\}\s*$/.test(line))
      .map((line) => JSON.parse(line));
    // The own-leaf pass reports its failed closure once, as a skip line with no source.
    expect(lines.filter((line) => skipLine.safeParse(line).success)).toEqual([
      expect.objectContaining({ slug: 'source', error: expect.stringContaining('Source closure failed') }),
    ]);
    const warnings: { warning?: string; source: string; code?: number }[] = lines
      .filter((line) => !skipLine.safeParse(line).success)
      .map((line) =>
        z.object({ warning: z.string().optional(), source: z.string(), code: z.number().optional() }).parse(line),
      )
      .filter((item) => item.warning !== undefined);
    // Move: #2, #3, #4 and #5 retry once each; own-leaf pass: #4 and #5 retry their view again.
    expect(warnings).toEqual(
      [2, 3, 4, 5, 4, 5].map((n) => ({ warning: expect.any(String), source: `team/project#${n}`, code: 1 })),
    );
    expect(result.stderr).toContain('close failure');
    expect(result.stderr).toContain('view failure');
    expect(result.stderr).toContain('malformed');
    expect(result.stderr).toContain('INVALID');
    expect(JSON.parse(readFileSync(gh.db, 'utf8'))).toEqual([]);
    expect(readState(resolve(f.root, 'issues/open/issue/source')).phase).toBe('merged');
    expect(readFileSync(resolve(f.root, 'issues/log.jsonl'), 'utf8')).toContain('"to":"merged"');
    expect(result.stdout).not.toContain('issue complete');
    expect(existsSync(resolve(f.root, 'issues/closed/issue'))).toBe(false);
  } finally {
    f.clean();
  }
});

test('sourced completion without a recorded worktree closes the source with the leaf slug', async () => {
  const f: Fixture = await fixture();
  try {
    const gh: GhFixture = fakeGh(f);
    leaf(f, 'missing', 'merge', { ...holding(f), sources: ['team/project#1'] });
    writeFileSync(
      gh.db,
      JSON.stringify([
        { stdout: '{"state":"OPEN"}', args: ['issue', 'view', '-R', 'team/project', '1', '--json', 'state'] },
        {
          stdout: '',
          args: ['issue', 'close', '-R', 'team/project', '1', '--comment', 'delivered by missing'],
        },
      ]),
    );
    const result: Result = await cli(f, ['phase', 'missing', 'merged'], f.root, gh.env);
    expect(result.code).toBe(0);
    expect(result.stdout).toContain('issue complete issue');
    expect(JSON.parse(readFileSync(gh.db, 'utf8'))).toEqual([]);
    expect(readState(resolve(f.root, 'issues/closed/issue/missing')).phase).toBe('merged');
  } finally {
    f.clean();
  }
});

test('partial commented close success retries without duplicating a delivered-by comment on a later page', async () => {
  const f: Fixture = await fixture();
  try {
    const gh: GhFixture = fakeGh(f);
    const worktree: string = await sourceWorktree(f, 'partial');
    leaf(f, 'partial', 'merge', { ...holding(f), worktree, sources: ['team/project#1'] });
    const comments: string[] = Array.from({ length: 100 }, (_, i) => `earlier ${i}`);
    writeFileSync(gh.db + '.state', JSON.stringify({ state: 'OPEN', comments, attempts: 0 }));
    writeFileSync(
      gh.db,
      JSON.stringify([
        { stdout: '', stateful: true },
        { stdout: '', stateful: true, code: 1, stderr: 'close failed after comment' },
        { stdout: '', stateful: true },
        { stdout: '', stateful: true },
        { stdout: '', stateful: true },
      ]),
    );
    const result: Result = await cli(f, ['phase', 'partial', 'merged'], f.root, gh.env);
    expect(result.code).toBe(0);
    expect(JSON.parse(readFileSync(gh.db + '.state', 'utf8'))).toEqual({
      state: 'CLOSED',
      comments: [...comments, 'delivered by partial'],
      attempts: 2,
    });
    expect(JSON.parse(result.stderr)).toMatchObject({ warning: expect.any(String), source: 'team/project#1', code: 1 });
    expect(readState(resolve(f.root, 'issues/closed/issue/partial')).phase).toBe('merged');
    expect(JSON.parse(readFileSync(gh.db, 'utf8'))).toEqual([]);
    const calls: string[][] = readFileSync(gh.db + '.calls', 'utf8')
      .trim()
      .split('\n')
      .map((line) => z.object({ args: z.array(z.string()) }).parse(JSON.parse(line)).args);
    expect(calls).toEqual([
      ['issue', 'view', '-R', 'team/project', '1', '--json', 'state'],
      ['issue', 'close', '-R', 'team/project', '1', '--comment', 'delivered by partial'],
      ['issue', 'view', '-R', 'team/project', '1', '--json', 'state'],
      ['api', '--hostname', 'github.com', 'repos/team/project/issues/1/comments?per_page=100', '--paginate', '--slurp'],
      ['issue', 'close', '-R', 'team/project', '1'],
    ]);
  } finally {
    f.clean();
  }
});

test('failed or malformed retry comment listing prevents another close and continues later sources', async () => {
  for (const listing of [
    { stdout: '[[', stderr: 'comment page failed', code: 2 },
    { stdout: '{malformed-json', code: 0 },
    { stdout: '[[{"body":"delivered by other"}],[{"body":42}]]', code: 0 },
  ]) {
    const f: Fixture = await fixture();
    try {
      const gh: GhFixture = fakeGh(f);
      const worktree: string = await sourceWorktree(f, 'listing');
      leaf(f, 'listing', 'merge', { ...holding(f), worktree, sources: ['team/project#1', 'team/project#2'] });
      const args: string[] = [
        'api',
        '--hostname',
        'github.com',
        'repos/team/project/issues/1/comments?per_page=100',
        '--paginate',
        '--slurp',
      ];
      writeFileSync(
        gh.db,
        JSON.stringify([
          { stdout: '{"state":"OPEN"}', args: ['issue', 'view', '-R', 'team/project', '1', '--json', 'state'] },
          {
            stdout: '',
            code: 1,
            args: ['issue', 'close', '-R', 'team/project', '1', '--comment', 'delivered by listing'],
          },
          { stdout: '{"state":"OPEN"}', args: ['issue', 'view', '-R', 'team/project', '1', '--json', 'state'] },
          { ...listing, args },
          { stdout: '{"state":"OPEN"}', args: ['issue', 'view', '-R', 'team/project', '2', '--json', 'state'] },
          { stdout: '', args: ['issue', 'close', '-R', 'team/project', '2', '--comment', 'delivered by listing'] },
          // The move's own-leaf pass (plan D14) retries #1 the same way; #2 is closed by now.
          { stdout: '{"state":"OPEN"}', args: ['issue', 'view', '-R', 'team/project', '1', '--json', 'state'] },
          {
            stdout: '',
            code: 1,
            args: ['issue', 'close', '-R', 'team/project', '1', '--comment', 'delivered by listing'],
          },
          { stdout: '{"state":"OPEN"}', args: ['issue', 'view', '-R', 'team/project', '1', '--json', 'state'] },
          { ...listing, args },
          { stdout: '{"state":"CLOSED"}', args: ['issue', 'view', '-R', 'team/project', '2', '--json', 'state'] },
        ]),
      );
      const result: Result = await cli(f, ['phase', 'listing', 'merged'], f.root, gh.env);
      expect(result.code).not.toBe(0);
      expect(JSON.parse(readFileSync(gh.db, 'utf8'))).toEqual([]);
      const lines: unknown[] = result.stderr
        .split('\n')
        .filter((line) => /^\s*\{.*\}\s*$/.test(line))
        .map((line) => JSON.parse(line));
      // The own-leaf pass reports its failed closure once, as a skip line with no source.
      expect(lines.filter((line) => skipLine.safeParse(line).success)).toEqual([
        expect.objectContaining({ slug: 'listing', error: expect.stringContaining('Source closure failed') }),
      ]);
      const messages: { source: string; warning?: string; error?: string }[] = lines
        .filter((line) => !skipLine.safeParse(line).success)
        .map((line) =>
          z.object({ source: z.string(), warning: z.string().optional(), error: z.string().optional() }).parse(line),
        );
      // One close retry warning and one listing failure for #1 in the move and again in the own-leaf pass.
      expect(messages.filter((item) => item.warning !== undefined)).toHaveLength(2);
      const failures: { source: string; error: string }[] = messages
        .filter((item) => item.error !== undefined)
        .map((item) => z.object({ source: z.string(), error: z.string() }).parse(item));
      expect(failures).toHaveLength(2);
      for (const failure of failures) {
        expect(failure.source).toBe('team/project#1');
        expect(JSON.parse(failure.error)).toMatchObject({
          command: ['gh', ...args],
          cwd: f.root,
          ...(listing.code === 0
            ? { response: listing.stdout }
            : { code: 2, stdout: listing.stdout, stderr: 'comment page failed' }),
        });
      }
      expect(readState(resolve(f.root, 'issues/open/issue/listing')).phase).toBe('merged');
    } finally {
      f.clean();
    }
  }
});

test('each completed issue closes only its all-leaf private sources before the final epic closure', async () => {
  const f: Fixture = await fixture();
  try {
    const gh: GhFixture = fakeGh(f);
    const first: string = await sourceWorktree(f, 'first');
    const last: string = await sourceWorktree(f, 'last');
    let lastHead: string = await command(['git', 'rev-parse', 'HEAD'], last);
    for (const [name, worktree, privateSource] of [
      ['first', first, '2'],
      ['last', last, '3'],
    ]) {
      const sources: string[] = ['team/project#1', `team/project#${privateSource}`];
      leaf(f, `${name}-done`, 'merged', { sources }, `epic/${name}`);
      leaf(f, name, 'merge', { ...holding(f), worktree, sources: [...sources, ...sources] }, `epic/${name}`);
    }
    const firstProbe: NonNullable<GhStep['probe']> = {
      open: resolve(f.root, 'issues/open/epic'),
      closed: resolve(f.root, 'issues/closed/epic'),
      lock: resolve(f.home, '.lock'),
      worktree: first,
    };
    const lastProbe: NonNullable<GhStep['probe']> = {
      ...firstProbe,
      lock: resolve(f.home, '.lock'),
      worktree: last,
    };
    writeFileSync(
      gh.db,
      JSON.stringify([
        {
          stdout: '{"state":"OPEN"}',
          args: ['issue', 'view', '-R', 'team/project', '2', '--json', 'state'],
          probe: firstProbe,
        },
        {
          stdout: '',
          args: ['issue', 'close', '-R', 'team/project', '2', '--comment', 'delivered by first'],
          probe: firstProbe,
        },
      ]),
    );
    const earlier: Result = await cli(f, ['phase', 'first', 'merged'], f.root, gh.env);
    expect(earlier.code).toBe(0);
    expect(earlier.stdout).not.toContain('issue complete');
    expect(earlier.stdout).not.toContain('epic complete');
    expect(JSON.parse(readFileSync(gh.db, 'utf8'))).toEqual([]);
    expect(existsSync(firstProbe.open)).toBe(true);
    expect(existsSync(firstProbe.closed)).toBe(false);
    await command(['git', 'rebase', 'origin/main'], last);
    lastHead = await command(['git', 'rev-parse', 'HEAD'], last);
    writeFileSync(
      gh.db,
      JSON.stringify([
        {
          stdout: '{"state":"OPEN"}',
          args: ['issue', 'view', '-R', 'team/project', '3', '--json', 'state'],
          probe: lastProbe,
        },
        {
          stdout: '',
          args: ['issue', 'close', '-R', 'team/project', '3', '--comment', 'delivered by last'],
          probe: lastProbe,
        },
        {
          stdout: '{"state":"OPEN"}',
          args: ['issue', 'view', '-R', 'team/project', '1', '--json', 'state'],
          probe: lastProbe,
        },
        {
          stdout: '',
          args: ['issue', 'close', '-R', 'team/project', '1', '--comment', 'delivered by last'],
          probe: lastProbe,
        },
        {
          stdout: '{"state":"CLOSED"}',
          args: ['issue', 'view', '-R', 'team/project', '2', '--json', 'state'],
          probe: lastProbe,
        },
      ]),
    );
    greenReceipt(f, lastHead, 'merge');
    const final: Result = await cli(f, ['phase', 'last', 'merged'], f.root, gh.env);
    expect(final.code).toBe(0);
    expect(final.stdout.split('\n').filter((line) => line.includes('complete'))).toEqual(['epic complete epic']);
    expect(JSON.parse(readFileSync(gh.db, 'utf8'))).toEqual([]);
    expect(existsSync(firstProbe.open)).toBe(false);
    expect(existsSync(firstProbe.closed)).toBe(true);
  } finally {
    f.clean();
  }
});

for (const scope of ['standalone', 'epic'] as const) {
  test(`${scope} closure failure retries outstanding sources on next without replaying completion`, async () => {
    const f: Fixture = await fixture();
    try {
      const container: string = scope === 'epic' ? 'epic/final' : 'standalone';
      const owner: string = scope === 'epic' ? 'epic' : 'standalone';
      const worktree: string = await sourceWorktree(f, 'retry');
      const path: string = leaf(
        f,
        'retry',
        'merge',
        { ...holding(f), worktree, sources: ['team/project#2', 'team/project#1'] },
        container,
      );
      if (scope === 'epic') leaf(f, 'earlier', 'merged', { sources: ['team/project#1'] }, 'epic/earlier');
      const chart: string = resolve(f.root, 'issues/chart', owner);
      mkdirSync(chart, { recursive: true });
      writeFileSync(resolve(chart, 'CHART.md'), 'chart');
      const gh: GhFixture = fakeGh(f);
      const probe: NonNullable<GhStep['probe']> = {
        open: resolve(f.root, 'issues/open', owner),
        closed: resolve(f.root, 'issues/closed', owner),
        lock: resolve(f.home, '.lock'),
        worktree,
      };
      writeFileSync(
        gh.db,
        JSON.stringify([
          { stdout: '{"state":"OPEN"}', args: ['issue', 'view', '-R', 'team/project', '2', '--json', 'state'], probe },
          { stdout: '', args: ['issue', 'close', '-R', 'team/project', '2', '--comment', 'delivered by retry'], probe },
          { stdout: '', code: 1, stderr: 'offline', probe },
          { stdout: '', code: 1, stderr: 'offline', probe },
        ]),
      );
      const failed: Result = await cli(f, ['phase', 'retry', 'merged'], f.root, gh.env);
      expect(failed.code).not.toBe(0);
      expect(failed.stdout).not.toContain('issue complete');
      expect(failed.stdout).not.toContain('epic complete');
      expect(failed.stderr).toContain('offline');
      expect(readState(path).phase).toBe('merged');
      expect(existsSync(chart)).toBe(true);
      expect(existsSync(probe.closed)).toBe(false);
      expect(readFileSync(resolve(f.root, 'issues/log.jsonl'), 'utf8')).toContain('"to":"merged"');
      writeFileSync(
        gh.db,
        JSON.stringify([
          {
            stdout: '{"state":"CLOSED"}',
            args: ['issue', 'view', '-R', 'team/project', '2', '--json', 'state'],
            probe,
          },
          { stdout: '{"state":"OPEN"}', args: ['issue', 'view', '-R', 'team/project', '1', '--json', 'state'], probe },
          { stdout: '', args: ['issue', 'close', '-R', 'team/project', '1', '--comment', 'delivered by retry'], probe },
        ]),
      );
      const retried: Result = await cli(f, ['next', 'retry'], f.root, gh.env);
      expect(retried.code).toBe(0);
      expect(retried.stdout).not.toContain('issue complete');
      expect(retried.stdout).not.toContain('epic complete');
      expect(JSON.parse(readFileSync(gh.db, 'utf8'))).toEqual([]);
      expect(existsSync(probe.open)).toBe(false);
      expect(existsSync(resolve(chart, 'CHART.md'))).toBe(true);
      expect(existsSync(resolve(probe.closed, 'chart'))).toBe(false);
      expect((await cli(f, ['phase', 'retry', 'merged'], f.root, gh.env)).code).not.toBe(0);
      expect(JSON.parse(readFileSync(gh.db, 'utf8'))).toEqual([]);
    } finally {
      f.clean();
    }
  });
}

test('standalone completion closes the union of asymmetric leaf sources', async () => {
  const f: Fixture = await fixture();
  try {
    const gh: GhFixture = fakeGh(f);
    const worktree: string = await sourceWorktree(f, 'union');
    leaf(f, 'earlier', 'merged', { sources: ['team/project#1'] });
    leaf(f, 'union', 'merge', { ...holding(f), worktree, sources: ['team/project#2'] });
    writeFileSync(
      gh.db,
      JSON.stringify([{ stdout: '{"state":"OPEN"}' }, { stdout: '' }, { stdout: '{"state":"OPEN"}' }, { stdout: '' }]),
    );
    expect((await cli(f, ['phase', 'union', 'merged'], f.root, gh.env)).code).toBe(0);
    const calls: string[][] = readFileSync(gh.db + '.calls', 'utf8')
      .trim()
      .split('\n')
      .map((line) => z.object({ args: z.array(z.string()) }).parse(JSON.parse(line)).args);
    expect(
      calls
        .filter((args) => args[1] === 'close')
        .map((args) => args[4])
        .sort(),
    ).toEqual(['1', '2']);
    expect(JSON.parse(readFileSync(gh.db, 'utf8'))).toEqual([]);
    expect(existsSync(resolve(f.root, 'issues/closed/issue/union'))).toBe(true);
  } finally {
    f.clean();
  }
});

test('invalid sources and empty worktree fail at load without state, log or gh changes', async () => {
  const cases: { slug: string; extra: object; field: string }[] = [
    { slug: 'bad-source', extra: { sources: ['malformed'] }, field: 'sources' },
    { slug: 'empty-worktree', extra: { worktree: '' }, field: 'worktree' },
  ];
  for (const item of cases) {
    const f: Fixture = await fixture();
    try {
      const gh: GhFixture = fakeGh(f);
      const path: string = leaf(f, item.slug, 'plan.synthesis', item.extra);
      const before: string = bytes(path);
      const result: Result = await cli(f, ['phase', item.slug, 'implement'], f.root, gh.env);
      expect(result.code).not.toBe(0);
      expect(result.stderr).toContain(item.field);
      expect(bytes(path)).toBe(before);
      expect(existsSync(resolve(f.root, 'issues/log.jsonl'))).toBe(false);
      expect(existsSync(gh.db + '.calls')).toBe(false);
    } finally {
      f.clean();
    }
  }
});

test('phase implement fails with Missing worktree when the recorded folder is gone', async () => {
  const f: Fixture = await fixture();
  try {
    const worktree: string = resolve(f.home, 'gone');
    mkdirSync(worktree);
    rmSync(worktree, { recursive: true });
    const path: string = leaf(f, 'gone', 'plan.synthesis', { worktree });
    const before: string = bytes(path);
    const result: Result = await cli(f, ['phase', 'gone', 'implement']);
    expect(result.code).not.toBe(0);
    expect(result.stderr).toContain('Missing worktree:');
    expect(result.stderr).toContain(worktree);
    expect(bytes(path)).toBe(before);
    expect(existsSync(resolve(f.root, 'issues/log.jsonl'))).toBe(false);
  } finally {
    f.clean();
  }
});

test('check.repair hands B to merge uncounted and failed recovers to check.repair', async () => {
  const f: Fixture = await fixture();
  try {
    const path: string = leaf(f, 'handoff', 'check.repair', { fix_rounds: 1 });
    expect((await cli(f, ['phase', 'handoff', 'merge', '--slot', 'B', '--pairs', '0'])).stdout).toBe('moved merge');
    expect(readState(path)).toMatchObject({ phase: 'merge', fix_rounds: 1 });
    const stuck: string = leaf(f, 'stuck-repair', 'failed', { fix_rounds: 1 });
    expect((await cli(f, ['phase', 'stuck-repair', 'check.repair'])).stdout).toBe('moved check.repair');
    expect(readState(stuck)).toMatchObject({ phase: 'check.repair', fix_rounds: 1 });
  } finally {
    f.clean();
  }
});

function lastLogRow(f: Fixture): Record<string, unknown> {
  const rows: string[] = readFileSync(resolve(f.root, 'issues/log.jsonl'), 'utf8')
    .trim()
    .split('\n')
    .filter((line) => line !== '');
  return JSON.parse(rows[rows.length - 1]);
}

test('B repair moves to merge and check.fix are refused without --pairs, including --check and the unedited red return', async () => {
  const f: Fixture = await fixture();
  try {
    for (const target of ['merge', 'check.fix']) {
      const path: string = leaf(f, `nopairs-${target === 'merge' ? 'mg' : 'fx'}`, 'check.repair');
      const before: string = bytes(path);
      const result: Result = await cli(f, [
        'phase',
        `nopairs-${target === 'merge' ? 'mg' : 'fx'}`,
        target,
        '--slot',
        'B',
      ]);
      expect(result.code, target).not.toBe(0);
      expect(result.stderr, target).toContain('--pairs');
      expect(bytes(path), target).toBe(before);
    }
    const preflight: string = leaf(f, 'nopairs-check', 'check.repair');
    const checkBefore: string = bytes(preflight);
    const checked: Result = await cli(f, ['phase', 'nopairs-check', 'merge', '--slot', 'B', '--check']);
    expect(checked.code).not.toBe(0);
    expect(checked.stderr).toContain('--pairs');
    expect(checked.stdout).not.toBe('ok');
    expect(bytes(preflight)).toBe(checkBefore);
    const returned: string = leaf(f, 'nopairs-red', 'check.repair', {
      merge_exit: { reason: 'red', top: 'deadbeef' },
    });
    const redBefore: string = bytes(returned);
    const unedited: Result = await cli(f, ['phase', 'nopairs-red', 'merge', '--slot', 'B']);
    expect(unedited.code).not.toBe(0);
    expect(unedited.stderr).toContain('--pairs');
    expect(bytes(returned)).toBe(redBefore);
  } finally {
    f.clean();
  }
});

test('B repair moves accepted with --pairs write the pairs count into the log row', async () => {
  const f: Fixture = await fixture();
  try {
    const zero: string = leaf(f, 'pairs-zero', 'check.repair');
    expect((await cli(f, ['phase', 'pairs-zero', 'merge', '--slot', 'B', '--pairs', '0'])).stdout).toBe('moved merge');
    expect(lastLogRow(f)).toMatchObject({ slug: 'pairs-zero', from: 'check.repair', to: 'merge', slot: 'B', pairs: 0 });
    const two: string = leaf(f, 'pairs-two', 'check.repair');
    expect((await cli(f, ['phase', 'pairs-two', 'check.fix', '--slot', 'B', '--pairs', '2'])).stdout).toBe(
      'moved check.fix',
    );
    expect(readState(two)).toMatchObject({ phase: 'check.fix', fix_rounds: 1 });
    expect(lastLogRow(f)).toMatchObject({
      slug: 'pairs-two',
      from: 'check.repair',
      to: 'check.fix',
      slot: 'B',
      pairs: 2,
    });
    const mergeTwo: string = leaf(f, 'pairs-two-merge', 'check.repair');
    expect((await cli(f, ['phase', 'pairs-two-merge', 'merge', '--slot', 'B', '--pairs', '2'])).stdout).toBe(
      'moved merge',
    );
    expect(lastLogRow(f)).toMatchObject({ slug: 'pairs-two-merge', pairs: 2 });
    const zeroFix: string = leaf(f, 'pairs-zero-fix', 'check.repair');
    expect((await cli(f, ['phase', 'pairs-zero-fix', 'check.fix', '--slot', 'B', '--pairs', '0'])).stdout).toBe(
      'moved check.fix',
    );
    expect(lastLogRow(f)).toMatchObject({ slug: 'pairs-zero-fix', pairs: 0 });
  } finally {
    f.clean();
  }
});

test('--pairs is refused with its reason on other moves, without --slot B, on a direct leaf and on a bad value', async () => {
  const f: Fixture = await fixture();
  try {
    yaml(resolve(f.root, 'issues/config.yaml'), { implement: 'inline', grounding: 'none' });
    const reviewPath: string = leaf(f, 'pr-review', 'check.review');
    const reviewBefore: string = bytes(reviewPath);
    const reviewMove: Result = await cli(f, [
      'phase',
      'pr-review',
      'check.fix',
      '--slot',
      'B',
      '--verdict',
      'fix',
      '--pairs',
      '1',
    ]);
    expect(reviewMove.code).not.toBe(0);
    expect(reviewMove.stderr).toContain('--pairs');
    expect(bytes(reviewPath)).toBe(reviewBefore);
    const failedPath: string = leaf(f, 'pr-failed', 'check.repair');
    const failedBefore: string = bytes(failedPath);
    const failedMove: Result = await cli(f, [
      'phase',
      'pr-failed',
      'failed',
      '--slot',
      'B',
      '--reason',
      'stop',
      '--pairs',
      '1',
    ]);
    expect(failedMove.code).not.toBe(0);
    expect(failedMove.stderr).toContain('--pairs');
    expect(bytes(failedPath)).toBe(failedBefore);
    expect((await cli(f, ['phase', 'pr-failed', 'failed', '--slot', 'B', '--reason', 'stop'])).stdout).toBe(
      'moved failed',
    );
    for (const [slug, extra] of [
      ['pr-slota', ['--slot', 'A']],
      ['pr-slotless', []],
    ] as [string, string[]][]) {
      const path: string = leaf(f, slug, 'check.repair');
      const before: string = bytes(path);
      for (const target of ['merge', 'check.fix']) {
        const result: Result = await cli(f, ['phase', slug, target, ...extra, '--pairs', '1']);
        expect(result.code, `${slug} ${target}`).not.toBe(0);
        expect(result.stderr, `${slug} ${target}`).toContain('--pairs');
        expect(bytes(path), `${slug} ${target}`).toBe(before);
      }
    }
    const directPath: string = leaf(f, 'pr-direct', 'check.repair', { direct: true });
    const directBefore: string = bytes(directPath);
    for (const target of ['merge', 'check.fix']) {
      const directMove: Result = await cli(f, ['phase', 'pr-direct', target, '--slot', 'A', '--pairs', '1']);
      expect(directMove.code, target).not.toBe(0);
      expect(directMove.stderr, target).toContain('--pairs');
      expect(bytes(directPath), target).toBe(directBefore);
    }
    for (const bad of ['1.5', '-1', 'abc']) {
      const path: string = leaf(f, `pr-bad-${bad.replaceAll(/[^a-z0-9]/g, '')}`, 'check.repair');
      const before: string = bytes(path);
      const result: Result = await cli(f, [
        'phase',
        `pr-bad-${bad.replaceAll(/[^a-z0-9]/g, '')}`,
        'merge',
        '--slot',
        'B',
        '--pairs',
        bad,
      ]);
      expect(result.code, bad).not.toBe(0);
      expect(result.stderr, bad).toContain('--pairs');
      expect(bytes(path), bad).toBe(before);
    }
  } finally {
    f.clean();
  }
});

test('a direct leaf merges from check.repair without --pairs and slotless recovery moves keep working unchanged', async () => {
  const f: Fixture = await fixture();
  try {
    const directPath: string = leaf(f, 'dx-plain', 'check.repair', { direct: true });
    expect((await cli(f, ['phase', 'dx-plain', 'check.fix', '--slot', 'A'])).stdout).toBe('moved check.fix');
    expect(lastLogRow(f)).toMatchObject({ slug: 'dx-plain', slot: 'A' });
    expect(lastLogRow(f)).not.toHaveProperty('pairs');
    expect(readState(directPath).phase).toBe('check.fix');
    const stuckRepair: string = leaf(f, 'rec-repair', 'failed', {
      failure: { cause: 'blocked', phase: 'check.repair', slot: 'B', reason: 'paused work' },
    });
    expect((await cli(f, ['phase', 'rec-repair', 'check.repair'])).stdout).toBe('moved check.repair');
    expect(lastLogRow(f)).not.toHaveProperty('pairs');
    expect(readState(stuckRepair).phase).toBe('check.repair');
    const stuckFix: string = leaf(f, 'rec-fix', 'failed', {
      failure: { cause: 'blocked', phase: 'check.fix', slot: 'A', reason: 'paused work' },
    });
    expect((await cli(f, ['phase', 'rec-fix', 'check.fix'])).stdout).toBe('moved check.fix');
    expect(lastLogRow(f)).not.toHaveProperty('pairs');
    expect(readState(stuckFix).phase).toBe('check.fix');
  } finally {
    f.clean();
  }
});

test('log rows written without pairs still parse in the move path and fix_rounds increments unchanged', async () => {
  const f: Fixture = await fixture();
  try {
    writeFileSync(
      resolve(f.root, 'issues/log.jsonl'),
      [
        JSON.stringify({
          ts: '2026-11-20T10:00:00.000Z',
          repo: f.repo,
          slug: 'legacy',
          from: 'check.review',
          to: 'check.repair',
          slot: 'B',
          attempts: { A: 0, B: 0 },
          fix_rounds: 0,
          verdict: {},
          head: 'h1',
          diff: '',
          session: null,
        }),
        JSON.stringify({
          ts: '2026-11-21T10:00:00.000Z',
          repo: f.repo,
          slug: 'legacy',
          from: 'check.repair',
          to: 'merge',
          slot: 'B',
          attempts: { A: 0, B: 0 },
          fix_rounds: 0,
          verdict: {},
          head: 'h2',
          diff: '',
          session: null,
        }),
      ].join('\n') + '\n',
    );
    const path: string = leaf(f, 'legacy-count', 'check.repair', { fix_rounds: 2 });
    expect((await cli(f, ['phase', 'legacy-count', 'check.fix', '--slot', 'B', '--pairs', '2'])).stdout).toBe(
      'moved check.fix',
    );
    expect(readState(path)).toMatchObject({ phase: 'check.fix', fix_rounds: 3 });
    const row: Record<string, unknown> = lastLogRow(f);
    expect(row).toMatchObject({ from: 'check.repair', to: 'check.fix', fix_rounds: 3, pairs: 2 });
    expect((await cli(f, ['status', 'legacy-count'], f.root)).code).toBe(0);
  } finally {
    f.clean();
  }
});

test('failed exits by command reset attempts and keep fix_rounds', async () => {
  const f: Fixture = await fixture();
  try {
    const path: string = leaf(f, 'stuck', 'failed', {
      fix_rounds: 3,
      attempts: { A: 1, B: 2 },
      lost: { A: 2, B: 1 },
      done: ['A'],
    });
    expect((await cli(f, ['phase', 'stuck', 'plan.synthesis'])).code).toBe(0);
    expect(readState(path)).toMatchObject({
      attempts: { A: 0, B: 0 },
      lost: { A: 0, B: 0 },
      done: [],
      fix_rounds: 3,
    });
    const second: string = leaf(f, 'still-stuck', 'failed', { fix_rounds: 2 });
    const result: Result = await cli(f, ['phase', 'still-stuck', 'check.fix']);
    expect(result.stdout).toBe('moved check.fix');
    expect(readState(second)).toMatchObject({ phase: 'check.fix', fix_rounds: 2 });
  } finally {
    f.clean();
  }
});

test('empty branch refuses review naming target', async () => {
  const f: Fixture = await fixture();
  try {
    const worktree: string = resolve(f.home, 'wt');
    await command(['git', 'worktree', 'add', '-b', 'empty', worktree], f.root);
    const path: string = leaf(f, 'empty', 'implement', { worktree });
    const before: string = bytes(path);
    const logPath: string = resolve(f.root, 'issues/log.jsonl');
    const result: Result = await cli(f, ['phase', 'empty', 'check.review', '--slot', 'A']);
    expect(result.code).not.toBe(0);
    expect(result.stderr).toContain('origin/main');
    expect(bytes(path)).toBe(before);
    expect(existsSync(logPath)).toBe(false);
  } finally {
    f.clean();
  }
});

test('planning move refuses issue files on branch naming leaf path, then records when clean', async () => {
  const f: Fixture = await fixture();
  try {
    const worktree: string = resolve(f.home, 'wt-stray');
    await command(['git', 'worktree', 'add', '-b', 'stray', worktree], f.root);
    const path: string = leaf(f, 'stray', 'plan.synthesis', { worktree });
    mkdirSync(resolve(worktree, 'issues/open/issue/stray'), { recursive: true });
    writeFileSync(resolve(worktree, 'issues/open/issue/stray/notes.md'), 'stray artifact\n');
    await command(['git', 'add', 'issues'], worktree);
    await command(['git', 'commit', '-m', 'artifact on branch'], worktree);
    const refused: Result = await cli(f, ['phase', 'stray', 'implement', '--slot', 'A']);
    expect(refused.code).not.toBe(0);
    expect(refused.stderr).toContain(resolve(f.root, 'issues/open/issue/stray'));
    expect(refused.stderr).toContain('notes.md');
    expect(readState(path)).toMatchObject({ phase: 'plan.synthesis', done: [] });
    await command(['git', 'reset', '--hard', 'HEAD~1'], worktree);
    const recorded: Result = await cli(f, ['phase', 'stray', 'implement', '--slot', 'A']);
    expect(recorded.stdout).toBe('moved implement');
    expect(readState(path).phase).toBe('implement');
  } finally {
    f.clean();
  }
});

test('planning synthesis with empty branch moves to implement', async () => {
  const f: Fixture = await fixture();
  try {
    const worktree: string = resolve(f.home, 'wt-empty-plan');
    await command(['git', 'worktree', 'add', '-b', 'empty-plan', worktree], f.root);
    leaf(f, 'empty-plan', 'plan.synthesis', { worktree });
    const result: Result = await cli(f, ['phase', 'empty-plan', 'implement']);
    expect(result.code).toBe(0);
    expect(result.stdout).toBe('moved implement');
  } finally {
    f.clean();
  }
});

test('stop from implement on dirty worktree records blocked failure and clears busy fields', async () => {
  const f: HcFixture = await hcFixture({ window: 'open' });
  try {
    const worktree: string = resolve(f.home, 'wt-stop');
    await command(['git', 'worktree', 'add', '-b', 'stop', worktree], f.root);
    const stamp: string = '2026-09-11T12:00:00.000Z';
    const seat = { session: f.core.session, address: 't99' };
    // B's busy notice is still waiting for the window: the move to failed clears it before it shows.
    const busy: string = resolve(noticeFolder(f.core), `${noticeId(f.repo, 'busy', 'stop', 'B')}.json`);
    mkdirSync(noticeFolder(f.core), { recursive: true });
    writeFileSync(
      busy,
      JSON.stringify({ title: `Busy leaf: ${f.repo}/stop seat B 1h01m`, body: '', attention: false }),
    );
    const path: string = leaf(f, 'stop', 'implement', {
      worktree,
      tab: 'aktab1',
      seat: { B: seat },
      busy_since: { B: stamp },
      busy_notified: { B: 'pending' },
      prompted: { B: { turn: 1, address: 't99' } },
      prompted_at: { B: stamp },
    });
    writeFileSync(resolve(worktree, 'dirty'), 'x\n');
    const result: Result = await cli(f, ['phase', 'stop', 'failed', '--reason', 'x'], f.root, f.env);
    expect(result.code).toBe(0);
    expect(result.stdout).toBe('moved failed');
    expect(readState(path)).toMatchObject({
      phase: 'failed',
      failure: { cause: 'blocked', phase: 'implement', slot: 'A', reason: 'x', delivery: 'pending' },
      busy_since: {},
      busy_notified: {},
      prompted: {},
      prompted_at: {},
      tab: 'aktab1',
      worktree,
      seat: { B: seat },
    });
    expect(existsSync(busy)).toBe(false);
    expect(noticeFiles(f.core).map(({ title, body, attention }) => ({ title, body, attention }))).toEqual([
      { title: `${f.repo}/stop failed`, body: 'blocked: x', attention: true },
    ]);
    expect(renames(f)).toEqual([['aktab1', 'stop failed']]);
    expect(existsSync(resolve(worktree, 'dirty'))).toBe(true);
  } finally {
    await f.clean();
  }
});

test('stops land in failed immediately without phase advance and validate slots', async () => {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  try {
    const planPath: string = leaf(f, 'stop-plan', 'plan.synthesis');
    expect(
      (await cli(f, ['phase', 'stop-plan', 'failed', '--slot', 'A', '--reason', 'x'], f.root, core.env)).stdout,
    ).toBe('moved failed');
    expect(readState(planPath).failure).toEqual({
      cause: 'blocked',
      phase: 'plan.synthesis',
      slot: 'A',
      reason: 'x',
      delivery: 'pending',
    });
    const reviewPath: string = leaf(f, 'stop-review', 'check.review');
    const review: Result = await cli(
      f,
      ['phase', 'stop-review', 'failed', '--slot', 'A', '--reason', 'x'],
      f.root,
      core.env,
    );
    expect(review.stdout).toBe('moved failed');
    expect(readState(reviewPath).failure).toEqual({
      cause: 'blocked',
      phase: 'check.review',
      slot: 'A',
      reason: 'x',
      delivery: 'pending',
    });
    const mergePath: string = leaf(f, 'stop-merge', 'merge');
    const merge: Result = await cli(f, ['phase', 'stop-merge', 'failed', '--reason', 'x'], f.root, core.env);
    expect(merge.stdout).toBe('moved failed');
    expect(readState(mergePath).failure).toEqual({
      cause: 'blocked',
      phase: 'merge',
      reason: 'x',
      delivery: 'pending',
    });
    leaf(f, 'bad-slot', 'implement');
    const bad: Result = await cli(f, ['phase', 'bad-slot', 'failed', '--slot', 'B', '--reason', 'x']);
    expect(bad.code).not.toBe(0);
    expect(bad.stderr).toContain('required --slot');
    const donePath: string = leaf(f, 'done-slot', 'check.review', { done: ['A'] });
    const doneBefore: string = bytes(donePath);
    const done: Result = await cli(f, ['phase', 'done-slot', 'failed', '--slot', 'A', '--reason', 'x']);
    expect(done.code).not.toBe(0);
    expect(done.stderr).toContain('Slot already recorded');
    expect(bytes(donePath)).toBe(doneBefore);
  } finally {
    await core.stop();
    f.clean();
  }
});

test('blocked restart skips clean check and removes failure while attempts restart refuses dirty', async () => {
  const f: Fixture = await fixture();
  try {
    const blockedWt: string = resolve(f.home, 'wt-blocked');
    await command(['git', 'worktree', 'add', '-b', 'blocked', blockedWt], f.root);
    const blockedPath: string = leaf(f, 'blocked-restart', 'failed', {
      worktree: blockedWt,
      failure: { cause: 'blocked', phase: 'implement', slot: 'B', reason: 'x' },
    });
    writeFileSync(resolve(blockedWt, 'dirty'), 'x\n');
    const moved: Result = await cli(f, ['phase', 'blocked-restart', 'implement']);
    expect(moved.code).toBe(0);
    expect(moved.stdout).toBe('moved implement');
    expect(existsSync(resolve(blockedWt, 'dirty'))).toBe(true);
    expect(readState(blockedPath).failure).toBeUndefined();
    expect(readFileSync(resolve(blockedPath, 'state.yaml'), 'utf8')).not.toMatch(/^failure:/m);
    const attemptsWt: string = resolve(f.home, 'wt-attempts');
    await command(['git', 'worktree', 'add', '-b', 'attempts', attemptsWt], f.root);
    const attemptsPath: string = leaf(f, 'attempts-restart', 'failed', {
      worktree: attemptsWt,
      failure: { cause: 'attempts', phase: 'check.review', slot: 'A', reason: 'fix rounds exhausted' },
    });
    writeFileSync(resolve(attemptsWt, 'dirty'), 'x\n');
    const refused: Result = await cli(f, ['phase', 'attempts-restart', 'implement']);
    expect(refused.code).not.toBe(0);
    expect(refused.stderr).toContain('Uncommitted work');
    expect(readState(attemptsPath).phase).toBe('failed');
  } finally {
    f.clean();
  }
});

test('failed routing and reason misuse are guarded', async () => {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  try {
    const fixPath: string = leaf(f, 'to-fix', 'failed');
    expect((await cli(f, ['phase', 'to-fix', 'check.fix'])).stdout).toBe('moved check.fix');
    expect(readState(fixPath).phase).toBe('check.fix');
    leaf(f, 'to-merged', 'failed');
    const merged: Result = await cli(f, ['phase', 'to-merged', 'merged']);
    expect(merged.code).not.toBe(0);
    expect(merged.stderr).toContain('Illegal move');
    leaf(f, 'no-reason', 'implement');
    const missing: Result = await cli(f, ['phase', 'no-reason', 'failed', '--slot', 'B']);
    expect(missing.code).not.toBe(0);
    expect(missing.stderr).toContain('Failed requires --reason');
    leaf(f, 'bad-reason', 'implement');
    const misuse: Result = await cli(f, ['phase', 'bad-reason', 'check.review', '--slot', 'B', '--reason', 'x']);
    expect(misuse.code).not.toBe(0);
    expect(misuse.stderr).toContain('--reason is only valid for failed');
    const blankPath: string = leaf(f, 'blank-reason', 'implement');
    const blankBefore: string = bytes(blankPath);
    const blank: Result = await cli(f, ['phase', 'blank-reason', 'failed', '--reason', ' ']);
    expect(blank.code).not.toBe(0);
    expect(bytes(blankPath)).toBe(blankBefore);
    const emptyPath: string = leaf(f, 'empty-reason', 'implement');
    const emptyBefore: string = bytes(emptyPath);
    const empty: Result = await cli(f, ['phase', 'empty-reason', 'failed', '--reason', '']);
    expect(empty.code).not.toBe(0);
    expect(bytes(emptyPath)).toBe(emptyBefore);
    const paddedPath: string = leaf(f, 'padded-reason', 'implement');
    const padded: Result = await cli(
      f,
      ['phase', 'padded-reason', 'failed', '--reason', '  real reason  '],
      f.root,
      core.env,
    );
    expect(padded.code).toBe(0);
    expect(readState(paddedPath).failure).toMatchObject({ reason: 'real reason' });
  } finally {
    await core.stop();
    f.clean();
  }
});

test('merge to merged clears busy fields', async () => {
  const f: Fixture = await fixture();
  try {
    const stamp: string = '2026-09-11T12:00:00.000Z';
    leaf(
      f,
      'busy-merged',
      'merge',
      { ...holding(f), busy_since: { A: stamp }, busy_notified: { A: stamp } },
      'standalone',
    );
    const result: Result = await cli(f, ['phase', 'busy-merged', 'merged']);
    expect(result.code).toBe(0);
    expect(result.stdout).toContain('moved merged');
    const closed: string = resolve(f.root, 'issues/closed/standalone/busy-merged');
    expect(readState(closed)).toMatchObject({ busy_since: {}, busy_notified: {} });
  } finally {
    f.clean();
  }
});

// Every phase move clears `blocked_notified` and removes a pending blocked notice, including moves
// whose busy clearing would not run (busy clears only on merged, failed and leaving failed).
test('a phase move clears the blocked notice field and removes its pending file', async () => {
  const f: HcFixture = await hcFixture();
  try {
    const blocked: string = resolve(noticeFolder(f.core), `${noticeId(f.repo, 'blocked', 'move', 'A')}.json`);
    mkdirSync(noticeFolder(f.core), { recursive: true });
    writeFileSync(
      blocked,
      JSON.stringify({ title: `Blocked leaf: ${f.repo}/move seat A (permission)`, body: 'tail', attention: true }),
    );
    const path: string = leaf(f, 'move', 'plan.synthesis', { blocked_notified: { A: 'pending' } });
    const result: Result = await cli(f, ['phase', 'move', 'implement', '--slot', 'A'], f.root, f.env);
    expect(result.code).toBe(0);
    // phaseWake dispatches the new phase's seat, printing its address after the move line.
    expect(result.stdout).toContain('moved implement');
    expect(readState(path).phase).toBe('implement');
    expect(readState(path).blocked_notified).toEqual({});
    expect(existsSync(blocked)).toBe(false);
    expect(noticeFiles(f.core)).toEqual([]);
  } finally {
    await f.clean();
  }
});

test('check.fix request at the configured round count moves and increments', async () => {
  const f: Fixture = await fixture();
  try {
    yaml(resolve(f.root, 'issues/config.yaml'), { fix_rounds: 1, grounding: 'none' });
    const path: string = leaf(f, 'cap', 'check.repair', { fix_rounds: 1 });
    const proc = procFixture(f);
    const result: Result = await cli(f, ['phase', 'cap', 'check.fix', '--slot', 'B', '--pairs', '0'], f.root, proc.env);
    expect(result.stdout).toBe('moved check.fix');
    expect(readState(path)).toMatchObject({ phase: 'check.fix', fix_rounds: 2 });
    expect(readState(path).failure).toBeUndefined();
  } finally {
    f.clean();
  }
});

test('failed restart refuses issue files on branch but allows move without worktree', async () => {
  const f: Fixture = await fixture();
  try {
    const worktree: string = resolve(f.home, 'wt-recover');
    await command(['git', 'worktree', 'add', '-b', 'recover', worktree], f.root);
    const recoverPath: string = leaf(f, 'recover', 'failed', { worktree });
    mkdirSync(resolve(worktree, 'issues/open/issue/recover'), { recursive: true });
    writeFileSync(resolve(worktree, 'issues/open/issue/recover/artifact.md'), 'stray\n');
    await command(['git', 'add', 'issues'], worktree);
    await command(['git', 'commit', '-m', 'artifact on branch'], worktree);
    const refused: Result = await cli(f, ['phase', 'recover', 'implement']);
    expect(refused.code).not.toBe(0);
    expect(refused.stderr).toContain(recoverPath);
    expect(readState(recoverPath).phase).toBe('failed');
    leaf(f, 'no-wt', 'failed');
    const moved: Result = await cli(f, ['phase', 'no-wt', 'implement']);
    expect(moved.code).toBe(0);
    expect(moved.stdout).toBe('moved implement');
  } finally {
    f.clean();
  }
});

// A failed notice write fails the move's follow-up work; the log still records the persisted delivery.
test('failed move logs persisted delivery after a failed notice write', async () => {
  const f: HcFixture = await hcFixture();
  try {
    blockNotices(f.core);
    const path: string = leaf(f, 'oops', 'implement', { tab: 'tab-1' });
    const result: Result = await cli(
      f,
      ['phase', 'oops', 'failed', '--slot', 'A', '--reason', 'Required permission is missing'],
      f.root,
      f.env,
    );
    expect(result.code).not.toBe(0);
    expect(readState(path).failure?.delivery).toBe('error');
    const record: { failure?: Failure } = JSON.parse(readFileSync(resolve(f.root, 'issues/log.jsonl'), 'utf8').trim());
    expect(record.failure).toEqual(readState(path).failure);
  } finally {
    await f.clean();
  }
});

test('stopped-core moves retain pending notice cleanup until a later pass can remove the files', async () => {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  try {
    const recovering: string = leaf(f, 'recovering', 'implement');
    const failed: Result = await cli(
      f,
      ['phase', 'recovering', 'failed', '--slot', 'A', '--reason', 'dependency unavailable'],
      f.root,
      core.env,
    );
    expect(failed.code, failed.stderr).toBe(0);
    const waiting: string = noticeFiles(core)[0].path;
    const merged: string = resolve(noticeFolder(core), `${noticeId(f.repo, 'merged', 'recovering')}.json`);
    writeFileSync(
      merged,
      JSON.stringify({ title: `${f.repo}/recovering merged, move it back`, body: '', attention: true }),
    );
    const batch: Batch = holding(f).batch;
    saveState(recovering, {
      ...readState(recovering),
      batch: { ...batch, candidate: batch.top, notified: 'pending' },
    });
    const busy: string = resolve(noticeFolder(core), `${noticeId(f.repo, 'busy', 'busy-stop', 'B')}.json`);
    writeFileSync(
      busy,
      JSON.stringify({ title: `Busy leaf: ${f.repo}/busy-stop seat B 1h01m`, body: '', attention: false }),
    );
    const stopping: string = leaf(f, 'busy-stop', 'implement', { busy_notified: { B: 'pending' } });
    expect((await core.hc(['server', 'stop'])).code).toBe(0);

    const refused: Result = await cli(f, ['phase', 'recovering', 'implement'], f.root, core.env);
    expect(refused.code).not.toBe(0);
    expect(readState(recovering)).toMatchObject({
      phase: 'failed',
      failure: { delivery: 'pending' },
      batch: { notified: 'pending' },
    });
    expect(existsSync(waiting)).toBe(true);
    expect(existsSync(merged)).toBe(true);
    const stopped: Result = await cli(
      f,
      ['phase', 'busy-stop', 'failed', '--slot', 'A', '--reason', 'dependency unavailable'],
      f.root,
      core.env,
    );
    expect(stopped.code).not.toBe(0);
    expect(readState(stopping)).toMatchObject({
      phase: 'failed',
      failure: { delivery: 'error' },
      busy_notified: { B: 'pending' },
    });
    expect(existsSync(busy)).toBe(true);

    expect((await core.hc(['server', 'start'])).code).toBe(0);
    expect((await cli(f, ['next', 'busy-stop'], f.root, core.env)).code).toBe(1);
    expect(readState(stopping).busy_notified).toEqual({});
    expect(existsSync(busy)).toBe(false);
    const recovered: Result = await cli(f, ['phase', 'recovering', 'implement'], f.root, core.env);
    expect(recovered.code, recovered.stderr).toBe(0);
    expect(readState(recovering).phase).toBe('implement');
    expect(readState(recovering).failure).toBeUndefined();
    expect(readState(recovering).batch?.notified).toBeUndefined();
    expect(noticeFiles(core)).toEqual([]);
  } finally {
    await core.stop();
    f.clean();
  }
});

test('failed announce writes the failed notice, renames tabs and tolerates missing tabs', async () => {
  const failedNotice = (f: HcFixture, slug: string) => ({
    title: `${f.repo}/${slug} failed`,
    body: 'blocked: x',
    attention: true,
  });
  const notices = (f: HcFixture) =>
    noticeFiles(f.core).map(({ title, body, attention }) => ({ title, body, attention }));
  {
    // Recovery clears a failed notice still waiting for the window.
    const f: HcFixture = await hcFixture({ window: 'open' });
    try {
      const waiting: string = resolve(noticeFolder(f.core), `${noticeId(f.repo, 'failed', 'back')}.json`);
      mkdirSync(noticeFolder(f.core), { recursive: true });
      writeFileSync(waiting, JSON.stringify(failedNotice(f, 'back')));
      const path: string = parked(f, 'back', 'failed', {
        tab: 'aktab1',
        failure: { cause: 'blocked', phase: 'implement', slot: 'A', reason: 'x', delivery: 'pending' },
      });
      const result: Result = await cli(f, ['phase', 'back', 'implement'], f.root, f.env);
      expect(result.code).toBe(0);
      expect(renames(f)).toEqual([['aktab1', 'back']]);
      expect(readState(path).phase).toBe('implement');
      expect(existsSync(waiting)).toBe(false);
    } finally {
      await f.clean();
    }
  }
  {
    // A failed herdr-app rename is not retried: it warns, and the move completes (plan D11).
    const f: HcFixture = await hcFixture({ window: 'open' });
    try {
      f.core.setWindow('open', 'fail');
      const path: string = parked(f, 'back', 'failed', { tab: 'aktab1' });
      const result: Result = await cli(f, ['phase', 'back', 'implement'], f.root, f.env);
      expect(result.code).toBe(0);
      expect(renameWarnings(result)).toHaveLength(1);
      expect(readState(path).phase).toBe('implement');
      expect(renames(f)).toEqual([['aktab1', 'back']]);
    } finally {
      await f.clean();
    }
  }
  {
    // Pending while the file waits; the pass after the handler deleted it records shown, writing no other.
    const f: HcFixture = await hcFixture({ window: 'open' });
    try {
      const path: string = leaf(f, 'notab', 'implement');
      const result: Result = await cli(f, ['phase', 'notab', 'failed', '--reason', 'x'], f.root, f.env);
      expect(result.code).toBe(0);
      expect(notices(f)).toEqual([failedNotice(f, 'notab')]);
      expect(renames(f)).toEqual([]);
      expect(readState(path).failure?.delivery).toBe('pending');
      expect((await cli(f, ['next', '--all'], f.root, f.env)).code).toBe(1);
      expect(readState(path).failure?.delivery).toBe('pending');
      rmSync(noticeFiles(f.core)[0].path);
      expect((await cli(f, ['next', '--all'], f.root, f.env)).code).toBe(1);
      expect(readState(path).failure?.delivery).toBe('shown');
      expect(notices(f)).toEqual([]);
    } finally {
      await f.clean();
    }
  }
  {
    // A failed write is recorded as error; the tab is still renamed.
    const f: HcFixture = await hcFixture({ window: 'open' });
    try {
      blockNotices(f.core);
      const path: string = leaf(f, 'oops', 'implement', { tab: 'aktab1' });
      const result: Result = await cli(f, ['phase', 'oops', 'failed', '--reason', 'x'], f.root, f.env);
      expect(result.code).not.toBe(0);
      expect(result.stderr).toContain('akrogon-notices');
      expect(renames(f)).toEqual([['aktab1', 'oops failed']]);
      expect(readState(path)).toMatchObject({ phase: 'failed', failure: { delivery: 'error' } });
    } finally {
      await f.clean();
    }
  }
  {
    const f: HcFixture = await hcFixture({ window: 'open' });
    try {
      f.core.setWindow('open', 'fail');
      const path: string = leaf(f, 'oops', 'implement', { tab: 'aktab1' });
      const result: Result = await cli(f, ['phase', 'oops', 'failed', '--reason', 'x'], f.root, f.env);
      expect(result.code).toBe(0);
      expect(readState(path)).toMatchObject({ phase: 'failed', failure: { delivery: 'pending' } });
      expect(notices(f)).toEqual([failedNotice(f, 'oops')]);
      expect(renames(f)).toEqual([['aktab1', 'oops failed']]);
      expect(renameWarnings(result)).toHaveLength(1);
    } finally {
      await f.clean();
    }
  }
});

for (const { slug, phase, args, failNotice, code, notices, name, delivery } of [
  {
    slug: 'stale-resume',
    phase: 'failed',
    args: ['phase', 'stale-resume', 'implement'],
    code: 0,
    notices: [],
    name: 'stale-resume',
  },
  {
    slug: 'stale-fail',
    phase: 'implement',
    args: ['phase', 'stale-fail', 'failed', '--slot', 'A', '--reason', 'x'],
    code: 0,
    notices: [{ title: `${'REPO'}/stale-fail failed`, body: 'blocked: x', attention: true }],
    name: 'stale-fail failed',
    delivery: 'pending',
  },
  {
    slug: 'stale-fail',
    phase: 'implement',
    args: ['phase', 'stale-fail', 'failed', '--slot', 'A', '--reason', 'x'],
    failNotice: true,
    code: 1,
    notices: [],
    name: 'stale-fail failed',
    delivery: 'error',
  },
] as {
  slug: string;
  phase: string;
  args: string[];
  failNotice?: boolean;
  code: number;
  notices: { title: string; body: string; attention: boolean }[];
  name: string;
  delivery?: string;
}[]) {
  test(`rename on a missing tab warns once and continues (${slug} ${failNotice === true ? 'notice error' : 'clean'})`, async () => {
    // The fake herdr-app answers this rename with herdr-app's "tab ... not found" failure.
    const f: HcFixture = await hcFixture({ window: 'open' });
    try {
      f.core.setWindow('open', 'fail');
      if (failNotice === true) blockNotices(f.core);
      const path: string = parked(f, slug, phase, { tab: 'aktab1' });
      const result: Result = await cli(f, [...args], f.root, f.env);
      expect(result.code).toBe(code);
      if (failNotice === true) expect(result.stderr).toContain(noticeFolder(f.core));
      const warnings = renameWarnings(result);
      expect(warnings).toHaveLength(1);
      expect(warnings[0]).toMatchObject({ slug, tab: 'aktab1', name });
      expect(warnings[0].error).toContain('not found');
      if (failNotice === true) expect(statSync(noticeFolder(f.core)).isFile()).toBe(true);
      else
        expect(noticeFiles(f.core).map(({ title, body, attention }) => ({ title, body, attention }))).toEqual(
          notices.map((n) => ({ ...n, title: n.title.replace('REPO', f.repo) })),
        );
      expect(renames(f)).toEqual([['aktab1', name]]);
      const state: { phase: string; tab?: string; failure?: { delivery?: string } } = readState(path);
      expect(state.phase).toBe(args[2]);
      expect(state.tab).toBe('aktab1');
      if (delivery !== undefined) expect(state.failure?.delivery).toBe(delivery);
      expect(readFileSync(resolve(f.root, 'issues/log.jsonl'), 'utf8').trim().split('\n')).toHaveLength(1);
    } finally {
      await f.clean();
    }
  });
}

test('phase move clears delivery_error', async () => {
  const f: Fixture = await fixture();
  try {
    const path: string = leaf(f, 'clear-error', 'plan.synthesis');
    saveState(path, {
      ...readState(path),
      delivery_error: {
        B: {
          command: ['herdr', 'agent', 'prompt'],
          code: 'timeout',
          message: 'slow',
          pane: 'p1',
          session: 's1',
          at: '2026-09-19T00:00:00.000Z',
        },
      },
    });
    expect(readState(path).delivery_error).not.toEqual({});
    const result: Result = await cli(f, ['phase', 'clear-error', 'implement', '--slot', 'A']);
    expect(result.code).toBe(0);
    expect(readState(path).delivery_error).toEqual({});
  } finally {
    f.clean();
  }
});

for (const { phase, slot, extra } of [
  { phase: 'plan.synthesis', slot: 'B' },
  { phase: 'implement', slot: 'B' },
  { phase: 'check.fix', slot: 'B' },
  { phase: 'merge', slot: 'A' },
  { phase: 'check.review', slot: 'A', extra: { fix_rounds: 1 } },
  { phase: 'check.repair', slot: 'A' },
]) {
  test(`${phase} refuses a --slot ${slot} move without changing state or log`, async () => {
    const f: Fixture = await fixture();
    try {
      const path: string = leaf(f, 'wrong-seat', phase, extra ?? {});
      const before: string = bytes(path);
      const result: Result = await cli(f, ['phase', 'wrong-seat', 'failed', '--slot', slot, '--reason', 'x']);
      expect(result.code).not.toBe(0);
      // Merge holds no seats, so its wrong-slot refusal names the rule instead of the missing slot.
      expect(result.stderr).toContain(phase === 'merge' ? 'cannot make merge calls' : 'required --slot');
      expect(bytes(path)).toBe(before);
      expect(existsSync(resolve(f.root, 'issues/log.jsonl'))).toBe(false);
    } finally {
      f.clean();
    }
  });
}

test('failed leaf with explicit slot is refused without effect', async () => {
  const f: Fixture = await fixture();
  try {
    const proc: ProcFixture = procFixture(f);
    const history: string = resolve(f.root, 'issues/log.jsonl');
    writeFileSync(history, '');
    const cases: { slug: string; extra: object; args: string[]; reason?: string }[] = [
      {
        slug: 'seat-review',
        extra: { failure: { cause: 'blocked', phase: 'implement', slot: 'B', reason: 'needs decision' } },
        args: ['phase', 'seat-review', 'check.review', '--slot', 'A'],
        reason: 'needs decision',
      },
      {
        slug: 'seat-implement',
        extra: { failure: { cause: 'blocked', phase: 'check.fix', slot: 'A', reason: 'worktree locked' } },
        args: ['phase', 'seat-implement', 'implement', '--slot', 'B'],
        reason: 'worktree locked',
      },
      {
        slug: 'seat-merge',
        extra: { failure: { cause: 'blocked', phase: 'check.review', slot: 'A', reason: 'verdict dispute' } },
        args: ['phase', 'seat-merge', 'merge', '--slot', 'B', '--verdict', 'ready'],
        reason: 'verdict dispute',
      },
      {
        slug: 'seat-attempts',
        extra: {
          failure: { cause: 'attempts', phase: 'check.review', slot: 'A', reason: 'fix rounds exhausted' },
        },
        args: ['phase', 'seat-attempts', 'check.review', '--slot', 'B'],
        reason: 'fix rounds exhausted',
      },
      {
        slug: 'seat-recordless',
        extra: {},
        args: ['phase', 'seat-recordless', 'implement', '--slot', 'A'],
      },
    ];
    for (const item of cases) {
      const path: string = leaf(f, item.slug, 'failed', item.extra);
      const before: string = bytes(path);
      const result: Result = await cli(f, item.args, f.root, proc.env);
      expect(result.code).not.toBe(0);
      expect(result.stderr).toContain(seatRefusal);
      if (item.reason !== undefined) expect(result.stderr).toContain(item.reason);
      expect(bytes(path)).toBe(before);
      expect(readFileSync(history, 'utf8')).toBe('');
    }
  } finally {
    f.clean();
  }
});

test('in-flight seat move after stop stays failed', async () => {
  const f: Fixture = await fixture();
  try {
    const proc: ProcFixture = procFixture(f);
    const path: string = leaf(f, 'seat', 'check.fix', { fix_rounds: 1 });
    const stopped: Result = await cli(f, ['phase', 'seat', 'failed', '--slot', 'A', '--reason', 'x'], f.root, proc.env);
    expect(stopped.stdout).toBe('moved failed');
    const before: string = bytes(path);
    const refused: Result = await cli(f, ['phase', 'seat', 'check.review', '--slot', 'A'], f.root, proc.env);
    expect(refused.code).not.toBe(0);
    expect(refused.stderr).toContain(seatRefusal);
    expect(bytes(path)).toBe(before);
    expect(readState(path)).toMatchObject({ phase: 'failed', fix_rounds: 1 });
  } finally {
    f.clean();
  }
});

async function oldFileBranch(f: Fixture, name: string): Promise<string> {
  if (!existsSync(resolve(f.root, 'x.test.ts'))) {
    writeFileSync(resolve(f.root, 'x.test.ts'), 'old test\n');
    mkdirSync(resolve(f.root, 'src'), { recursive: true });
    writeFileSync(resolve(f.root, 'src/x.spec.ts'), 'old spec\n');
    await command(['git', 'add', 'x.test.ts', 'src/x.spec.ts'], f.root);
    await command(['git', 'commit', '-m', 'old test files'], f.root);
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
  }
  const worktree: string = resolve(f.home, `wt-${name}`);
  await command(['git', 'worktree', 'add', '-b', name, worktree], f.root);
  return worktree;
}

async function commitAll(worktree: string, messages: string[]): Promise<void> {
  await command(['git', 'add', '-A'], worktree);
  await command(['git', 'commit', ...messages.flatMap((m) => ['-m', m])], worktree);
}

test('modified old test files need a Test-Change trailer on every guarded move', async () => {
  const f: Fixture = await fixture();
  try {
    const worktree: string = await oldFileBranch(f, 'cite');
    const path: string = leaf(f, 'cite', 'implement', { worktree });
    const before: string = bytes(path);
    writeFileSync(resolve(worktree, 'x.test.ts'), 'edited\n');
    await commitAll(worktree, ['edit test', 'Test-Change: x.test.ts']);
    await verified(f, 'cite', 'leaf');
    const bare: Result = await cli(f, ['phase', 'cite', 'check.review', '--slot', 'A']);
    expect(bare.code).not.toBe(0);
    expect(bare.stderr).toContain('x.test.ts');
    expect(bare.stderr).toContain('Test-Change: x.test.ts <source and reason>');
    expect(bare.stderr).toContain('final trailer block');
    expect(bare.stderr).toContain('empty commit');
    expect(bytes(path)).toBe(before);
    await command(
      ['git', 'commit', '--allow-empty', '-m', 'cite\n\nTest-Change: x.test.ts src change edited the test'],
      worktree,
    );
    await verified(f, 'cite', 'leaf');
    const moved: Result = await cli(f, ['phase', 'cite', 'check.review', '--slot', 'A']);
    expect(moved.code).toBe(0);
    expect(moved.stdout).toBe('moved check.review');
    expect(readState(path).phase).toBe('check.review');
  } finally {
    f.clean();
  }
});

test('a flush-left wrapped Test-Change trailer is refused and a later empty commit carrying the citation repairs it', async () => {
  const f: Fixture = await fixture();
  try {
    const worktree: string = await oldFileBranch(f, 'cite-wrap');
    const path: string = leaf(f, 'cite-wrap', 'implement', { worktree });
    const before: string = bytes(path);
    writeFileSync(resolve(worktree, 'x.test.ts'), 'edited\n');
    await commitAll(worktree, ['edit test\n\nTest-Change: x.test.ts src change edited\nthe test']);
    await verified(f, 'cite-wrap', 'leaf');
    const refused: Result = await cli(f, ['phase', 'cite-wrap', 'check.review', '--slot', 'A']);
    expect(refused.code).not.toBe(0);
    expect(refused.stderr).toContain('x.test.ts');
    expect(bytes(path)).toBe(before);
    await command(
      ['git', 'commit', '--allow-empty', '-m', 'cite\n\nTest-Change: x.test.ts src change edited the test'],
      worktree,
    );
    await verified(f, 'cite-wrap', 'leaf');
    const moved: Result = await cli(f, ['phase', 'cite-wrap', 'check.review', '--slot', 'A']);
    expect(moved.code).toBe(0);
    expect(moved.stdout).toBe('moved check.review');
    expect(readState(path).phase).toBe('check.review');
  } finally {
    f.clean();
  }
});

test('deleted and typechanged old test files need one trailer each naming the file', async () => {
  const f: Fixture = await fixture();
  try {
    const worktree: string = await oldFileBranch(f, 'cite-both');
    const path: string = leaf(f, 'cite-both', 'implement', { worktree });
    const before: string = bytes(path);
    await command(['git', 'rm', 'src/x.spec.ts'], worktree);
    await command(['git', 'rm', 'x.test.ts'], worktree);
    symlinkSync('file', resolve(worktree, 'x.test.ts'));
    await commitAll(worktree, ['delete spec, link test']);
    await verified(f, 'cite-both', 'leaf');
    const refused: Result = await cli(f, ['phase', 'cite-both', 'check.review', '--slot', 'A']);
    expect(refused.code).not.toBe(0);
    expect(refused.stderr).toContain('src/x.spec.ts');
    expect(refused.stderr).toContain('Test-Change: src/x.spec.ts <source and reason>');
    expect(refused.stderr).toContain('x.test.ts');
    expect(refused.stderr).toContain('Test-Change: x.test.ts <source and reason>');
    expect(bytes(path)).toBe(before);
    await command(
      [
        'git',
        'commit',
        '--allow-empty',
        '-m',
        'cite\n\nTest-Change: src/x.spec.ts removed\nTest-Change: x.test.ts retyped',
      ],
      worktree,
    );
    await verified(f, 'cite-both', 'leaf');
    const moved: Result = await cli(f, ['phase', 'cite-both', 'check.review', '--slot', 'A']);
    expect(moved.stdout).toBe('moved check.review');
    expect(readState(path).phase).toBe('check.review');
  } finally {
    f.clean();
  }
});

test('a trailer naming a different path does not cite and the old path of a rename is the citation', async () => {
  const f: Fixture = await fixture();
  try {
    const wrong: string = await oldFileBranch(f, 'cite-wrong');
    const wrongPath: string = leaf(f, 'cite-wrong', 'implement', { worktree: wrong });
    writeFileSync(resolve(wrong, 'x.test.ts'), 'edited\n');
    await commitAll(wrong, ['edit test', 'Test-Change: src/x.spec.ts cited the untouched spec']);
    await verified(f, 'cite-wrong', 'leaf');
    const refused: Result = await cli(f, ['phase', 'cite-wrong', 'check.review', '--slot', 'A']);
    expect(refused.code).not.toBe(0);
    expect(refused.stderr).toContain('x.test.ts');
    expect(readState(wrongPath).phase).toBe('implement');
    const renamed: string = await oldFileBranch(f, 'cite-rename');
    const renamedPath: string = leaf(f, 'cite-rename', 'implement', { worktree: renamed });
    await command(['git', 'mv', 'x.test.ts', 'y.test.ts'], renamed);
    await commitAll(renamed, ['rename test', 'Test-Change: y.test.ts cited the new name']);
    await verified(f, 'cite-rename', 'leaf');
    const oldRefused: Result = await cli(f, ['phase', 'cite-rename', 'check.review', '--slot', 'A']);
    expect(oldRefused.code).not.toBe(0);
    expect(oldRefused.stderr).toContain('Test-Change: x.test.ts <source and reason>');
    expect(readState(renamedPath).phase).toBe('implement');
    await command(
      ['git', 'commit', '--allow-empty', '-m', 'cite\n\nTest-Change: x.test.ts renamed to y.test.ts'],
      renamed,
    );
    await verified(f, 'cite-rename', 'leaf');
    const moved: Result = await cli(f, ['phase', 'cite-rename', 'check.review', '--slot', 'A']);
    expect(moved.stdout).toBe('moved check.review');
    expect(readState(renamedPath).phase).toBe('check.review');
  } finally {
    f.clean();
  }
});

test('an added test file needs a trailer naming it, fixture, golden and snapshot additions and non-test diffs do not, and recovery runs the guard only into review or merge', async () => {
  const f: Fixture = await fixture();
  try {
    const worktree: string = await oldFileBranch(f, 'cite-add');
    const addPath: string = leaf(f, 'cite-add', 'implement', { worktree });
    const addBefore: string = bytes(addPath);
    const fixtures: readonly string[] = [
      'tests/fixtures/data.json',
      'fixtures/case.test.ts',
      'golden/out.txt',
      '__snapshots__/view.ts.snap',
      'src/view.snap',
      'testdata/input.txt',
    ];
    for (const added of ['new.test.ts', 'tests/helper.ts', ...fixtures]) {
      mkdirSync(dirname(resolve(worktree, added)), { recursive: true });
      writeFileSync(resolve(worktree, added), 'new\n');
    }
    writeFileSync(resolve(worktree, 'file'), 'edited\n');
    await command(['git', 'mv', 'x.test.ts', 'moved.test.ts'], worktree);
    await commitAll(worktree, ['add tests and fixtures, move a test, edit file']);
    await verified(f, 'cite-add', 'leaf');
    const bare: Result = await cli(f, ['phase', 'cite-add', 'check.review', '--slot', 'A']);
    expect(bare.code).not.toBe(0);
    expect(bare.stderr).toContain('Test-Change: new.test.ts <source and reason>');
    expect(bare.stderr).toContain('Test-Change: tests/helper.ts <source and reason>');
    expect(bare.stderr).toContain('Test-Change: x.test.ts <source and reason>');
    expect(bare.stderr).not.toContain('Test-Change: moved.test.ts');
    for (const fixturePath of [...fixtures, 'file']) expect(bare.stderr).not.toContain(`Test-Change: ${fixturePath} `);
    expect(bytes(addPath)).toBe(addBefore);
    await command(
      [
        'git',
        'commit',
        '--allow-empty',
        '-m',
        'cite\n\nTest-Change: new.test.ts covers the new rule\nTest-Change: tests/helper.ts shared setup\nTest-Change: x.test.ts moved to moved.test.ts',
      ],
      worktree,
    );
    await verified(f, 'cite-add', 'leaf');
    const added: Result = await cli(f, ['phase', 'cite-add', 'check.review', '--slot', 'A']);
    expect(added.stdout).toBe('moved check.review');
    expect(readState(addPath).phase).toBe('check.review');
    const recover: string = await oldFileBranch(f, 'cite-recover');
    const recoverPath: string = leaf(f, 'cite-recover', 'failed', {
      worktree: recover,
      failure: { cause: 'blocked', phase: 'implement', slot: 'A', reason: 'x' },
    });
    const recoverBefore: string = bytes(recoverPath);
    writeFileSync(resolve(recover, 'x.test.ts'), 'edited\n');
    await commitAll(recover, ['edit test']);
    await verified(f, 'cite-recover', 'leaf');
    const refused: Result = await cli(f, ['phase', 'cite-recover', 'check.review']);
    expect(refused.code).not.toBe(0);
    expect(refused.stderr).toContain('x.test.ts');
    expect(readState(recoverPath).phase).toBe('failed');
    expect(bytes(recoverPath)).toBe(recoverBefore);
    const moved: Result = await cli(f, ['phase', 'cite-recover', 'implement']);
    expect(moved.stdout).toBe('moved implement');
    expect(readState(recoverPath).phase).toBe('implement');
    const left: Result = await cli(f, ['phase', 'cite-recover', 'check.review', '--slot', 'A']);
    expect(left.code).not.toBe(0);
    expect(left.stderr).toContain('x.test.ts');
  } finally {
    f.clean();
  }
});

async function cutBranch(f: Fixture, name: string): Promise<string> {
  if (!existsSync(resolve(f.root, 'cuts/ledger.md'))) {
    mkdirSync(resolve(f.root, 'tests'), { recursive: true });
    mkdirSync(resolve(f.root, 'other'), { recursive: true });
    mkdirSync(resolve(f.root, 'cuts'), { recursive: true });
    for (const path of ['tests/a.test.ts', 'tests/b.test.ts', 'tests/c.test.ts', 'tests/e.test.ts', 'other/d.test.ts'])
      writeFileSync(resolve(f.root, path), 'old test\n');
    writeFileSync(
      resolve(f.root, 'cuts/ledger.md'),
      '# Approved cuts\n\ntests/a.test.ts wording pin\ntests/b.test.ts\nother/d.test.ts\ntests/e.test.ts\ntests/new.test.ts\n',
    );
    await command(['git', 'add', 'tests', 'other', 'cuts'], f.root);
    await command(['git', 'commit', '-m', 'cut ledger and old tests'], f.root);
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
  }
  const worktree: string = resolve(f.home, `wt-${name}`);
  await command(['git', 'worktree', 'add', '-b', name, worktree], f.root);
  return worktree;
}

test('a cut-ledger glob excuses only listed deletions under a base ledger the branch leaves alone', async () => {
  const f: Fixture = await fixture();
  try {
    const worktree: string = await cutBranch(f, 'cut');
    const path: string = leaf(f, 'cut', 'implement', { worktree });
    const before: string = bytes(path);
    await command(
      ['git', 'rm', '-q', 'tests/a.test.ts', 'tests/b.test.ts', 'tests/c.test.ts', 'other/d.test.ts'],
      worktree,
    );
    writeFileSync(resolve(worktree, 'tests/e.test.ts'), 'edited\n');
    writeFileSync(resolve(worktree, 'tests/new.test.ts'), 'new\n');
    await commitAll(worktree, [
      'cut tests',
      'Test-Change: tests/*.test.ts ledger:cuts/ledger.md approved cut\nTest-Change: tests/e.test.ts ledger:cuts/ledger.md approved cut',
    ]);
    await verified(f, 'cut', 'leaf');
    const refused: Result = await cli(f, ['phase', 'cut', 'check.review', '--slot', 'A']);
    expect(refused.code).not.toBe(0);
    for (const missing of ['tests/c.test.ts', 'other/d.test.ts', 'tests/e.test.ts', 'tests/new.test.ts'])
      expect(refused.stderr).toContain(`Test-Change: ${missing} <source and reason>`);
    expect(refused.stderr).not.toContain('Test-Change: tests/a.test.ts');
    expect(refused.stderr).not.toContain('Test-Change: tests/b.test.ts');
    expect(bytes(path)).toBe(before);
    await command(
      [
        'git',
        'commit',
        '--allow-empty',
        '-m',
        'cite\n\nTest-Change: tests/c.test.ts unlisted cut\nTest-Change: other/d.test.ts outside the glob\nTest-Change: tests/e.test.ts edited\nTest-Change: tests/new.test.ts added',
      ],
      worktree,
    );
    await verified(f, 'cut', 'leaf');
    const moved: Result = await cli(f, ['phase', 'cut', 'check.review', '--slot', 'A']);
    expect(moved.stdout).toBe('moved check.review');
    expect(readState(path).phase).toBe('check.review');
    const ledgers: readonly { name: string; ledger: string; edit: (wt: string) => void }[] = [
      { name: 'cut-missing', ledger: 'cuts/none.md', edit: () => {} },
      {
        name: 'cut-added',
        ledger: 'cuts/new.md',
        edit: (wt: string) => writeFileSync(resolve(wt, 'cuts/new.md'), 'tests/a.test.ts\n'),
      },
      {
        name: 'cut-changed',
        ledger: 'cuts/ledger.md',
        edit: (wt: string) => writeFileSync(resolve(wt, 'cuts/ledger.md'), 'tests/a.test.ts\ntests/c.test.ts\n'),
      },
      {
        name: 'cut-whitespace',
        ledger: 'cuts/ledger.md',
        edit: (wt: string) => appendFileSync(resolve(wt, 'cuts/ledger.md'), '\n'),
      },
      { name: 'cut-tree', ledger: 'cuts', edit: () => {} },
      { name: 'cut-root', ledger: '', edit: () => {} },
      {
        name: 'cut-alias',
        ledger: './cuts/ledger.md',
        edit: (wt: string) => writeFileSync(resolve(wt, 'cuts/ledger.md'), 'tests/a.test.ts\ntests/c.test.ts\n'),
      },
    ];
    for (const { name, ledger, edit } of ledgers) {
      const wt: string = await cutBranch(f, name);
      const leafPath: string = leaf(f, name, 'implement', { worktree: wt });
      const leafBefore: string = bytes(leafPath);
      await command(['git', 'rm', '-q', 'tests/a.test.ts'], wt);
      edit(wt);
      await commitAll(wt, [
        'cut a',
        `Test-Change: tests/*.test.ts ledger:${ledger} approved cut\nTest-Change: tests/a.test.ts removed`,
      ]);
      await verified(f, name, 'leaf');
      const ledgerRefused: Result = await cli(f, ['phase', name, 'check.review', '--slot', 'A']);
      expect(ledgerRefused.code).not.toBe(0);
      expect(ledgerRefused.stderr).toContain(ledger);
      expect(bytes(leafPath)).toBe(leafBefore);
    }
    const move: string = await cutBranch(f, 'cut-move');
    const movePath: string = leaf(f, 'cut-move', 'implement', { worktree: move });
    mkdirSync(resolve(move, 'tests/e2e'), { recursive: true });
    await command(['git', 'mv', 'tests/a.test.ts', 'tests/e2e/a.test.ts'], move);
    await commitAll(move, ['move a', 'Test-Change: tests/*.test.ts ledger:cuts/ledger.md approved cut']);
    await verified(f, 'cut-move', 'leaf');
    const moveRefused: Result = await cli(f, ['phase', 'cut-move', 'check.review', '--slot', 'A']);
    expect(moveRefused.code).not.toBe(0);
    expect(moveRefused.stderr).toContain('Test-Change: tests/e2e/a.test.ts <source and reason>');
    await command(
      ['git', 'commit', '--allow-empty', '-m', 'cite\n\nTest-Change: tests/e2e/a.test.ts kept as an e2e test'],
      move,
    );
    await verified(f, 'cut-move', 'leaf');
    expect((await cli(f, ['phase', 'cut-move', 'check.review', '--slot', 'A'])).stdout).toBe('moved check.review');
    expect(readState(movePath).phase).toBe('check.review');
  } finally {
    f.clean();
  }
});

test('phase --check runs the move guards without recording, moving or closing the owner', async () => {
  const f: Fixture = await fixture();
  try {
    const worktree: string = await oldFileBranch(f, 'check');
    const path: string = leaf(f, 'check', 'implement', { worktree });
    const before: string = bytes(path);
    writeFileSync(resolve(worktree, 'src/new.ts'), 'code\n');
    await commitAll(worktree, ['code change']);
    const head: string = await command(['git', 'rev-parse', 'HEAD'], worktree);
    await verified(f, 'check', 'leaf');
    const ok: Result = await cli(f, ['phase', 'check', 'check.review', '--slot', 'A', '--check']);
    expect(ok.code).toBe(0);
    expect(ok.stdout).toBe('ok');
    expect(bytes(path)).toBe(before);
    expect(readState(path).phase).toBe('implement');
    expect(await command(['git', 'rev-parse', 'HEAD'], worktree)).toBe(head);
    expect(existsSync(resolve(f.root, 'issues/log.jsonl'))).toBe(false);
    writeFileSync(resolve(worktree, 'x.test.ts'), 'edited\n');
    await commitAll(worktree, ['edit test']);
    await verified(f, 'check', 'leaf');
    const checkedRefused: Result = await cli(f, ['phase', 'check', 'check.review', '--slot', 'A', '--check']);
    expect(checkedRefused.code).not.toBe(0);
    expect(checkedRefused.stderr).toContain('x.test.ts');
    expect(bytes(path)).toBe(before);
    expect(await command(['git', 'rev-parse', 'HEAD'], worktree)).not.toBe(head);
    await command(['git', 'reset', '--hard', head], worktree);
    const dirtyWt: string = await oldFileBranch(f, 'check-dirty');
    const dirtyPath: string = leaf(f, 'check-dirty', 'implement', { worktree: dirtyWt });
    writeFileSync(resolve(dirtyWt, 'unstaged'), 'x\n');
    const dirtyBefore: string = bytes(dirtyPath);
    await verified(f, 'check-dirty', 'leaf');
    const dirty: Result = await cli(f, ['phase', 'check-dirty', 'check.review', '--slot', 'A', '--check']);
    expect(dirty.code).not.toBe(0);
    expect(dirty.stderr).toContain('Uncommitted work');
    expect(bytes(dirtyPath)).toBe(dirtyBefore);
    expect(readState(dirtyPath).phase).toBe('implement');
    const failed: Result = await cli(
      f,
      ['phase', 'check-dirty', 'failed', '--reason', 'x', '--check'],
      f.root,
      procFixture(f).env,
    );
    expect(failed.code).not.toBe(0);
    expect(bytes(dirtyPath)).toBe(dirtyBefore);
    expect(readState(dirtyPath).phase).toBe('implement');
    leaf(f, 'check-merged', 'merged', {}, 'epic/final');
    const merged: Result = await cli(f, ['phase', 'check-merged', 'merged', '--check']);
    expect(merged.code).not.toBe(0);
    expect(existsSync(resolve(f.root, 'issues/open/epic'))).toBe(true);
    expect(existsSync(resolve(f.root, 'issues/closed/epic'))).toBe(false);
  } finally {
    f.clean();
  }
});

test('a phase move logs and succeeds with a stale old herdr socket in its env', async () => {
  const f: Fixture = await fixture();
  try {
    const path: string = leaf(f, 'solo', 'check.review', {
      pane: { A: 'w1:p9' },
      done: ['B'],
      verdict: { B: 'ready' },
    });
    const moved: Result = await cli(f, ['phase', 'solo', 'merge', '--slot', 'A', '--verdict', 'ready'], f.root, {
      HERDR_SOCKET_PATH: resolve(f.home, 'missing.sock'),
    });
    expect(moved.code).toBe(0);
    expect(moved.stdout).toBe('moved merge');
    expect(readState(path).phase).toBe('merge');
    const entry = JSON.parse(readFileSync(resolve(f.root, 'issues/log.jsonl'), 'utf8').trim().split('\n').at(-1)!);
    expect(entry).toMatchObject({ slug: 'solo', to: 'merge', slot: 'A', session: null });
  } finally {
    f.clean();
  }
});

test('merge turn refusal names the holder for merged and check.fix while failed is never refused', async () => {
  const f: Fixture = await fixture();
  const core: HcCore = await hcCore(f);
  try {
    const holderPath: string = leaf(f, 'aa', 'merge', holding(f));
    const nonHolderPath: string = leaf(f, 'bb', 'merge', holding(f));
    // Unstamped merge leaves take turns in slug order, so aa holds the queue.
    const refuses: Result[] = [await cli(f, ['phase', 'bb', 'merged']), await cli(f, ['phase', 'bb', 'check.fix'])];
    for (const result of refuses) {
      expect(result.code).not.toBe(0);
      expect(result.stderr).toContain('aa');
    }
    expect(readState(nonHolderPath).phase).toBe('merge');
    const failed: Result = await cli(f, ['phase', 'bb', 'failed', '--reason', 'x'], f.root, core.env);
    expect(failed.code).toBe(0);
    expect(readState(nonHolderPath).phase).toBe('failed');
    // The seat check is gone from merge: the holder lands its applied record.
    const moved: Result = await cli(f, ['phase', 'aa', 'merged']);
    expect(moved.code).toBe(0);
    expect(readState(holderPath).phase).toBe('merged');
  } finally {
    await core.stop();
    f.clean();
  }
});

test('merge turn refusal fires before worktree guards on a missing worktree', async () => {
  const f: Fixture = await fixture();
  try {
    leaf(f, 'aa', 'merge', holding(f));
    leaf(f, 'bb', 'merge', { ...holding(f), worktree: resolve(f.home, 'gone') });
    const refuses: Result[] = [await cli(f, ['phase', 'bb', 'merged']), await cli(f, ['phase', 'bb', 'check.fix'])];
    for (const result of refuses) {
      expect(result.code).not.toBe(0);
      expect(result.stderr).toContain('aa');
      expect(result.stderr).not.toContain('Missing worktree');
      expect(result.stderr).not.toContain('Uncommitted work');
    }
  } finally {
    f.clean();
  }
});

test('an earlier merge_stamp takes the turn over slug order', async () => {
  const f: Fixture = await fixture();
  try {
    leaf(f, 'aa', 'merge', { ...holding(f), merge_stamp: '2026-10-05T20:00:02Z' }, 'epic/first');
    leaf(f, 'bb', 'merge', { ...holding(f), merge_stamp: '2026-10-05T20:00:01Z' }, 'epic/second');
    const refused: Result = await cli(f, ['phase', 'aa', 'merged']);
    expect(refused.code).not.toBe(0);
    expect(refused.stderr).toContain('bb');
    greenReceipt(f, await command(['git', 'rev-parse', 'HEAD'], f.root), 'merge');
    expect((await cli(f, ['phase', 'bb', 'merged'])).code).toBe(0);
    expect((await cli(f, ['phase', 'aa', 'merged'])).code).toBe(0);
  } finally {
    f.clean();
  }
});

test('moving into merge writes merge_stamp and re-entering keeps the first stamp', async () => {
  const f: Fixture = await fixture();
  try {
    const proc: ProcFixture = procFixture(f);
    const path: string = leaf(f, 'stamper', 'check.repair');
    expect((await cli(f, ['phase', 'stamper', 'merge', '--slot', 'B', '--pairs', '0'])).stdout).toBe('moved merge');
    const first: string | undefined = readState(path).merge_stamp;
    expect(Date.parse(first ?? '')).not.toBeNaN();
    expect((await cli(f, ['phase', 'stamper', 'failed', '--reason', 'x'], f.root, proc.env)).stdout).toBe(
      'moved failed',
    );
    expect((await cli(f, ['phase', 'stamper', 'merge'])).stdout).toBe('moved merge');
    const second: string | undefined = readState(path).merge_stamp;
    expect(Date.parse(second ?? '')).not.toBeNaN();
    expect(second).toBe(first);
  } finally {
    f.clean();
  }
});

function attemptLines(f: Fixture): { outcome: string; tested_top?: string }[] {
  const file: string = resolve(f.root, 'issues/merge-attempts.jsonl');
  return existsSync(file)
    ? readFileSync(file, 'utf8')
        .trim()
        .split('\n')
        .map((line) => JSON.parse(line) as { outcome: string; tested_top?: string })
    : [];
}

async function lessonsMain(f: Fixture): Promise<{ builtOn: string; lessons: string[] }> {
  writeFileSync(resolve(f.root, '.gitattributes'), 'learnings/LESSONS.md merge=union\n');
  mkdirSync(resolve(f.root, 'learnings/history'), { recursive: true });
  writeFileSync(
    resolve(f.root, 'learnings/LESSONS.md'),
    '- lesson alpha. 2026-09-10. history/alpha.md\n- lesson beta. 2026-09-11. [beta](history/beta.md)\n',
  );
  writeFileSync(resolve(f.root, 'learnings/history/alpha.md'), '# alpha\n');
  writeFileSync(resolve(f.root, 'learnings/history/beta.md'), '# beta\n');
  await command(['git', 'add', '.'], f.root);
  await command(['git', 'commit', '-m', 'lessons'], f.root);
  await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
  const builtOn: string = await command(['git', 'rev-parse', 'origin/main'], f.root);
  const lessons: string[] = [
    '- lesson alpha. 2026-09-10. history/alpha.md',
    '- lesson beta. 2026-09-11. [beta](history/beta.md)',
  ];
  return { builtOn, lessons };
}

test('the land gates refuse an applied stack whose top still contains a retired lesson line', async () => {
  const f: Fixture = await fixture();
  try {
    const { builtOn } = await lessonsMain(f);
    const worktree: string = resolve(f.home, 'wt-hold');
    await command(['git', 'worktree', 'add', '-b', 'hold', worktree, builtOn], f.root);
    writeFileSync(
      resolve(worktree, 'learnings/history/alpha.md'),
      '# alpha\n\nApplied 2026-10-05 by tests/phase.test.ts: stack refusal\n',
    );
    writeFileSync(resolve(worktree, 'file-mem-a'), 'a\n');
    await command(['git', 'add', '.'], worktree);
    await command(['git', 'commit', '-m', 'mem-a applies alpha'], worktree);
    writeFileSync(resolve(worktree, 'file-hold'), 'h\n');
    await command(['git', 'add', '.'], worktree);
    await command(['git', 'commit', '-m', 'holder'], worktree);
    const top: string = await command(['git', 'rev-parse', 'HEAD'], worktree);
    const path: string = leaf(f, 'hold', 'merge', {
      worktree,
      merge_stamp: '2026-10-05T00:00:00.000Z',
    });
    const record: Batch = {
      attempt: 'a1',
      built_on: builtOn,
      holder: { base: builtOn, head: top },
      applied: true,
      top,
    };
    saveState(path, { ...readState(path), batch: record });
    const proc: ProcFixture = procFixture(f);
    await verified(f, 'hold', 'merge');
    const refused: Result = await cli(f, ['land', 'hold', '--attempt', 'a1'], f.root, proc.env);
    expect(refused.code).toBe(0);
    const state: State = readState(path);
    expect(state.phase).toBe('check.repair');
    expect(state.merge_exit?.reason).toBe('gate');
    expect(state.merge_exit?.refusal).toContain('history/alpha');
    expect(state.batch).toBeUndefined();
    writeFileSync(resolve(worktree, 'learnings/LESSONS.md'), '- lesson beta. 2026-09-11. [beta](history/beta.md)\n');
    await command(['git', 'add', '.'], worktree);
    await command(['git', 'commit', '-m', 'lessons: retire applied lines'], worktree);
    const fixedTop: string = await command(['git', 'rev-parse', 'HEAD'], worktree);
    // Repair the exit, give it a fresh batch on the fixed top and land again.
    saveState(path, { ...readState(path), phase: 'merge', batch: { ...record, top: fixedTop } });
    await verified(f, 'hold', 'merge');
    const landed: Result = await cli(f, ['land', 'hold', '--attempt', 'a1'], f.root, proc.env);
    expect(landed.code).toBe(0);
    const lines = attemptLines(f);
    expect(lines.at(-1)?.outcome).toBe('merged');
    expect(lines.at(-1)?.tested_top).toBe(fixedTop);
  } finally {
    f.clean();
  }
});

test('a solo merge push keeps citations valid when the remote ref advanced', async () => {
  const f: Fixture = await fixture();
  try {
    const worktree: string = await oldFileBranch(f, 'push-cite');
    const frozenBlob: string = await command(['git', 'rev-parse', 'HEAD:x.test.ts'], worktree);
    writeFileSync(resolve(worktree, 'x.test.ts'), 'edited after the freeze\n');
    await commitAll(worktree, ['edit test', 'Test-Change: x.test.ts implementation rewrote the expectation']);
    const head: string = await command(['git', 'rev-parse', 'HEAD'], worktree);
    const builtOn: string = await command(['git', 'rev-parse', 'origin/main'], f.root);
    const path: string = leaf(f, 'push-cite', 'merge', {
      worktree,
      merge_stamp: '2026-10-05T00:00:00.000Z',
      frozen: { 'x.test.ts': frozenBlob },
    });
    const record: Batch = {
      attempt: 'a1',
      built_on: builtOn,
      holder: { base: builtOn, head },
      applied: true,
    };
    saveState(path, { ...readState(path), batch: record });
    const proc: ProcFixture = procFixture(f);
    await verified(f, 'push-cite', 'merge');
    const merged: Result = await cli(f, ['land', 'push-cite', '--attempt', 'a1'], f.root, proc.env);
    expect(merged.code).toBe(0);
    expect(readState(resolve(f.root, 'issues/closed/issue/push-cite')).phase).toBe('merged');
    const remoteMain: string = await command(['git', 'rev-parse', 'origin/main'], f.root);
    expect(remoteMain).toBe(head);
  } finally {
    f.clean();
  }
});

test('the land gates refuse a solo record whose rebased head contains a retired lesson line', async () => {
  const f: Fixture = await fixture();
  try {
    const { builtOn } = await lessonsMain(f);
    const worktree: string = resolve(f.home, 'wt-hold');
    await command(['git', 'worktree', 'add', '-b', 'hold', worktree, builtOn], f.root);
    writeFileSync(
      resolve(worktree, 'learnings/history/alpha.md'),
      '# alpha\n\nApplied 2026-10-05 by tests/phase.test.ts: solo refusal\n',
    );
    writeFileSync(resolve(worktree, 'file-hold'), 'h\n');
    await command(['git', 'add', '.'], worktree);
    await command(['git', 'commit', '-m', 'hold applies alpha'], worktree);
    const path: string = leaf(f, 'hold', 'merge', {
      worktree,
      merge_stamp: '2026-10-05T00:00:00.000Z',
    });
    const record: Batch = {
      attempt: 'a1',
      built_on: builtOn,
      holder: { base: builtOn, head: builtOn },
      applied: true,
    };
    saveState(path, { ...readState(path), batch: record });
    const proc: ProcFixture = procFixture(f);
    await verified(f, 'hold', 'merge');
    const refused: Result = await cli(f, ['land', 'hold', '--attempt', 'a1'], f.root, proc.env);
    expect(refused.code).toBe(0);
    const refusedState: State = readState(path);
    expect(refusedState.phase).toBe('check.repair');
    expect(refusedState.merge_exit?.reason).toBe('gate');
    expect(refusedState.merge_exit?.refusal).toContain('history/alpha');
    expect(refusedState.batch).toBeUndefined();
    writeFileSync(resolve(worktree, 'learnings/LESSONS.md'), '- lesson beta. 2026-09-11. [beta](history/beta.md)\n');
    await command(['git', 'add', '.'], worktree);
    await command(['git', 'commit', '-m', 'lessons: retire applied lines'], worktree);
    saveState(path, { ...readState(path), phase: 'merge', batch: record });
    await verified(f, 'hold', 'merge');
    const landed: Result = await cli(f, ['land', 'hold', '--attempt', 'a1'], f.root, proc.env);
    expect(landed.code).toBe(0);
    const fixedHead: string = await command(['git', 'rev-parse', 'HEAD'], worktree);
    const lines = attemptLines(f);
    expect(lines.at(-1)?.outcome).toBe('merged');
    expect(lines.at(-1)?.tested_top).toBe(fixedHead);
  } finally {
    f.clean();
  }
});

async function frozenBranch(f: Fixture, name: string, trailers: string[] = []): Promise<string> {
  if (!existsSync(resolve(f.root, 'gone.test.ts'))) {
    writeFileSync(resolve(f.root, 'gone.test.ts'), 'gone test\n');
    writeFileSync(resolve(f.root, 'old.txt'), 'old text\n');
    await command(['git', 'add', 'gone.test.ts', 'old.txt'], f.root);
    await command(['git', 'commit', '-m', 'planning era files'], f.root);
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
  }
  const worktree: string = resolve(f.home, `wt-${name}`);
  await command(['git', 'worktree', 'add', '-b', name, worktree], f.root);
  writeFileSync(resolve(worktree, 'file'), 'edited during planning\n');
  writeFileSync(resolve(worktree, 'plan.test.ts'), 'planned test\n');
  mkdirSync(resolve(worktree, 'scripts'), { recursive: true });
  writeFileSync(resolve(worktree, 'scripts/proof.sh'), 'proof\n');
  await command(['git', 'rm', '-q', 'gone.test.ts', 'old.txt'], worktree);
  await commitAll(worktree, [
    'plan files',
    [
      'Test-Change: gone.test.ts removed during planning',
      'Test-Change: plan.test.ts added during planning',
      ...trailers,
    ].join('\n'),
  ]);
  return worktree;
}

async function frozenRecord(worktree: string): Promise<Record<string, string | null>> {
  const blob = async (name: string): Promise<string> => command(['git', 'rev-parse', `HEAD:${name}`], worktree);
  return {
    file: await blob('file'),
    'plan.test.ts': await blob('plan.test.ts'),
    'scripts/proof.sh': await blob('scripts/proof.sh'),
    'gone.test.ts': null,
    'old.txt': null,
  };
}

test('plan.synthesis move writes a frozen record of every changed path and rewrites it on replan', async () => {
  const f: Fixture = await fixture();
  try {
    const worktree: string = await frozenBranch(f, 'frozen-rec');
    const path: string = leaf(f, 'frozen-rec', 'plan.synthesis', { worktree });
    const moved: Result = await cli(f, ['phase', 'frozen-rec', 'implement', '--slot', 'A']);
    expect(moved.stdout).toBe('moved implement');
    expect(readState(path).frozen).toEqual(await frozenRecord(worktree));
    const empty: string = await oldFileBranch(f, 'frozen-empty');
    const emptyPath: string = leaf(f, 'frozen-empty', 'plan.synthesis', { worktree: empty });
    expect((await cli(f, ['phase', 'frozen-empty', 'implement', '--slot', 'A'])).stdout).toBe('moved implement');
    expect(readState(emptyPath).frozen).toEqual({});
    const againWt: string = await frozenBranch(f, 'frozen-again');
    const againPath: string = leaf(f, 'frozen-again', 'failed', {
      worktree: againWt,
      frozen: {
        ...(await frozenRecord(againWt)),
        '.gitignore': await command(['git', 'rev-parse', 'HEAD:.gitignore'], againWt),
      },
      failure: { cause: 'blocked', phase: 'plan.synthesis', slot: 'A', reason: 'x' },
    });
    expect((await cli(f, ['phase', 'frozen-again', 'plan.synthesis'])).stdout).toBe('moved plan.synthesis');
    expect((await cli(f, ['phase', 'frozen-again', 'implement', '--slot', 'A'])).stdout).toBe('moved implement');
    expect(readState(againPath).frozen).toEqual(await frozenRecord(againWt));
    writeFileSync(resolve(againWt, 'file'), 'drifted\n');
    await commitAll(againWt, ['post-freeze edit']);
    await verified(f, 'frozen-again', 'leaf');
    const drift: Result = await cli(f, ['phase', 'frozen-again', 'check.review', '--slot', 'A']);
    expect(drift.code).not.toBe(0);
    expect(drift.stderr).toContain('Test-Change: file <source and reason>');
    expect(readState(againPath).frozen?.['.gitignore']).toBeUndefined();
    await command(
      ['git', 'commit', '--allow-empty', '-m', 'cite\n\nTest-Change: file drifted after the freeze'],
      againWt,
    );
    await verified(f, 'frozen-again', 'leaf');
    expect((await cli(f, ['phase', 'frozen-again', 'check.review', '--slot', 'A'])).stdout).toBe('moved check.review');
  } finally {
    f.clean();
  }
});

test('frozen record refuses drifted, reappearing, deleted and renamed paths until a citing trailer', async () => {
  const f: Fixture = await fixture();
  try {
    const editWt: string = await frozenBranch(f, 'frozen-edit', ['Test-Change: file planned during planning']);
    const editPath: string = leaf(f, 'frozen-edit', 'plan.synthesis', { worktree: editWt });
    expect((await cli(f, ['phase', 'frozen-edit', 'implement', '--slot', 'A'])).stdout).toBe('moved implement');
    const record: Record<string, string | null> | undefined = readState(editPath).frozen;
    writeFileSync(resolve(editWt, 'file'), 'edited after the freeze\n');
    await commitAll(editWt, ['edit file']);
    const before: string = bytes(editPath);
    await verified(f, 'frozen-edit', 'leaf');
    const refused: Result = await cli(f, ['phase', 'frozen-edit', 'check.review', '--slot', 'A']);
    expect(refused.code).not.toBe(0);
    expect(refused.stderr).toContain('file');
    expect(refused.stderr).toContain('Test-Change: file <source and reason>');
    expect(refused.stderr).toContain('final trailer block');
    expect(bytes(editPath)).toBe(before);
    expect(readState(editPath).frozen).toEqual(record);
    await command(
      ['git', 'commit', '--allow-empty', '-m', 'cite\n\nTest-Change: file edited after the freeze'],
      editWt,
    );
    await verified(f, 'frozen-edit', 'leaf');
    expect((await cli(f, ['phase', 'frozen-edit', 'check.review', '--slot', 'A'])).stdout).toBe('moved check.review');
    const ownWt: string = await frozenBranch(f, 'frozen-own');
    leaf(f, 'frozen-own', 'plan.synthesis', { worktree: ownWt });
    expect((await cli(f, ['phase', 'frozen-own', 'implement', '--slot', 'A'])).stdout).toBe('moved implement');
    writeFileSync(resolve(ownWt, 'file'), 'own trailer edit\n');
    await commitAll(ownWt, ['edit file']);
    await verified(f, 'frozen-own', 'leaf');
    const ownRefused: Result = await cli(f, ['phase', 'frozen-own', 'check.review', '--slot', 'A']);
    expect(ownRefused.code).not.toBe(0);
    expect(ownRefused.stderr).toContain('Test-Change: file <source and reason>');
    await command(
      ['git', 'commit', '--amend', '-m', 'edit file\n\nTest-Change: file edit carries its own trailer'],
      ownWt,
    );
    await verified(f, 'frozen-own', 'leaf');
    expect((await cli(f, ['phase', 'frozen-own', 'check.review', '--slot', 'A'])).stdout).toBe('moved check.review');
    const backWt: string = await frozenBranch(f, 'frozen-back');
    leaf(f, 'frozen-back', 'plan.synthesis', { worktree: backWt });
    expect((await cli(f, ['phase', 'frozen-back', 'implement', '--slot', 'A'])).stdout).toBe('moved implement');
    writeFileSync(resolve(backWt, 'old.txt'), 'reappeared\n');
    await commitAll(backWt, ['reappear old.txt']);
    await verified(f, 'frozen-back', 'leaf');
    const backRefused: Result = await cli(f, ['phase', 'frozen-back', 'check.review', '--slot', 'A']);
    expect(backRefused.code).not.toBe(0);
    expect(backRefused.stderr).toContain('Test-Change: old.txt <source and reason>');
    await command(
      ['git', 'commit', '--allow-empty', '-m', 'cite\n\nTest-Change: old.txt reappeared after the freeze'],
      backWt,
    );
    await verified(f, 'frozen-back', 'leaf');
    expect((await cli(f, ['phase', 'frozen-back', 'check.review', '--slot', 'A'])).stdout).toBe('moved check.review');
    const rmWt: string = await frozenBranch(f, 'frozen-rm');
    leaf(f, 'frozen-rm', 'plan.synthesis', { worktree: rmWt });
    expect((await cli(f, ['phase', 'frozen-rm', 'implement', '--slot', 'A'])).stdout).toBe('moved implement');
    await command(['git', 'rm', '-q', 'scripts/proof.sh'], rmWt);
    await commitAll(rmWt, ['delete proof']);
    await verified(f, 'frozen-rm', 'leaf');
    const rmRefused: Result = await cli(f, ['phase', 'frozen-rm', 'check.review', '--slot', 'A']);
    expect(rmRefused.code).not.toBe(0);
    expect(rmRefused.stderr).toContain('Test-Change: scripts/proof.sh <source and reason>');
    await command(
      ['git', 'commit', '--allow-empty', '-m', 'cite\n\nTest-Change: scripts/proof.sh deleted after the freeze'],
      rmWt,
    );
    await verified(f, 'frozen-rm', 'leaf');
    expect((await cli(f, ['phase', 'frozen-rm', 'check.review', '--slot', 'A'])).stdout).toBe('moved check.review');
    const mvWt: string = await frozenBranch(f, 'frozen-mv');
    leaf(f, 'frozen-mv', 'plan.synthesis', { worktree: mvWt });
    expect((await cli(f, ['phase', 'frozen-mv', 'implement', '--slot', 'A'])).stdout).toBe('moved implement');
    await command(['git', 'mv', 'scripts/proof.sh', 'scripts/moved.sh'], mvWt);
    await commitAll(mvWt, ['rename proof']);
    await verified(f, 'frozen-mv', 'leaf');
    const mvRefused: Result = await cli(f, ['phase', 'frozen-mv', 'check.review', '--slot', 'A']);
    expect(mvRefused.code).not.toBe(0);
    expect(mvRefused.stderr).toContain('Test-Change: scripts/proof.sh <source and reason>');
    expect(mvRefused.stderr).not.toContain('moved.sh');
    await command(
      ['git', 'commit', '--allow-empty', '-m', 'cite\n\nTest-Change: scripts/proof.sh renamed after the freeze'],
      mvWt,
    );
    await verified(f, 'frozen-mv', 'leaf');
    expect((await cli(f, ['phase', 'frozen-mv', 'check.review', '--slot', 'A'])).stdout).toBe('moved check.review');
    const mvtWt: string = await frozenBranch(f, 'frozen-mvt');
    leaf(f, 'frozen-mvt', 'plan.synthesis', { worktree: mvtWt });
    expect((await cli(f, ['phase', 'frozen-mvt', 'implement', '--slot', 'A'])).stdout).toBe('moved implement');
    await command(['git', 'mv', 'plan.test.ts', 'moved.test.ts'], mvtWt);
    await commitAll(mvtWt, ['rename test', 'Test-Change: plan.test.ts renamed']);
    await verified(f, 'frozen-mvt', 'leaf');
    const mvtRefused: Result = await cli(f, ['phase', 'frozen-mvt', 'check.review', '--slot', 'A']);
    expect(mvtRefused.code).not.toBe(0);
    expect(mvtRefused.stderr).toContain('Test-Change: moved.test.ts <source and reason>');
    expect(mvtRefused.stderr).not.toContain('plan.test.ts <source and reason>');
    await command(['git', 'commit', '--allow-empty', '-m', 'cite\n\nTest-Change: moved.test.ts rename target'], mvtWt);
    await verified(f, 'frozen-mvt', 'leaf');
    expect((await cli(f, ['phase', 'frozen-mvt', 'check.review', '--slot', 'A'])).stdout).toBe('moved check.review');
  } finally {
    f.clean();
  }
});

test('frozen record refuses unrecorded added test files and edited recorded non-test files', async () => {
  const f: Fixture = await fixture();
  try {
    const addWt: string = await frozenBranch(f, 'frozen-add');
    leaf(f, 'frozen-add', 'plan.synthesis', { worktree: addWt });
    expect((await cli(f, ['phase', 'frozen-add', 'implement', '--slot', 'A'])).stdout).toBe('moved implement');
    writeFileSync(resolve(addWt, 'extra.test.ts'), 'late test\n');
    await commitAll(addWt, ['add extra test']);
    await verified(f, 'frozen-add', 'leaf');
    const addRefused: Result = await cli(f, ['phase', 'frozen-add', 'check.review', '--slot', 'A']);
    expect(addRefused.code).not.toBe(0);
    expect(addRefused.stderr).toContain('Test-Change: extra.test.ts <source and reason>');
    await command(
      ['git', 'commit', '--allow-empty', '-m', 'cite\n\nTest-Change: extra.test.ts added after the freeze'],
      addWt,
    );
    await verified(f, 'frozen-add', 'leaf');
    expect((await cli(f, ['phase', 'frozen-add', 'check.review', '--slot', 'A'])).stdout).toBe('moved check.review');
    const proofWt: string = await frozenBranch(f, 'frozen-proof');
    leaf(f, 'frozen-proof', 'plan.synthesis', { worktree: proofWt });
    expect((await cli(f, ['phase', 'frozen-proof', 'implement', '--slot', 'A'])).stdout).toBe('moved implement');
    writeFileSync(resolve(proofWt, 'scripts/proof.sh'), 'better proof\n');
    await commitAll(proofWt, ['edit proof']);
    await verified(f, 'frozen-proof', 'leaf');
    const proofRefused: Result = await cli(f, ['phase', 'frozen-proof', 'check.review', '--slot', 'A']);
    expect(proofRefused.code).not.toBe(0);
    expect(proofRefused.stderr).toContain('Test-Change: scripts/proof.sh <source and reason>');
    await command(
      ['git', 'commit', '--allow-empty', '-m', 'cite\n\nTest-Change: scripts/proof.sh edited after the freeze'],
      proofWt,
    );
    await verified(f, 'frozen-proof', 'leaf');
    expect((await cli(f, ['phase', 'frozen-proof', 'check.review', '--slot', 'A'])).stdout).toBe('moved check.review');
  } finally {
    f.clean();
  }
});

test('frozen guard holds after fetch and rebase including a recorded path no leaf commit touches', async () => {
  const f: Fixture = await fixture();
  try {
    const wt: string = await frozenBranch(f, 'frozen-rb');
    const path: string = leaf(f, 'frozen-rb', 'plan.synthesis', { worktree: wt });
    expect((await cli(f, ['phase', 'frozen-rb', 'implement', '--slot', 'A'])).stdout).toBe('moved implement');
    writeFileSync(resolve(f.root, 'file'), 'main change\n');
    await command(['git', 'add', 'file'], f.root);
    await command(['git', 'commit', '-m', 'main change'], f.root);
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
    await command(['git', 'fetch', 'origin'], wt);
    const rebase: Result = await run(['git', 'rebase', 'origin/main'], wt);
    expect(rebase.code).not.toBe(0);
    writeFileSync(resolve(wt, 'file'), 'rebased resolution\n');
    await command(['git', 'add', 'file'], wt);
    await command(['git', '-c', 'core.editor=true', 'rebase', '--continue'], wt);
    await verified(f, 'frozen-rb', 'leaf');
    const refused: Result = await cli(f, ['phase', 'frozen-rb', 'check.review', '--slot', 'A']);
    expect(refused.code).not.toBe(0);
    expect(refused.stderr).toContain('Test-Change: file <source and reason>');
    expect(readState(path).frozen).toBeDefined();
    writeFileSync(resolve(wt, 'extra.test.ts'), 'late test\n');
    await command(['git', 'add', 'extra.test.ts'], wt);
    await command(
      [
        'git',
        'commit',
        '-m',
        'cite\n\nTest-Change: file conflict resolution changed it\nTest-Change: extra.test.ts added after the freeze',
      ],
      wt,
    );
    await verified(f, 'frozen-rb', 'leaf');
    expect((await cli(f, ['phase', 'frozen-rb', 'check.review', '--slot', 'A'])).stdout).toBe('moved check.review');
    const nt: string = await frozenBranch(f, 'frozen-rbnt');
    const ntPath: string = leaf(f, 'frozen-rbnt', 'plan.synthesis', { worktree: nt });
    expect((await cli(f, ['phase', 'frozen-rbnt', 'implement', '--slot', 'A'])).stdout).toBe('moved implement');
    writeFileSync(resolve(f.root, 'old.txt'), 'main kept\n');
    mkdirSync(resolve(f.root, 'cuts'), { recursive: true });
    writeFileSync(resolve(f.root, 'cuts/ledger.md'), 'old.txt\n');
    await command(['git', 'add', 'old.txt', 'cuts'], f.root);
    await command(['git', 'commit', '-m', 'main keeps old.txt'], f.root);
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
    await command(['git', 'fetch', 'origin'], nt);
    const ntRebase: Result = await run(['git', 'rebase', 'origin/main'], nt);
    expect(ntRebase.code).not.toBe(0);
    await command(['git', 'checkout', '--ours', '--', 'old.txt'], nt);
    await command(['git', 'add', 'old.txt'], nt);
    await command(['git', '-c', 'core.editor=true', 'rebase', '--continue'], nt);
    expect(await command(['git', 'show', 'HEAD:old.txt'], nt)).toBe('main kept');
    expect(await command(['git', 'log', '--format=%s', 'origin/main..HEAD', '--', 'old.txt'], nt)).toBe('');
    await verified(f, 'frozen-rbnt', 'leaf');
    const ntRefused: Result = await cli(f, ['phase', 'frozen-rbnt', 'check.review', '--slot', 'A']);
    expect(ntRefused.code).not.toBe(0);
    expect(ntRefused.stderr).toContain('Test-Change: old.txt <source and reason>');
    expect(readState(ntPath).frozen).toBeDefined();
    await command(
      ['git', 'commit', '--allow-empty', '-m', 'cut\n\nTest-Change: old.txt ledger:cuts/ledger.md approved cut'],
      nt,
    );
    await verified(f, 'frozen-rbnt', 'leaf');
    const ntLedger: Result = await cli(f, ['phase', 'frozen-rbnt', 'check.review', '--slot', 'A']);
    expect(ntLedger.code).not.toBe(0);
    expect(ntLedger.stderr).toContain('Test-Change: old.txt <source and reason>');
    await command(
      [
        'git',
        'commit',
        '--allow-empty',
        '-m',
        'cite\n\nTest-Change: old.txt target kept its own version of a deleted path',
      ],
      nt,
    );
    await verified(f, 'frozen-rbnt', 'leaf');
    expect((await cli(f, ['phase', 'frozen-rbnt', 'check.review', '--slot', 'A'])).stdout).toBe('moved check.review');
  } finally {
    f.clean();
  }
});

test('frozen guard ignores a rebase-replayed planning trailer for a path no leaf commit touches', async () => {
  const f: Fixture = await fixture();
  try {
    const wt: string = await frozenBranch(f, 'frozen-rbpt', ['Test-Change: old.txt planning deletes obsolete file']);
    const path: string = leaf(f, 'frozen-rbpt', 'plan.synthesis', { worktree: wt });
    expect((await cli(f, ['phase', 'frozen-rbpt', 'implement', '--slot', 'A'])).stdout).toBe('moved implement');
    expect(readState(path).frozen?.['old.txt']).toBeNull();
    writeFileSync(resolve(f.root, 'old.txt'), 'main kept\n');
    await command(['git', 'add', 'old.txt'], f.root);
    await command(['git', 'commit', '-m', 'main keeps old.txt'], f.root);
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
    await command(['git', 'fetch', 'origin'], wt);
    const rebase: Result = await run(['git', 'rebase', 'origin/main'], wt);
    expect(rebase.code).not.toBe(0);
    await command(['git', 'checkout', '--ours', '--', 'old.txt'], wt);
    await command(['git', 'add', 'old.txt'], wt);
    await command(['git', '-c', 'core.editor=true', 'rebase', '--continue'], wt);
    expect(await command(['git', 'show', 'HEAD:old.txt'], wt)).toBe('main kept');
    expect(await command(['git', 'log', '--format=%s', 'origin/main..HEAD', '--', 'old.txt'], wt)).toBe('');
    await verified(f, 'frozen-rbpt', 'leaf');
    const refused: Result = await cli(f, ['phase', 'frozen-rbpt', 'check.review', '--slot', 'A']);
    expect(refused.code).not.toBe(0);
    expect(refused.stderr).toContain('Test-Change: old.txt <source and reason>');
    expect(readState(path).frozen).toBeDefined();
    writeFileSync(resolve(wt, 'notes.txt'), 'non-empty cite\n');
    await commitAll(wt, ['carry trailer on a real change', 'Test-Change: old.txt trailer on a non-empty commit']);
    await verified(f, 'frozen-rbpt', 'leaf');
    const stillRefused: Result = await cli(f, ['phase', 'frozen-rbpt', 'check.review', '--slot', 'A']);
    expect(stillRefused.code).not.toBe(0);
    expect(stillRefused.stderr).toContain('Test-Change: old.txt <source and reason>');
    await command(
      [
        'git',
        'commit',
        '--allow-empty',
        '-m',
        'cite\n\nTest-Change: old.txt target kept its own version of a deleted path',
      ],
      wt,
    );
    await verified(f, 'frozen-rbpt', 'leaf');
    expect((await cli(f, ['phase', 'frozen-rbpt', 'check.review', '--slot', 'A'])).stdout).toBe('moved check.review');
  } finally {
    f.clean();
  }
});

test('frozen guard refuses a rebase-replayed empty planning cite until a new trailer-only commit', async () => {
  const f: Fixture = await fixture();
  try {
    writeFileSync(resolve(f.root, 'old.test.ts'), 'obsolete test\n');
    await command(['git', 'add', 'old.test.ts'], f.root);
    await command(['git', 'commit', '-m', 'old test on main'], f.root);
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
    const wt: string = await frozenBranch(f, 'frozen-rbec');
    const path: string = leaf(f, 'frozen-rbec', 'plan.synthesis', { worktree: wt });
    await command(['git', 'rm', '-q', 'old.test.ts'], wt);
    await commitAll(wt, ['drop obsolete test']);
    await command(
      [
        'git',
        'commit',
        '--allow-empty',
        '-m',
        'cite planning deletion\n\nTest-Change: old.test.ts planning deletes obsolete test',
      ],
      wt,
    );
    expect((await cli(f, ['phase', 'frozen-rbec', 'implement', '--slot', 'A'])).stdout).toBe('moved implement');
    expect(readState(path).frozen?.['old.test.ts']).toBeNull();
    writeFileSync(resolve(f.root, 'old.test.ts'), 'main version\n');
    await command(['git', 'add', 'old.test.ts'], f.root);
    await command(['git', 'commit', '-m', 'main edits old test'], f.root);
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
    await command(['git', 'fetch', 'origin'], wt);
    const rebase: Result = await run(['git', 'rebase', 'origin/main'], wt);
    expect(rebase.code).not.toBe(0);
    await command(['git', 'checkout', '--ours', '--', 'old.test.ts'], wt);
    await command(['git', 'add', 'old.test.ts'], wt);
    await command(['git', '-c', 'core.editor=true', 'rebase', '--continue'], wt);
    expect(await command(['git', 'show', 'HEAD:old.test.ts'], wt)).toBe('main version');
    expect(await command(['git', 'log', '--format=%s', 'origin/main..HEAD', '--', 'old.test.ts'], wt)).toBe('');
    expect(readState(path).frozen).toBeDefined();
    await verified(f, 'frozen-rbec', 'leaf');
    const refused: Result = await cli(f, ['phase', 'frozen-rbec', 'check.review', '--slot', 'A']);
    expect(refused.code).not.toBe(0);
    expect(refused.stderr).toContain('Test-Change: old.test.ts <source and reason>');
    expect(readState(path).frozen_cited).toEqual(['old.test.ts planning deletes obsolete test']);
    await command(
      ['git', 'commit', '--allow-empty', '-m', 'cite again\n\nTest-Change: old.test.ts planning deletes obsolete test'],
      wt,
    );
    await verified(f, 'frozen-rbec', 'leaf');
    expect((await cli(f, ['phase', 'frozen-rbec', 'check.review', '--slot', 'A'])).stdout).toBe('moved check.review');
  } finally {
    f.clean();
  }
});
