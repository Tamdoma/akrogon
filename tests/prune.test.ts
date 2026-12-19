// prune-records: akrogon prune <repo> dry-run byte-identity (criterion 1), --apply refusals
// (criterion 2), the owner/chart deletion matrix (criterion 3), the record-allowlist adoption
// (criterion 5), the ledger trim (criterion 6) and the state-home report (criterion 7).
import { test, expect } from 'bun:test';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fixture, cli, leaf, storeDir, seedRun, type Fixture } from './helpers';
import { event, log as writeLog, snapshot, seedRunRecord } from './status-fixture';
import { command, type Result } from '../src/shell';
import { readTimings } from '../src/timing';
import { readAttempts } from '../src/attempts';
import { readVerifyRuns } from '../src/verify';
import { readRepo } from '../src/config';
import { ALLOWLIST_BEGIN } from '../src/record-allowlist';

const DAY_MINUTES: number = 24 * 60;

function writeFile(path: string, contents: string = 'x\n'): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, contents);
}

// A closed-owner leaf folder, written with the same minimal state leaf() uses.
function closedLeaf(f: Fixture, owner: string, slug: string, extra: object = {}): string {
  const path: string = resolve(f.root, 'issues/closed', owner, slug);
  mkdirSync(path, { recursive: true });
  writeFileSync(
    resolve(path, 'state.yaml'),
    Bun.YAML.stringify({ slug, phase: 'merged', created: '2026-09-10', repo: f.repo, 'blocked-by': [], ...extra }),
  );
  return path;
}

function chart(f: Fixture, name: string, lastMarker: string): void {
  const path: string = resolve(f.root, 'issues/chart', name);
  mkdirSync(path, { recursive: true });
  writeFileSync(resolve(path, 'CHART.md'), `# ${name}\n\n${lastMarker}\n`);
}

