// A harden visit drops seat D only when the worktree setup step itself fails. Any other
// error of `allocate` — a failed seat read, a refused .env write — is printed and handled
// as in every other phase: D, its commits and its files stay, and on the pass that would
// start D the start note is taken back so a later pass still starts D. Each case drives
// the real `akrogon next` against a real core (tests/hc-fixture.ts), with an `hc` wrapper
// that fails the nth leaf `terminal.list` read of one pass and a stand-in hook that holds
// D's turn open on a fifo after committing and writing an untracked file.
import { test, expect } from 'bun:test';
import { chmodSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { z } from 'zod';
import { cli, fakeSystemctl, leaf, yaml } from './helpers';
import { hcFixture, stopCoresAfterFile, type HcFixture } from './hc-fixture';
import { readState, saveState, type State } from '../src/state';
import { command, type Result } from '../src/shell';

stopCoresAfterFile();

type Scenario = {
  f: HcFixture;
  aa: string;
  wt: string;
  entry: string;
  env: NodeJS.ProcessEnv;
  flag: string;
  gate: string;
};

async function scenario(f: HcFixture, hold: boolean): Promise<Scenario> {
  const bin = resolve(f.home, 'failbin');
  mkdirSync(bin);
  const flag = resolve(f.home, 'fail-at');
  const count = resolve(f.home, 'fail-count');
  const shim = resolve(import.meta.dir, 'hc-shim.sh');
  writeFileSync(
    resolve(bin, 'hc'),
    `#!/bin/bash
if [ "$1" = connect ] && [ -e ${flag} ]; then
  IFS= read -r line
  if [[ "$line" == *terminal.list* && "$line" == *'"akrogon.leaf":"aa"'* && "$line" != *akrogon.seat* ]]; then
    n=$(( $(cat ${count} 2>/dev/null || echo 0) + 1 )); echo $n > ${count}
    if [ "$n" = "$(cat ${flag})" ]; then echo '{"error":"internal","message":"passing"}' >&2; exit 1; fi
  fi
  { printf '%s\\n' "$line"; cat; } | ${shim} "$@"; exit $?
fi
exec ${shim} "$@"
`,
  );
  chmodSync(resolve(bin, 'hc'), 0o755);
  const env = {
    ...f.env,
    ...fakeSystemctl(f).env,
    FAKE_SYSTEMD_RUN_LOG: resolve(f.home, 'sr.log'),
  } as NodeJS.ProcessEnv;
  env.PATH = `${bin}:${env.PATH}`;
  yaml(resolve(f.root, 'issues/config.yaml'), { checks: { ok: 'true' }, grounding: 'none' });
  await command(['git', 'add', 'issues/config.yaml'], f.root);
  await command(['git', 'commit', '-m', 'checks'], f.root);
  await command(['git', 'push', 'origin', 'HEAD:main'], f.root);
  const aa = leaf(f, 'aa', 'plan.synthesis', {}, 'issue-aa');
  expect((await cli(f, ['next', 'aa'], f.root, env)).code).toBe(0);
  const wt = z.string().parse(readState(aa).worktree);
  writeFileSync(resolve(wt, 'aa-file'), 'aa\n');
  await command(['git', 'add', 'aa-file'], wt);
  await command(['git', 'commit', '-m', 'aa'], wt);
  const entry = await command(['git', 'rev-parse', 'HEAD'], wt);
  for (const t of await f.core.terminals({ akrogon: '1' }, false))
    await f.core.waitFor(t.address, (x) => x.status?.state === 'idle');
  const gate = resolve(f.core.standin, 'gate');
  Bun.spawnSync(['mkfifo', gate]);
  writeFileSync(
    resolve(f.core.standin, 'hook'),
    `#!/bin/sh
case "$2" in harden-issue*) printf 'd\\n' > d-fix; git add d-fix; git commit -qm harden-fix; printf 'u\\n' > d-untracked; ${hold ? `cat ${gate} >/dev/null` : ':'} ;; esac
`,
  );
  chmodSync(resolve(f.core.standin, 'hook'), 0o755);
  return { f, aa, wt, entry, env, flag, gate };
}

async function enterHarden(s: Scenario): Promise<void> {
  const base = readState(s.aa);
  saveState(s.aa, {
    ...base,
    phase: 'harden',
    done: [],
    merge_stamp: '2026-10-19T00:00:00.000Z',
    harden: { entry: s.entry, recipe: { harness: 'fake', model: 'work', effort: 'low' } },
  } as State);
}

const nextAa = (s: Scenario): Promise<Result> => cli(s.f, ['next', 'aa'], s.f.root, s.env);

async function startDAtWork(s: Scenario): Promise<void> {
  await enterHarden(s);
  expect((await nextAa(s)).code).toBe(0);
  const deadline = Date.now() + 20000;
  while (!existsSync(resolve(s.wt, 'd-untracked'))) {
    if (Date.now() > deadline) throw new Error('D never committed');
    await Bun.sleep(100);
  }
}

async function expectDPreserved(s: Scenario): Promise<void> {
  const state = readState(s.aa);
  expect(state.phase).toBe('harden');
  expect(state.harden?.dropped).toBeUndefined();
  expect(state.seat.D).not.toBeUndefined();
  expect((await s.f.core.terminals({ akrogon: '1', 'akrogon.leaf': 'aa', 'akrogon.seat': 'd' }, false)).length).toBe(1);
  expect(await command(['git', 'log', '-1', '--format=%s'], s.wt)).toBe('harden-fix');
  expect(existsSync(resolve(s.wt, 'd-untracked'))).toBe(true);
}

function dPrompts(s: Scenario): number {
  let prompts = 0;
  for (const name of readdirSync(s.f.core.standin)) {
    if (!name.endsWith('.tasks')) continue;
    prompts += readFileSync(resolve(s.f.core.standin, name), 'utf8')
      .split('\n')
      .filter((line) => line.startsWith('harden-issue')).length;
  }
  return prompts;
}

test('criterion 1: a failed seat read inside allocate while D works drops nothing and exits nonzero', async () => {
  const f: HcFixture = await hcFixture();
  try {
    const s: Scenario = await scenario(f, true);
    await startDAtWork(s);
    // The second leaf terminal.list read of the pass is the one inside allocate.
    writeFileSync(s.flag, '2');
    const failed = await nextAa(s);
    expect(failed.code).not.toBe(0);
    expect(failed.stderr).toContain('passing');
    await expectDPreserved(s);
    rmSync(s.flag, { force: true });
    expect((await nextAa(s)).code).toBe(0);
    expect(dPrompts(s)).toBe(1);
  } finally {
    await f.clean();
  }
}, 100000);

test('criterion 2: a refused .env write while D works drops nothing and exits nonzero', async () => {
  const f: HcFixture = await hcFixture();
  try {
    const s: Scenario = await scenario(f, true);
    await startDAtWork(s);
    const ignore = resolve(f.root, '.gitignore');
    const ignoreText = existsSync(ignore) ? readFileSync(ignore, 'utf8') : '';
    expect(ignoreText).toContain('.env');
    writeFileSync(ignore, ignoreText.replace(/^.*\.env.*$/gm, ''));
    const failed = await nextAa(s);
    expect(failed.code).not.toBe(0);
    expect(failed.stderr).toContain('Refusing .env write');
    await expectDPreserved(s);
    writeFileSync(ignore, ignoreText);
    expect((await nextAa(s)).code).toBe(0);
    expect(dPrompts(s)).toBe(1);
  } finally {
    await f.clean();
  }
}, 100000);

test('criterion 3: a failed seat read on the starting pass takes the start note back and a later pass starts D once', async () => {
  const f: HcFixture = await hcFixture();
  try {
    const s: Scenario = await scenario(f, true);
    await enterHarden(s);
    writeFileSync(s.flag, '2');
    const failed = await nextAa(s);
    expect(failed.code).not.toBe(0);
    expect(failed.stderr).toContain('passing');
    const afterFail = readState(s.aa);
    expect(afterFail.phase).toBe('harden');
    expect(afterFail.harden?.started).toBeUndefined();
    expect(afterFail.harden?.dropped).toBeUndefined();
    expect(afterFail.seat.D).toBeUndefined();
    rmSync(s.flag, { force: true });
    expect((await nextAa(s)).code).toBe(0);
    const deadline = Date.now() + 20000;
    while (!existsSync(resolve(s.wt, 'd-untracked'))) {
      if (Date.now() > deadline) throw new Error('D never started');
      await Bun.sleep(100);
    }
    expect(dPrompts(s)).toBe(1);
  } finally {
    await f.clean();
  }
}, 100000);

test('criterion 3: a failed seat read as the leaf enters harden keeps the follow-up exit code and a later pass starts D once', async () => {
  const f: HcFixture = await hcFixture();
  try {
    const s: Scenario = await scenario(f, true);
    const cfg = resolve(f.home, 'config.yaml');
    const g = Bun.YAML.parse(readFileSync(cfg, 'utf8')) as { slots: object };
    yaml(cfg, { ...g, slots: { ...g.slots, d: { harness: 'fake', model: 'work', effort: 'low' } } });
    const base = readState(s.aa);
    saveState(s.aa, { ...base, phase: 'merge', done: [], merge_stamp: '2026-10-19T00:00:00.000Z' } as State);
    // The third leaf terminal.list read of the command is allocate's, on the first harden dispatch.
    writeFileSync(s.flag, '3');
    const failed = await nextAa(s);
    expect(failed.code).toBe(0);
    expect(failed.stderr).toContain('passing');
    const afterFail = readState(s.aa);
    expect(afterFail.phase).toBe('harden');
    expect(afterFail.harden?.started).toBeUndefined();
    expect(afterFail.harden?.dropped).toBeUndefined();
    expect(afterFail.seat.D).toBeUndefined();
    rmSync(s.flag, { force: true });
    expect((await nextAa(s)).code).toBe(0);
    const deadline = Date.now() + 20000;
    while (!existsSync(resolve(s.wt, 'd-untracked'))) {
      if (Date.now() > deadline) throw new Error('D never started');
      await Bun.sleep(100);
    }
    expect(dPrompts(s)).toBe(1);
  } finally {
    await f.clean();
  }
}, 100000);
