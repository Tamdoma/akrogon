import { test, expect } from 'bun:test';
import { mkdirSync, mkdtempSync, realpathSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fixture, procRoot, registerTemp, type Fixture } from './helpers';
import { command, spawnCaptured, type SpawnResult } from '../src/shell';

const script: string = resolve(import.meta.dir, '../skills/chart-issues/scripts/door-open.ts');
const entry: string = resolve(import.meta.dir, '../src/akrogon.ts');

async function open(f: Fixture, cwd: string): Promise<SpawnResult> {
  return spawnCaptured([process.execPath, script], {
    cwd,
    env: {
      ...process.env,
      AKROGON_HOME: f.home,
      HOME: f.home,
      HERDR_PANE_ID: '',
      AKROGON_RUN: '',
      AKROGON_PROC_ROOT: procRoot(f),
    },
    timeout: 100_000,
  });
}

// The printed block of one step: from its `step: <name>` line up to the next `step: ` line.
function block(out: string, name: string): string {
  const start: number = out.indexOf(`step: ${name}`);
  expect(start).toBeGreaterThanOrEqual(0);
  const next: number = out.indexOf('\nstep: ', start + 1);
  return out.slice(start, next === -1 ? undefined : next);
}

function chart(f: Fixture, name: string, body: string): void {
  mkdirSync(resolve(f.root, 'issues/chart', name), { recursive: true });
  writeFileSync(resolve(f.root, 'issues/chart', name, 'CHART.md'), body);
}

function seed(f: Fixture, file: string, body: string): void {
  mkdirSync(resolve(f.root, 'issues/seeds'), { recursive: true });
  writeFileSync(
    resolve(f.root, 'issues/seeds', file),
    `# ${file}\n\nSource: acme/project#${Number.parseInt(file)}\nURL: https://github.com/acme/project/issues/1\n\n${body}`,
  );
}