function chartDate(daysAgo: number): string {
  const date: Date = new Date(Date.now() - daysAgo * DAY_MINUTES * 60 * 1000);
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`;
}

// Tree, index and ledger state, byte-exact: file contents under the repo (the .git
// object database excluded), plus the staged-diff and status answers.
async function treeState(f: Fixture): Promise<{ files: Record<string, string>; staged: string; status: string }> {
  const repoFiles: Record<string, string> = snapshot(f.root);
  for (const key of Object.keys(repoFiles)) if (key === '.git' || key.startsWith('.git/')) delete repoFiles[key];
  return {
    files: repoFiles,
    staged: await command(['git', 'diff', '--cached'], f.root),
    status: await command(['git', 'status', '--porcelain'], f.root),
  };
}

function broadcastRecord(f: Fixture): object {
  return {
    kind: 'issue',
    name: 'x',
    destination: resolve(f.root, 'issues/closed/x'),
    pushed: 'deadbeef',
    sources: [],
  };
}

// The criterion-3 deletion matrix on one fixture, with the merged rows aged in log.jsonl.
function seedMatrix(f: Fixture, now: number = Date.now()): void {
  closedLeaf(f, 'old-owner', 'old-leaf');
  closedLeaf(f, 'recent-owner', 'recent-leaf');
  closedLeaf(f, 'pending-owner', 'pending-leaf', { broadcast: broadcastRecord(f) });
  closedLeaf(f, 'mtime-owner', 'mtime-leaf');
  writeLog(f, [
    event(f, 'old-leaf', 'merged', 61 * DAY_MINUTES, '', now),
    event(f, 'recent-leaf', 'merged', 59 * DAY_MINUTES, '', now),
    event(f, 'pending-leaf', 'merged', 61 * DAY_MINUTES, '', now),
    event(f, 'mtime-leaf', 'merged', 61 * DAY_MINUTES, '', now),
  ]);
  writeFile(resolve(f.root, 'issues/chart/old-closed/direct/report.md'));
  writeFile(resolve(f.root, 'issues/chart/old-closed/direct/shot.png'), 'png-bytes');
  chart(f, 'old-closed', `Closed ${chartDate(61)}`);
  writeFile(resolve(f.root, 'issues/chart/old-held/direct/report.md'));
  writeFile(resolve(f.root, 'issues/chart/old-held/direct/shot.png'), 'png-bytes');
  chart(f, 'old-held', `Held ${chartDate(61)}`);
  writeFile(resolve(f.root, 'issues/chart/young-handed/direct/report.md'));
  writeFile(resolve(f.root, 'issues/chart/young-handed/direct/shot.png'), 'png-bytes');
  chart(f, 'young-handed', `Handed off ${chartDate(10)}`);
  writeFile(resolve(f.root, 'issues/chart/sources/source.pdf'), 'pdf-bytes');
}

test('prune-records: dry run prints per-owner, per-chart and per-ledger lines and changes nothing', async () => {
  const f: Fixture = await fixture();
  try {
    seedMatrix(f);
    const before = await treeState(f);
    const dry: Result = await cli(f, ['prune', f.repo]);
    expect(dry.code, dry.stderr).toBe(0);
    expect(dry.stdout).toContain('old-owner');
    expect(dry.stdout).toMatch(/\d+ files/);
    expect(dry.stdout).toMatch(/\d+ bytes/);
    expect(dry.stdout).toContain('old-closed');
    expect(dry.stdout).toContain('mtime-owner');
    const after = await treeState(f);
    expect(after).toEqual(before);
    const again: Result = await cli(f, ['prune', f.repo]);
    expect(again.stdout).toBe(dry.stdout);
  } finally {
    f.clean();
  }
});

test('prune-records: --apply refuses unpaused and with a live run record, proceeds when paused and idle', async () => {
  const f: Fixture = await fixture();
  try {
    const before = await treeState(f);
    const unpaused: Result = await cli(f, ['prune', f.repo, '--apply']);
    expect(unpaused.code).not.toBe(0);
    expect(unpaused.stderr).toContain('paused');
    expect(await treeState(f)).toEqual(before);
    expect((await cli(f, ['pause'])).code).toBe(0);
    seedRunRecord(f, {});
    const headBefore: string = await command(['git', 'rev-parse', 'HEAD'], f.root);
    const liveRun: Result = await cli(f, ['prune', f.repo, '--apply']);
    expect(liveRun.code).not.toBe(0);
    expect(liveRun.stderr).toMatch(/run/);
    expect(await command(['git', 'rev-parse', 'HEAD'], f.root)).toBe(headBefore);
    rmSync(resolve(f.home, 'runs'), { recursive: true, force: true });
    const idle: Result = await cli(f, ['prune', f.repo, '--apply']);
    expect(idle.code, idle.stderr).toBe(0);
  } finally {
    f.clean();
  }
});

test('prune-records: apply cuts exactly the owners and charts past the window and end-marked direct files', async () => {
  const f: Fixture = await fixture();
  try {
    seedMatrix(f);
    expect((await cli(f, ['pause'])).code).toBe(0);
    const applied: Result = await cli(f, ['prune', f.repo, '--apply']);
    expect(applied.code, applied.stderr).toBe(0);
    expect(existsSync(resolve(f.root, 'issues/closed/old-owner'))).toBe(false);
    expect(existsSync(resolve(f.root, 'issues/closed/mtime-owner'))).toBe(false);
    expect(existsSync(resolve(f.root, 'issues/closed/recent-owner/recent-leaf/state.yaml'))).toBe(true);
    expect(existsSync(resolve(f.root, 'issues/closed/pending-owner/pending-leaf/state.yaml'))).toBe(true);
    expect(existsSync(resolve(f.root, 'issues/chart/old-closed'))).toBe(false);
    expect(existsSync(resolve(f.root, 'issues/chart/old-held/CHART.md'))).toBe(true);
    expect(existsSync(resolve(f.root, 'issues/chart/old-held/direct/shot.png'))).toBe(true);
    expect(existsSync(resolve(f.root, 'issues/chart/young-handed/CHART.md'))).toBe(true);
    expect(existsSync(resolve(f.root, 'issues/chart/young-handed/direct/shot.png'))).toBe(false);
    expect(existsSync(resolve(f.root, 'issues/chart/young-handed/direct/report.md'))).toBe(true);
    expect(existsSync(resolve(f.root, 'issues/chart/sources/source.pdf'))).toBe(true);
  } finally {
    f.clean();
  }
});

test('prune-records: apply adopts the allowlist, untracks and pushes; a remote ahead refuses unchanged', async () => {
  const f: Fixture = await fixture();
  try {
    writeFile(resolve(f.root, 'issues/open/g/l/plan.md'), '# plan\n');
    writeFile(resolve(f.root, 'issues/timings.jsonl'), '');
    await command(['git', 'add', 'issues/open/g/l/plan.md', 'issues/timings.jsonl'], f.root);
    await command(['git', 'commit', '-m', 'seed tracked plan and timings'], f.root);
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
    const ignoreBefore: string = readFileSync(resolve(f.root, '.gitignore'), 'utf8');
    expect(ignoreBefore).not.toContain(ALLOWLIST_BEGIN);
    expect((await cli(f, ['pause'])).code).toBe(0);
    const applied: Result = await cli(f, ['prune', f.repo, '--apply']);
    expect(applied.code, applied.stderr).toBe(0);
    const ignoreAfter: string = readFileSync(resolve(f.root, '.gitignore'), 'utf8');
    expect(ignoreAfter.split('\n').filter((line) => line === ALLOWLIST_BEGIN)).toHaveLength(1);
    for (const path of ['issues/open/g/l/plan.md', 'issues/timings.jsonl']) {
      expect((await command(['git', 'ls-files', '--', path], f.root)).trim()).toBe('');
      expect(existsSync(resolve(f.root, path))).toBe(true);
    }
    const head: string = await command(['git', 'rev-parse', 'HEAD'], f.root);
    const remote: string = resolve(f.home, 'remote.git');
    expect(await command(['git', 'rev-parse', 'main'], remote)).toBe(head);
    expect(
      (await command(['git', 'ls-tree', '--name-only', 'main', '--', 'issues/open/g/l/plan.md'], remote)).trim(),
    ).toBe('');
    expect(await command(['git', 'show', 'main:.gitignore'], remote)).toContain(ALLOWLIST_BEGIN);
    const ahead: string = resolve(f.home, 'ahead.git');
    await command(['git', 'clone', remote, ahead]);
    await command(['git', 'config', 'user.email', 'test@example.invalid'], ahead);
    await command(['git', 'config', 'user.name', 'Test'], ahead);
    writeFile(resolve(ahead, 'ahead-file'), 'ahead\n');
    await command(['git', 'add', 'ahead-file'], ahead);
    await command(['git', 'commit', '-m', 'ahead'], ahead);
    await command(['git', 'push', 'origin', 'HEAD:main'], ahead);
    const frozen = await treeState(f);
    const headFrozen: string = await command(['git', 'rev-parse', 'HEAD'], f.root);
    const refused: Result = await cli(f, ['prune', f.repo, '--apply']);
    expect(refused.code).not.toBe(0);
    expect(refused.stderr).toMatch(/remote|tip|behind/);
    expect(await command(['git', 'rev-parse', 'HEAD'], f.root)).toBe(headFrozen);
    expect(await treeState(f)).toEqual(frozen);
  } finally {
    f.clean();
  }
});

function checkRow(slug: string, kind: 'check_start' | 'check_end', run: string, minutes: number, now: number): string {
  const base: object = {
    kind,
    slug,
    run,
    name: 'test',
    scope: 'leaf',
    ts: new Date(now - minutes * 60 * 1000).toISOString(),
    repo: 'x',
  };
  if (kind === 'check_start') return JSON.stringify(base);
  return JSON.stringify({ ...base, exit: 0, duration_ms: 1, log: '/tmp/x.log' });
}

test('prune-records: apply trims the three ledgers, keeps verify-runs byte-identical and every reader parses', async () => {
  const f: Fixture = await fixture();
  const now: number = Date.now();
  try {
    leaf(f, 'keep-me', 'implement');
    const pauseRow: string = JSON.stringify({
      kind: 'repo_pause',
      pause: 'on',
      ts: new Date(now - 70 * DAY_MINUTES * 60 * 1000).toISOString(),
      repo: 'x',
    });
    const visitRow: string = JSON.stringify({
      kind: 'visit_start',
      slug: 'keep-me',
      phase: 'implement',
      visit: 0,
      ts: new Date(now - 70 * DAY_MINUTES * 60 * 1000).toISOString(),
      repo: 'x',
    });
    const goneRow: string = JSON.stringify({
      kind: 'visit_start',
      slug: 'gone-me',
      phase: 'implement',
      visit: 0,
      ts: new Date(now - 5 * DAY_MINUTES * 60 * 1000).toISOString(),
      repo: 'x',
    });
    // The trailing \r\n keeps the lesson's carriage-return fuzz input on a kept row:
    // the trim must carry the row bytes verbatim, \r included.
    writeFile(
      resolve(f.root, 'issues/timings.jsonl'),
      [
        checkRow('checkout', 'check_start', 'run-old', 61 * DAY_MINUTES, now),
        checkRow('checkout', 'check_end', 'run-old', 61 * DAY_MINUTES - 1, now),
        checkRow('checkout', 'check_start', 'run-young', 10 * DAY_MINUTES, now),
        checkRow('checkout', 'check_end', 'run-young', 10 * DAY_MINUTES - 1, now),
        checkRow('checkout', 'check_start', 'run-unfinished', 70 * DAY_MINUTES, now),
        pauseRow,
        goneRow,
        visitRow,
      ].join('\n') + '\r\n',
    );
    writeFile(
      resolve(f.root, 'issues/timings-kill.jsonl'),
      [
        JSON.stringify({
          kind: 'tool_kill',
          slug: 'keep-me',
          unit: 'u.scope',
          seen: 1,
          populated: [],
          deferred: [],
          errors: 0,
          ts: new Date(now - 70 * DAY_MINUTES * 60 * 1000).toISOString(),
          repo: 'x',
        }),
        JSON.stringify({
          kind: 'tool_kill',
          slug: 'gone-me',
          unit: 'u.scope',
          seen: 1,
          populated: [],
          deferred: [],
          errors: 0,
          ts: new Date(now - 5 * DAY_MINUTES * 60 * 1000).toISOString(),
          repo: 'x',
        }),
      ].join('\n') + '\n',
    );
    const attempt = (holder: string, members: string[]): string =>
      JSON.stringify({
        attempt: `a-${holder}`,
        repo: f.repo,
        holder,
        members,
        built_on: 'x',
        outcome: 'merged',
        end: new Date(now - 70 * DAY_MINUTES * 60 * 1000).toISOString(),
      });
    writeFile(
      resolve(f.root, 'issues/merge-attempts.jsonl'),
      [attempt('keep-me', []), attempt('gone-me', ['keep-me']), attempt('gone-two', [])].join('\n') + '\n',
    );
    seedRun(f, {});
    const verifyBytes: string = readFileSync(resolve(f.root, 'issues/verify-runs.jsonl'), 'utf8');
    expect((await cli(f, ['pause'])).code).toBe(0);
    const applied: Result = await cli(f, ['prune', f.repo, '--apply']);
    expect(applied.code, applied.stderr).toBe(0);
    const timingsRaw: string = readFileSync(resolve(f.root, 'issues/timings.jsonl'), 'utf8');
    expect(timingsRaw).toContain('run-young');
    expect(timingsRaw).not.toContain('run-old');
    expect(timingsRaw).not.toContain('run-unfinished');
    expect(timingsRaw).toContain('repo_pause');
    expect(timingsRaw).toContain('keep-me');
    expect(timingsRaw).not.toContain('gone-me');
    expect(timingsRaw).toContain('\r');
    const killRaw: string = readFileSync(resolve(f.root, 'issues/timings-kill.jsonl'), 'utf8');
    expect(killRaw).toContain('keep-me');
    expect(killRaw).not.toContain('gone-me');
    const attemptsRaw: string = readFileSync(resolve(f.root, 'issues/merge-attempts.jsonl'), 'utf8');
    expect(attemptsRaw).toContain('a-keep-me');
    expect(attemptsRaw).toContain('a-gone-me');
    expect(attemptsRaw).not.toContain('a-gone-two');
    expect(readFileSync(resolve(f.root, 'issues/verify-runs.jsonl'), 'utf8')).toBe(verifyBytes);
    const repo = readRepo(f.repo, f.root);
    expect(() => readTimings(f.root)).not.toThrow();
    expect(readTimings(f.root).some((row) => row.kind === 'check_end')).toBe(true);
    expect(() => readAttempts(repo)).not.toThrow();
    expect(readAttempts(repo)).toHaveLength(2);
    expect(() => readVerifyRuns(repo)).not.toThrow();
    const timing: Result = await cli(f, ['timing', 'keep-me']);
    expect(timing.code, timing.stderr).toBe(0);
  } finally {
    f.clean();
  }
});

test('prune-records: the state-home report lists unowned worktrees and flags scratch with a process inside', async () => {
  const f: Fixture = await fixture();
  try {
    mkdirSync(resolve(storeDir(f), 'orphan-wt'), { recursive: true });
    const owned: string = resolve(storeDir(f), 'owned-wt');
    mkdirSync(owned, { recursive: true });
    leaf(f, 'owner-leaf', 'implement', { worktree: owned });
    const scratch: string = resolve(f.home, '.akrogon/scratch-junk');
    mkdirSync(scratch, { recursive: true });
    const dry: Result = await cli(f, ['prune', f.repo]);
    expect(dry.code, dry.stderr).toBe(0);
    expect(dry.stdout).toContain('orphan-wt');
    expect(dry.stdout).not.toContain('owned-wt');
    const scratchLine = (out: string): string => out.split('\n').find((line) => line.includes('scratch-junk'))!;
    expect(scratchLine(dry.stdout)).toContain('owner unknown');
    expect(scratchLine(dry.stdout)).not.toContain('process');
    const sleeper = Bun.spawn(['sleep', '20'], { cwd: scratch });
    try {
      // The process scan reads the sleeper's real cwd (plan G3): pin the real proc root here.
      const flagged: Result = await cli(f, ['prune', f.repo], f.root, { AKROGON_PROC_ROOT: '/proc' });
      expect(flagged.code, flagged.stderr).toBe(0);
      expect(scratchLine(flagged.stdout)).toContain('process');
    } finally {
      sleeper.kill();
      await sleeper.exited;
    }
    expect((await cli(f, ['pause'])).code).toBe(0);
    const applied: Result = await cli(f, ['prune', f.repo, '--apply']);
    expect(applied.code, applied.stderr).toBe(0);
    expect(existsSync(scratch)).toBe(true);
    expect(existsSync(resolve(storeDir(f), 'orphan-wt'))).toBe(true);
  } finally {
    f.clean();
  }
});

// F1 of review-B: the branch invariant must refuse before adoption publishes HEAD, never after.
test('prune-records: --apply refuses a checkout on another branch before any mutation or publication', async () => {
  const f: Fixture = await fixture();
  try {
    seedMatrix(f);
    writeFile(resolve(f.root, 'issues/open/g/l/plan.md'), '# plan\n');
    await command(['git', 'add', 'issues/open/g/l/plan.md'], f.root);
    await command(['git', 'commit', '-m', 'seed tracked plan'], f.root);
    await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
    await command(['git', 'checkout', '-b', 'unfinished-feature'], f.root);
    writeFile(resolve(f.root, 'feature.ts'), 'export const x: number = 1;\n');
    await command(['git', 'add', 'feature.ts'], f.root);
    await command(['git', 'commit', '-m', 'unreviewed feature work'], f.root);
    expect((await cli(f, ['pause'])).code).toBe(0);
    const remote: string = resolve(f.home, 'remote.git');
    const remoteBefore: string = await command(['git', 'rev-parse', 'main'], remote);
    const headBefore: string = await command(['git', 'rev-parse', 'HEAD'], f.root);
    const frozen = await treeState(f);
    const refused: Result = await cli(f, ['prune', f.repo, '--apply']);
    expect(refused.code, refused.stderr).not.toBe(0);
    expect(refused.stderr).toMatch(/branch/i);
    expect(await command(['git', 'rev-parse', 'main'], remote)).toBe(remoteBefore);
    expect(await command(['git', 'rev-parse', 'HEAD'], f.root)).toBe(headBefore);
    expect(await treeState(f)).toEqual(frozen);
    expect(existsSync(resolve(f.root, 'issues/closed/old-owner'))).toBe(true);
  } finally {
    f.clean();
  }
});

// F2 of review-B: the last marker of CHART.md is authoritative across all three kinds,
// so a Held that follows an end marker protects the chart and its captures at any age.
test('prune-records: a Held marker after an end marker protects the chart and its direct captures', async () => {
  const f: Fixture = await fixture();
  try {
    const path: string = resolve(f.root, 'issues/chart/held-after-close');
    mkdirSync(resolve(path, 'direct'), { recursive: true });
    writeFileSync(resolve(path, 'CHART.md'), `# held-after-close\n\nClosed ${chartDate(61)}\n\nHeld ${chartDate(1)}\n`);
    writeFile(resolve(path, 'direct/report.md'));
    writeFile(resolve(path, 'direct/shot.png'), 'png-bytes');
    const dry: Result = await cli(f, ['prune', f.repo]);
    expect(dry.code, dry.stderr).toBe(0);
    expect(dry.stdout).not.toContain('held-after-close');
    expect((await cli(f, ['pause'])).code).toBe(0);
    const applied: Result = await cli(f, ['prune', f.repo, '--apply']);
    expect(applied.code, applied.stderr).toBe(0);
    expect(existsSync(resolve(path, 'CHART.md'))).toBe(true);
    expect(existsSync(resolve(path, 'direct/report.md'))).toBe(true);
    expect(existsSync(resolve(path, 'direct/shot.png'))).toBe(true);
  } finally {
    f.clean();
  }
});

