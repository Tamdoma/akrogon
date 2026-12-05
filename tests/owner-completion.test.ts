import { test, expect } from 'bun:test';
import {
  existsSync,
  lstatSync,
  mkdtempSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { command, quote, spawnCaptured } from '../src/shell';
import { readState } from '../src/state';
import {
  fixture,
  cli,
  fakeAkrogon,
  procFixture,
  leaf,
  leafTempRoot,
  holding,
  registerTemp,
  yaml,
  type Fixture,
} from './helpers';

function writeLog(path: string, data: string | Buffer): void {
  mkdirSync(resolve(path, '..'), { recursive: true });
  writeFileSync(path, data);
}

// The same listing rule the pack applies: every *.log entry under the root,
// recursive and dotfiles included, non-file entries included.
function logPaths(root: string): string[] {
  return [...new Bun.Glob('**/*.log').scanSync({ cwd: root, dot: true, onlyFiles: false })].sort();
}

function findLogs(root: string): string[] {
  return logPaths(root)
    .map((name) => resolve(root, name))
    .filter((path) => lstatSync(path).isFile());
}

const shims: WeakMap<Fixture, NodeJS.ProcessEnv> = new WeakMap();
function shimEnv(f: Fixture): NodeJS.ProcessEnv {
  let env: NodeJS.ProcessEnv | undefined = shims.get(f);
  if (env === undefined) {
    env = fakeAkrogon(f).env;
    shims.set(f, env);
  }
  return env;
}

async function logBytes(f: Fixture, arg: string): Promise<{ code: number; bytes: Buffer; stderr: string }> {
  const dir: string = registerTemp(mkdtempSync(resolve(tmpdir(), 'close-pack-')));
  const out: string = resolve(dir, 'out');
  const err: string = resolve(dir, 'err');
  const result = await spawnCaptured(['sh', '-c', `akrogon log ${quote(arg)} >${quote(out)} 2>${quote(err)}`], {
    cwd: f.root,
    env: { ...process.env, ...shimEnv(f), HOME: f.home, AKROGON_HOME: f.home },
  });
  return {
    code: result.code,
    bytes: result.code === 0 ? readFileSync(out) : Buffer.alloc(0),
    stderr: readFileSync(err, 'utf8'),
  };
}

async function mergingLeaf(f: Fixture, slug: string, container: string = 'issue'): Promise<string> {
  const worktree: string = resolve(f.home, 'wt', slug);
  await command(['git', 'worktree', 'add', '-b', slug, worktree, 'origin/main'], f.root);
  leaf(f, slug, 'merge', { ...holding(f), worktree }, container);
  return realpathSync(worktree);
}

const IGNORE_LINES: readonly string[] = [
  'issues/open/**/*.log',
  'issues/parked/**/*.log',
  'issues/chart/*/direct/**/*.log',
];

test('run-check accepts an open owner with a closed namesake', async () => {
  const f: Fixture = await fixture();
  try {
    const open: string = leaf(f, 'fresh', 'implement');
    mkdirSync(resolve(f.root, 'issues/closed/issue/old'), { recursive: true });
    const result = await cli(f, ['run-check', '--leaf', open, '--', 'echo', 'fresh-output']);
    expect(result.code, result.stderr).toBe(0);
    expect(readdirSync(resolve(open, 'implementation')).some((name) => name.endsWith('.log'))).toBe(true);
  } finally {
    f.clean();
  }
});

test('completion keeps only md, yaml, tracked files and .lock, removing nested repos and symlinks whole', async () => {
  const f: Fixture = await fixture();
  try {
    const dir: string = leaf(f, 'done', 'merge', holding(f), 'issue');
    const owner: string = resolve(f.root, 'issues/open/issue');
    writeLog(resolve(dir, 'implementation/check-a-1.log'), 'alpha\n');
    writeLog(resolve(dir, 'implementation/nested/.deep/check-b-1.log'), Buffer.from([0, 13, 255]));
    writeFileSync(resolve(dir, 'implementation/report.md'), 'the screenshot showed the board green\n');
    writeFileSync(resolve(dir, 'implementation/shot.png'), Buffer.from([137, 80, 78, 71]));
    writeFileSync(resolve(dir, 'implementation/bundle.zip'), Buffer.from([80, 75, 3, 4]));
    writeFileSync(resolve(owner, 'notes.txt'), 'notes\n');
    writeFileSync(resolve(owner, 'notes.yaml'), 'k: v\n');
    writeFileSync(resolve(dir, 'plan.md'), '# plan\n');
    const archiveBytes: Uint8Array = Bun.zstdCompressSync(
      await new Bun.Archive({ 'done/implementation/old.log': 'old\n' }).bytes(),
      { level: 19 },
    );
    writeFileSync(resolve(owner, 'evidence.tar.zst'), archiveBytes);
    writeFileSync(resolve(dir, 'tracked.dat'), Buffer.from([1, 2, 3]));
    await command(['git', 'add', 'issues/open/issue/evidence.tar.zst', 'issues/open/issue/done/tracked.dat'], f.root);
    const scratch: string = resolve(owner, 'scratch');
    mkdirSync(scratch, { recursive: true });
    await command(['git', 'init', '-b', 'main', scratch]);
    writeFileSync(resolve(scratch, 'notes.md'), 'inside the nested repo\n');
    const workcopy: string = resolve(owner, 'workcopy');
    mkdirSync(workcopy, { recursive: true });
    writeFileSync(resolve(workcopy, '.git'), 'gitdir: /elsewhere\n');
    writeFileSync(resolve(workcopy, 'notes.md'), 'inside the workcopy\n');
    writeFileSync(resolve(f.root, 'outside.png'), 'outside-bytes\n');
    symlinkSync(resolve(f.root, 'outside.png'), resolve(dir, 'linked.png'));
    const result = await cli(f, ['phase', 'done', 'merged']);
    expect(result.code, result.stderr).toBe(0);
    const closed: string = resolve(f.root, 'issues/closed/issue');
    expect(existsSync(resolve(closed, 'done/implementation/shot.png'))).toBe(false);
    expect(existsSync(resolve(closed, 'done/implementation/bundle.zip'))).toBe(false);
    expect(existsSync(resolve(closed, 'done/implementation/check-a-1.log'))).toBe(false);
    expect(existsSync(resolve(closed, 'done/implementation/nested/.deep/check-b-1.log'))).toBe(false);
    expect(existsSync(resolve(closed, 'notes.txt'))).toBe(false);
    expect(existsSync(resolve(closed, 'done/implementation/report.md'))).toBe(true);
    expect(existsSync(resolve(closed, 'notes.yaml'))).toBe(true);
    expect(existsSync(resolve(closed, 'done/plan.md'))).toBe(true);
    expect(existsSync(resolve(closed, 'done/state.yaml'))).toBe(true);
    expect(existsSync(resolve(closed, 'done/tracked.dat'))).toBe(true);
    expect(Buffer.compare(readFileSync(resolve(closed, 'evidence.tar.zst')), archiveBytes)).toBe(0);
    expect(existsSync(resolve(closed, 'scratch'))).toBe(false);
    expect(existsSync(resolve(closed, 'workcopy'))).toBe(false);
    expect(existsSync(resolve(closed, 'done/linked.png'))).toBe(false);
    expect(readFileSync(resolve(f.root, 'outside.png'), 'utf8')).toBe('outside-bytes\n');
    expect(existsSync(resolve(closed, '.lock'))).toBe(true);
    expect(existsSync(resolve(closed, '.closing'))).toBe(false);
    expect(readState(resolve(closed, 'done')).phase).toBe('merged');
  } finally {
    f.clean();
  }
});

test('run-check refuses owner-root holders before running, and same-owner completion inside a capture refuses fast naming the run', async () => {
  const f: Fixture = await fixture();
  try {
    const closing: string = resolve(f.root, 'issues/open/closing');
    const closed: string = resolve(f.root, 'issues/closed/finished');
    mkdirSync(closing, { recursive: true });
    mkdirSync(closed, { recursive: true });
    writeFileSync(resolve(closing, '.closing'), '');
    for (const target of [closing, closed]) {
      const marker: string = resolve(f.home, 'command-ran');
      const result = await cli(f, ['run-check', '--holder', target, '--', 'touch', marker]);
      expect(result.code).not.toBe(0);
      expect(existsSync(marker)).toBe(false);
      expect(findLogs(target)).toEqual([]);
    }
    rmSync(closing, { recursive: true });
    yaml(resolve(f.root, 'issues/config.yaml'), {
      env: ['AKROGON_HOME', 'AKROGON_LEAF_TEMP_ROOT'],
      checks: {},
      grounding: 'none',
    });
    await mergingLeaf(f, 'a-racer', 'racing');
    const owner: string = resolve(f.root, 'issues/open/racing');
    const result = await cli(
      f,
      [
        'run-check',
        '--holder',
        owner,
        '--name',
        'root',
        '--',
        'sh',
        '-c',
        'echo root-output; akrogon phase a-racer merged || echo SELF-REFUSED',
      ],
      f.root,
      { ...shimEnv(f), AKROGON_LEAF_TEMP_ROOT: leafTempRoot(f) },
    );
    expect(result.code, result.stderr).toBe(0);
    expect(result.stderr).toMatch(/check root: 0 \S+\.log/);
    // The enclosing run's own owner is refused fast and stays open.
    expect(result.stderr).toMatch(/inside run-check run [0-9a-f-]{36}/);
    expect(result.stdout).toContain('SELF-REFUSED');
    expect(existsSync(owner)).toBe(true);
    expect(existsSync(resolve(owner, '.closing'))).toBe(false);
    const keptLog: RegExpMatchArray | null = result.stderr.match(/check root: 0 (\S+\.log)/);
    expect(readFileSync(keptLog![1], 'utf8')).toContain('root-output');
    expect((await cli(f, ['next'])).code).toBe(0);
    expect(readFileSync(keptLog![1], 'utf8')).toContain('root-output');
  } finally {
    f.clean();
  }
});

test('completion writes no archive and plain logs do not survive', async () => {
  const f: Fixture = await fixture();
  try {
    const packed: string = leaf(f, 'packed', 'merge', holding(f), 'issue');
    writeLog(resolve(packed, 'implementation/check-a-1.log'), 'alpha\n');
    leaf(f, 'quiet', 'merge', holding(f), 'issue2');
    expect((await cli(f, ['phase', 'packed', 'merged'])).code).toBe(0);
    expect((await cli(f, ['phase', 'quiet', 'merged'])).code).toBe(0);
    const closed: string = resolve(f.root, 'issues/closed/issue');
    expect(existsSync(resolve(closed, 'evidence.tar.zst'))).toBe(false);
    expect(findLogs(closed)).toEqual([]);
    const reread = await logBytes(f, resolve(f.root, 'issues/open/issue/packed/implementation/check-a-1.log'));
    expect(reread.code).not.toBe(0);
    expect(readState(resolve(closed, 'packed')).phase).toBe('merged');
    const noLogs: string = resolve(f.root, 'issues/closed/issue2');
    expect(readdirSync(noLogs)).toContain('quiet');
    expect(existsSync(resolve(noLogs, 'evidence.tar.zst'))).toBe(false);
  } finally {
    f.clean();
  }
});

test('a retried completion deletes the remaining plain logs and keeps a tracked archive readable', async () => {
  const f: Fixture = await fixture();
  try {
    const dir: string = leaf(f, 'union', 'merged', {}, 'issue');
    const owner: string = resolve(f.root, 'issues/open/issue');
    const member: string = 'union/implementation/a.log';
    const bytes: Uint8Array = await new Bun.Archive({ [member]: 'old\n' }).bytes();
    const archiveBytes: Uint8Array = Bun.zstdCompressSync(bytes, { level: 19 });
    writeFileSync(resolve(owner, 'evidence.tar.zst'), archiveBytes);
    await command(['git', 'add', 'issues/open/issue/evidence.tar.zst'], f.root);
    writeFileSync(resolve(owner, '.closing'), '');
    writeLog(resolve(dir, 'implementation/b.log'), 'new\n');
    expect((await cli(f, ['next'])).code).toBe(0);
    const closed: string = resolve(f.root, 'issues/closed/issue');
    expect(Buffer.compare(readFileSync(resolve(closed, 'evidence.tar.zst')), archiveBytes)).toBe(0);
    expect(findLogs(closed)).toEqual([]);
    const first = await logBytes(f, resolve(f.root, 'issues/open/issue/union/implementation/a.log'));
    const second = await logBytes(f, resolve(f.root, 'issues/open/issue/union/implementation/b.log'));
    expect(first.bytes.toString()).toBe('old\n');
    expect(second.code).not.toBe(0);
  } finally {
    f.clean();
  }
});

test('run-check refuses closed and closing owners at start', async () => {
  const f: Fixture = await fixture();
  try {
    // Early refusal: target under issues/closed.
    const done: string = leaf(f, 'done', 'merge', holding(f), 'issue');
    writeLog(resolve(done, 'implementation/x.log'), 'x\n');
    expect((await cli(f, ['phase', 'done', 'merged'])).code).toBe(0);
    const closedTarget: string = resolve(f.root, 'issues/closed/issue/done');
    const refused = await cli(f, ['run-check', '--leaf', closedTarget, '--', 'echo', 'late']);
    expect(refused.code).not.toBe(0);
    expect(refused.stderr).toContain('closed');
    expect(refused.stdout).not.toContain('late');

    // Early refusal: the open owner holds .closing and the command never runs.
    const closing: string = leaf(f, 'closer', 'implement', {}, 'issue2');
    writeFileSync(resolve(f.root, 'issues/open/issue2/.closing'), '');
    const mark: string = resolve(f.home, 'ran-marker');
    const early = await cli(f, ['run-check', '--leaf', closing, '--', 'sh', '-c', `touch ${quote(mark)}`]);
    expect(early.code).not.toBe(0);
    expect(existsSync(mark)).toBe(false);
    expect(existsSync(resolve(closing, 'implementation'))).toBe(false);
    rmSync(resolve(f.root, 'issues/open/issue2'), { recursive: true });

    // A --holder under issues/chart is still accepted.
    const direct: string = resolve(f.root, 'issues/chart/camp/direct');
    mkdirSync(direct, { recursive: true });
    const held = await cli(f, ['run-check', '--holder', direct, '--name', 'd', '--', 'echo', 'direct-ok']);
    expect(held.code).toBe(0);
    expect(readdirSync(direct).some((name) => /^check-d-.+\.log$/.test(name))).toBe(true);
  } finally {
    f.clean();
  }
});

test('sync commits neither a stranded .closing nor an archive temp file but still commits other issue changes', async () => {
  const f: Fixture = await fixture();
  try {
    leaf(f, 'stranded', 'implement', {}, 'issue');
    const owner: string = resolve(f.root, 'issues/open/issue');
    writeFileSync(resolve(owner, '.closing'), '');
    writeFileSync(resolve(owner, 'evidence.tar.zst.tmp'), 'partial');
    writeFileSync(resolve(owner, 'stranded/note.txt'), 'keep me\n');
    expect((await cli(f, ['sync'])).code).toBe(0);
    const tracked: string[] = (await command(['git', 'ls-files', 'issues'], f.root)).split('\n');
    expect(tracked.some((path) => path.endsWith('.closing'))).toBe(false);
    expect(tracked.some((path) => path.endsWith('.tar.zst.tmp'))).toBe(false);
    expect(tracked).toContain('issues/open/issue/stranded/note.txt');
  } finally {
    f.clean();
  }
});

test('init adds the log ignore lines once and sync stages no new plain log afterwards', async () => {
  const f: Fixture = await fixture();
  try {
    expect((await cli(f, ['init'])).code).toBe(0);
    expect((await cli(f, ['init'])).code).toBe(0);
    const ignore: string = readFileSync(resolve(f.root, '.gitignore'), 'utf8');
    for (const line of IGNORE_LINES) expect(ignore.split('\n').filter((item) => item === line)).toHaveLength(1);
    leaf(f, 'noisy', 'implement', {}, 'issue');
    writeLog(resolve(f.root, 'issues/open/issue/noisy/check-run-1.log'), 'plain\n');
    writeLog(resolve(f.root, 'issues/parked/rested/check-old-1.log'), 'parked\n');
    writeLog(resolve(f.root, 'issues/chart/camp/direct/check-d-1.log'), 'chart\n');
    expect((await cli(f, ['sync'])).code).toBe(0);
    const tracked: string[] = (await command(['git', 'ls-files', 'issues'], f.root)).split('\n');
    expect(tracked.some((path) => path.endsWith('.log'))).toBe(false);
    expect(tracked).toContain('issues/open/issue/noisy/state.yaml');
  } finally {
    f.clean();
  }
});