test('open runs every step in order through the leaf entry, keeps going after a failed pull, and times the pull', async () => {
  const f: Fixture = await fixture();
  try {
    const before: number = Date.now();
    const run: SpawnResult = await open(f, f.root);
    const after: number = Date.now();
    expect(run.stderr).not.toContain('error: Module not found');
    expect(run.code).toBe(0);
    const out: string = run.stdout;
    const order: number[] = ['config', 'pull', 'flaky', 'status', 'due', 'seeds'].map((name) =>
      out.indexOf(`step: ${name}`),
    );
    expect(order.every((at) => at >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    for (const name of ['config', 'pull', 'flaky', 'status'])
      expect(block(out, name)).toContain(`$ ${process.execPath} ${entry} ${name}`);
    expect(block(out, 'config')).toMatch(/^exit: 0$/m);
    // The fixture's origin is a local bare repo, so the pull fails and the steps after it still run.
    expect(block(out, 'pull')).toContain('Origin must identify a GitHub repository');
    expect(block(out, 'pull')).toMatch(/^exit: [1-9]\d*$/m);
    expect(block(out, 'flaky')).toMatch(/^exit: 0$/m);
    expect(block(out, 'status')).toMatch(/^exit: 0$/m);
    const stamp: RegExpExecArray | null = /^pull time: (\S+)$/m.exec(out);
    expect(stamp).not.toBeNull();
    const at: number = Date.parse(stamp![1]);
    expect(at).toBeGreaterThanOrEqual(before);
    expect(at).toBeLessThanOrEqual(after);
    expect(stamp!.index).toBeGreaterThan(out.indexOf('step: config'));
    expect(stamp!.index).toBeLessThan(out.indexOf(`$ ${process.execPath} ${entry} pull`));
  } finally {
    f.clean();
  }
}, 120_000);

test('open in an unregistered repo skips and names the registered-only steps', async () => {
  const f: Fixture = await fixture();
  try {
    const loose: string = registerTemp(mkdtempSync(resolve(f.home, 'loose-')));
    await command(['git', 'init', '-b', 'main', loose]);
    const run: SpawnResult = await open(f, loose);
    expect(run.code).toBe(0);
    const out: string = run.stdout;
    for (const name of ['config', 'status']) expect(block(out, name)).toMatch(/^exit: \d+$/m);
    for (const name of ['pull', 'flaky', 'due', 'seeds']) {
      expect(out).toMatch(new RegExp(`^skipped: ${name}\\b`, 'm'));
      expect(out).not.toContain(`$ ${process.execPath} ${entry} ${name}`);
    }
    expect(out).not.toMatch(/^pull time: /m);
  } finally {
    f.clean();
  }
}, 120_000);

test('due checks run each backticked command at the registered root under a timeout and never judge due', async () => {
  const f: Fixture = await fixture();
  try {
    chart(
      f,
      'alpha',
      [
        '# Chart: alpha',
        '',
        '## Waiting steps',
        '',
        "- Owner: the door. Action: one. Due check: `printf 'seen-%s' one; exit 3` prints. Done check: x.",
        '- Owner: the door. Action: two. Due check: read the log by hand. Done check: x.',
        '- Owner: the door. Action: three. Due check: `sleep 60` waits. Done check: x.',
        '',
        '## Done steps',
        '',
        '- none',
        '',
        'Handed off 2026-12-01',
        '',
      ].join('\n'),
    );
    chart(
      f,
      'legacy',
      ['# Chart: legacy', '', '## Pending steps', '', '- Owner: the door. Due check: `pwd` here.', ''].join('\n'),
    );
    const started: number = Date.now();
    const run: SpawnResult = await open(f, f.root);
    expect(Date.now() - started).toBeLessThan(55_000);
    expect(run.code).toBe(0);
    const due: string = block(run.stdout, 'due');
    const one: number = due.indexOf("$ printf 'seen-%s' one; exit 3");
    expect(one).toBeGreaterThanOrEqual(0);
    expect(due.slice(one)).toMatch(/seen-one\s*\nexit: 3$/m);
    expect(due).toMatch(/^unrunnable: alpha: .*read the log by hand/m);
    const slow: string = due.slice(due.indexOf('$ sleep 60'));
    expect(slow).toMatch(/^exit: timeout/m);
    const legacy: string[] = due.slice(due.indexOf('$ pwd')).split('\n');
    expect(legacy[1]).toBe(realpathSync(f.root));
    expect(legacy[2]).toBe('exit: 0');
    expect(due).not.toMatch(/\bnot due\b|\bis due\b/i);
  } finally {
    f.clean();
  }
}, 120_000);

test('seed scan lists full-form decision headings and differently marked ones, ignoring fenced lines', async () => {
  const f: Fixture = await fixture();
  try {
    seed(f, '1-taken.md', 'text\n\n## Operator decision (alice, 2026-12-01) amended\n\nbody\n');
    seed(f, '2-fenced.md', 'text\n\n```md\n## Operator decision (bob, 2026-12-02)\n```\n');
    seed(f, '3-undated.md', 'text\n\n## Operator decision (carol)\n\nbody\n');
    seed(f, '4-plain.md', 'text\n\n## Background\n\nbody\n');
    const run: SpawnResult = await open(f, f.root);
    expect(run.code).toBe(0);
    const seeds: string = block(run.stdout, 'seeds');
    expect(seeds).toMatch(/^decision heading: .*1-taken\.md: ## Operator decision \(alice, 2026-12-01\) amended$/m);
    expect(seeds).toMatch(/^marked differently: .*3-undated\.md: ## Operator decision \(carol\)$/m);
    expect(seeds).not.toContain('2-fenced.md');
    expect(seeds).not.toContain('4-plain.md');
  } finally {
    f.clean();
  }
}, 120_000);

test('one-chart-reader: due checks run only the genuine waiting step', async () => {
  const f: Fixture = await fixture();
  try {
    const due = (token: string): string => `- Owner: the door. Due check: \`printf ${token}\` here. Done check: x.`;
    chart(
      f,
      'alpha',
      [
        '# Chart: alpha',
        '',
        '## Waiting steps - examples',
        '',
        due('decoyexamples'),
        '',
        '## Waiting steps: done',
        '',
        due('decoydone'),
        '',
        '## Provenance (example)',
        '',
        due('decoyprov'),
        '',
        '## Fogbank',
        '',
        due('decoyfog'),
        '',
        '```md',
        '## Waiting steps',
        due('fencedheading'),
        '```',
        '',
        '## Waiting steps',
        '',
        '```',
        due('fencedbullet'),
        '```',
        '',
        due('genuineonly'),
        '',
        '# Top',
        '',
        due('afterh1'),
        '',
      ].join('\n'),
    );
    const run: SpawnResult = await open(f, f.root);
    expect(run.code).toBe(0);
    const dueBlock: string = block(run.stdout, 'due');
    expect(dueBlock).toContain('$ printf genuineonly');
    expect(dueBlock).toContain('genuineonly');
    for (const token of [
      'decoyexamples',
      'decoydone',
      'decoyprov',
      'decoyfog',
      'fencedheading',
      'fencedbullet',
      'afterh1',
    ])
      expect(dueBlock).not.toContain(token);
  } finally {
    f.clean();
  }
}, 120_000);