// F3 of review-B: a standalone issue's leaves are never cut individually; only an epic's
// child issues evaluate independently. Both shapes share one fixture and one apply.
test('prune-records: a multi-leaf standalone issue is retained whole while a mixed-age epic still cuts by child', async () => {
  const f: Fixture = await fixture();
  try {
    const now: number = Date.now();
    closedLeaf(f, 'multi-issue', 'old-leaf');
    closedLeaf(f, 'multi-issue', 'recent-leaf');
    closedLeaf(f, 'mixed-epic/old-child', 'epic-old-leaf');
    closedLeaf(f, 'mixed-epic/recent-child', 'epic-recent-leaf');
    writeLog(f, [
      event(f, 'old-leaf', 'merged', 61 * DAY_MINUTES, '', now),
      event(f, 'recent-leaf', 'merged', 59 * DAY_MINUTES, '', now),
      event(f, 'epic-old-leaf', 'merged', 61 * DAY_MINUTES, '', now),
      event(f, 'epic-recent-leaf', 'merged', 59 * DAY_MINUTES, '', now),
    ]);
    expect((await cli(f, ['pause'])).code).toBe(0);
    const applied: Result = await cli(f, ['prune', f.repo, '--apply']);
    expect(applied.code, applied.stderr).toBe(0);
    expect(existsSync(resolve(f.root, 'issues/closed/multi-issue/old-leaf/state.yaml'))).toBe(true);
    expect(existsSync(resolve(f.root, 'issues/closed/multi-issue/recent-leaf/state.yaml'))).toBe(true);
    expect(existsSync(resolve(f.root, 'issues/closed/mixed-epic/old-child'))).toBe(false);
    expect(existsSync(resolve(f.root, 'issues/closed/mixed-epic/recent-child/epic-recent-leaf/state.yaml'))).toBe(true);
  } finally {
    f.clean();
  }
});

test('prune-records: waiting steps keep an ended chart whole and its direct captures', async () => {
  const f: Fixture = await fixture();
  try {
    const writeChart = (name: string, body: string): string => {
      const path: string = resolve(f.root, 'issues/chart', name);
      mkdirSync(resolve(path, 'direct'), { recursive: true });
      writeFileSync(resolve(path, 'CHART.md'), body);
      writeFileSync(resolve(path, 'direct/shot.png'), 'png-bytes');
      writeFileSync(resolve(path, 'direct/report.md'), 'report\n');
      return path;
    };
    const waiting: string =
      '- Owner: the door. Action: open a later chart. Due check: a read. Done check: the chart is opened.\n';
    const oldWaiting: string = writeChart(
      'waiting-old',
      `# waiting-old\n\n## Waiting steps\n${waiting}\nClosed ${chartDate(61)}\n`,
    );
    const youngWaiting: string = writeChart(
      'waiting-young',
      `# waiting-young\n\n## Waiting steps\n${waiting}\nHanded off ${chartDate(10)}\n`,
    );
    const noneOld: string = writeChart(
      'none-old',
      `# none-old\n\n## Waiting steps\n- none\n\nClosed ${chartDate(61)}\n`,
    );
    const pendingOld: string = writeChart(
      'pending-old',
      `# pending-old\n\n## Pending steps\n${waiting}\nClosed ${chartDate(61)}\n`,
    );
    const pendingNone: string = writeChart(
      'pending-none',
      `# pending-none\n\n## Pending steps\n- none\n\nClosed ${chartDate(61)}\n`,
    );
    const frameworkShape: string = writeChart(
      'framework-shape',
      `# framework-shape\n\n## Pending steps\n${waiting}\nHanded off ${chartDate(60)} into x\n`,
    );
    const rootChart: string = resolve(f.root, 'issues/chart/CHART.md');
    writeFileSync(rootChart, `# root\n\n## Waiting steps\n${waiting}\n\nClosed ${chartDate(61)}\n`);
    const dry: Result = await cli(f, ['prune', f.repo]);
    expect(dry.code, dry.stderr).toBe(0);
    expect(dry.stdout).not.toContain('waiting-old');
    expect(dry.stdout).not.toContain('waiting-young');
    expect(dry.stdout).toContain('none-old');
    expect(dry.stdout).not.toContain('pending-old');
    expect(dry.stdout).toContain('pending-none');
    expect(dry.stdout).not.toContain('framework-shape');
    expect((await cli(f, ['pause'])).code).toBe(0);
    const applied: Result = await cli(f, ['prune', f.repo, '--apply']);
    expect(applied.code, applied.stderr).toBe(0);
    expect(existsSync(resolve(oldWaiting, 'CHART.md'))).toBe(true);
    expect(existsSync(resolve(oldWaiting, 'direct/shot.png'))).toBe(true);
    expect(existsSync(resolve(youngWaiting, 'direct/shot.png'))).toBe(true);
    expect(existsSync(rootChart)).toBe(true);
    expect(existsSync(noneOld)).toBe(false);
    expect(existsSync(pendingOld)).toBe(true);
    expect(existsSync(resolve(pendingOld, 'direct/shot.png'))).toBe(true);
    expect(existsSync(pendingNone)).toBe(false);
    expect(existsSync(frameworkShape)).toBe(true);
    expect(existsSync(resolve(frameworkShape, 'direct/shot.png'))).toBe(true);
  } finally {
    f.clean();
  }
});

test('one-chart-reader: prune cuts by the last suffixed end marker and its valid date', async () => {
  const f: Fixture = await fixture();
  try {
    const writeChart = (name: string, body: string): string => {
      const path: string = resolve(f.root, 'issues/chart', name);
      mkdirSync(resolve(path, 'direct'), { recursive: true });
      writeFileSync(resolve(path, 'CHART.md'), body);
      writeFileSync(resolve(path, 'direct/report.md'), 'report\n');
      writeFileSync(resolve(path, 'direct/shot.png'), 'png-bytes');
      return path;
    };
    const heldToday: string = writeChart(
      'oldclose-heldtoday',
      `# oldclose-heldtoday\n\nClosed ${chartDate(61)}\n\nHeld ${chartDate(0)}: text\n`,
    );
    const handedToday: string = writeChart(
      'oldclose-handedtoday',
      `# oldclose-handedtoday\n\nClosed ${chartDate(61)}\n\nHanded off ${chartDate(0)} into x\n`,
    );
    const suffixed60: string = writeChart('suffixed60', `# suffixed60\n\nHanded off ${chartDate(60)} into x\n`);
    const suffixed59: string = writeChart('suffixed59', `# suffixed59\n\nClosed ${chartDate(59)}: done\n`);
    const dateless: string = writeChart('datelessend', '# datelessend\n\nClosed at intake 2026-09-18: x\n');
    const impossible: string = writeChart('impossibledate', '# impossibledate\n\nClosed 2026-02-31\n');
    const future: string = writeChart('futuredate', '# futuredate\n\nClosed 2999-01-01\n');
    const heldLast: string = writeChart(
      'heldlast',
      `# heldlast\n\nHanded off ${chartDate(61)}\n\nHeld ${chartDate(61)}\n`,
    );
    const closedown: string = writeChart('closedown', `# closedown\n\nClosedown ${chartDate(61)}\n`);
    const oops: string = writeChart('oopsdate', `# oopsdate\n\nClosed ${chartDate(61)}oops\n`);
    const bullet: string = writeChart('bulletmarker', `# bulletmarker\n\n- Closed ${chartDate(61)}\n`);
    const fenced: string = writeChart('fencedmarker', `# fencedmarker\n\n\`\`\`\nClosed ${chartDate(61)}\n\`\`\`\n`);
    const bare60: string = writeChart('bare60', `# bare60\n\nClosed ${chartDate(60)}\n`);
    const dry: Result = await cli(f, ['prune', f.repo]);
    expect(dry.code, dry.stderr).toBe(0);
    expect(dry.stdout).toContain('suffixed60');
    expect(dry.stdout).toContain('bare60');
    expect(dry.stdout).not.toContain('oldclose-heldtoday');
    expect(dry.stdout).not.toContain('futuredate');
    expect(dry.stdout).not.toContain('impossibledate');
    expect((await cli(f, ['pause'])).code).toBe(0);
    const applied: Result = await cli(f, ['prune', f.repo, '--apply']);
    expect(applied.code, applied.stderr).toBe(0);
    for (const kept of [heldToday, dateless, impossible, future, heldLast, closedown, oops, bullet, fenced]) {
      expect(existsSync(resolve(kept, 'CHART.md'))).toBe(true);
      expect(existsSync(resolve(kept, 'direct/shot.png'))).toBe(true);
    }
    expect(existsSync(resolve(handedToday, 'CHART.md'))).toBe(true);
    expect(existsSync(resolve(handedToday, 'direct/report.md'))).toBe(true);
    expect(existsSync(resolve(handedToday, 'direct/shot.png'))).toBe(false);
    expect(existsSync(resolve(suffixed59, 'CHART.md'))).toBe(true);
    expect(existsSync(resolve(suffixed59, 'direct/report.md'))).toBe(true);
    expect(existsSync(resolve(suffixed59, 'direct/shot.png'))).toBe(false);
    expect(existsSync(suffixed60)).toBe(false);
    expect(existsSync(bare60)).toBe(false);
  } finally {
    f.clean();
  }
});

test('one-chart-reader: prune keeps charts with a pending or late needs row', async () => {
  const f: Fixture = await fixture();
  try {
    const writeChart = (name: string, needs: string): string => {
      const path: string = resolve(f.root, 'issues/chart', name);
      mkdirSync(resolve(path, 'direct'), { recursive: true });
      mkdirSync(resolve(path, 'forks'), { recursive: true });
      writeFileSync(resolve(path, 'CHART.md'), `# ${name}\n\nClosed ${chartDate(61)}\n`);
      writeFileSync(resolve(path, 'forks/signposts.md'), `# Signposts\n\n## Needs\n\n${needs}\n`);
      writeFileSync(resolve(path, 'direct/report.md'), 'report\n');
      writeFileSync(resolve(path, 'direct/shot.png'), 'png-bytes');
      return path;
    };
    const pending: string = writeChart('needs-pending', '- N1 pending: thing');
    const late: string = writeChart('needs-late', '- N2 LATE: thing');
    const supplied: string = writeChart('needs-supplied', '- N1 thing. Status: supplied 2026-12-12');
    const none: string = writeChart('needs-none', '- none');
    const fenced: string = writeChart('needs-fenced', '```\n- N1 pending: thing\n```');
    const dry: Result = await cli(f, ['prune', f.repo]);
    expect(dry.code, dry.stderr).toBe(0);
    expect(dry.stdout).not.toContain('needs-pending');
    expect(dry.stdout).not.toContain('needs-late');
    expect(dry.stdout).toContain('needs-supplied');
    expect((await cli(f, ['pause'])).code).toBe(0);
    const applied: Result = await cli(f, ['prune', f.repo, '--apply']);
    expect(applied.code, applied.stderr).toBe(0);
    for (const kept of [pending, late]) {
      expect(existsSync(resolve(kept, 'CHART.md'))).toBe(true);
      expect(existsSync(resolve(kept, 'direct/shot.png'))).toBe(true);
    }
    expect(existsSync(supplied)).toBe(false);
    expect(existsSync(none)).toBe(false);
    expect(existsSync(fenced)).toBe(false);
  } finally {
    f.clean();
  }
});

test('one-chart-reader: prune protection ignores decoy and fenced waiting steps', async () => {
  const f: Fixture = await fixture();
  try {
    const writeChart = (name: string, body: string): string => {
      const path: string = resolve(f.root, 'issues/chart', name);
      mkdirSync(resolve(path, 'direct'), { recursive: true });
      writeFileSync(resolve(path, 'CHART.md'), body);
      writeFileSync(resolve(path, 'direct/report.md'), 'report\n');
      writeFileSync(resolve(path, 'direct/shot.png'), 'png-bytes');
      return path;
    };
    const step: string = '- Owner: the door. Action: open a later chart.\n';
    const decoyWaiting: string = writeChart(
      'decoy-waiting',
      `# decoy-waiting\n\n## Waiting steps - examples\n${step}\nClosed ${chartDate(61)}\n`,
    );
    const decoyPending: string = writeChart(
      'decoy-pending',
      `# decoy-pending\n\n## Pending steps: done\n${step}\nClosed ${chartDate(61)}\n`,
    );
    const realAfterDecoy: string = writeChart(
      'real-after-decoy',
      `# real-after-decoy\n\n## Waiting steps - examples\n${step}\n## Waiting steps\n${step}\nClosed ${chartDate(61)}\n`,
    );
    const fencedWaiting: string = writeChart(
      'fenced-waiting',
      `# fenced-waiting\n\n## Waiting steps\n\n\`\`\`\n${step}\`\`\`\n\nClosed ${chartDate(61)}\n`,
    );
    const afterH1: string = writeChart(
      'after-h1',
      `# after-h1\n\n## Waiting steps\n\n# Top\n${step}\nClosed ${chartDate(61)}\n`,
    );
    const dry: Result = await cli(f, ['prune', f.repo]);
    expect(dry.code, dry.stderr).toBe(0);
    expect(dry.stdout).toContain('decoy-waiting');
    expect(dry.stdout).not.toContain('real-after-decoy');
    expect((await cli(f, ['pause'])).code).toBe(0);
    const applied: Result = await cli(f, ['prune', f.repo, '--apply']);
    expect(applied.code, applied.stderr).toBe(0);
    expect(existsSync(decoyWaiting)).toBe(false);
    expect(existsSync(decoyPending)).toBe(false);
    expect(existsSync(fencedWaiting)).toBe(false);
    expect(existsSync(afterH1)).toBe(false);
    expect(existsSync(realAfterDecoy)).toBe(true);
    expect(existsSync(resolve(realAfterDecoy, 'direct/shot.png'))).toBe(true);
  } finally {
    f.clean();
  }
});
