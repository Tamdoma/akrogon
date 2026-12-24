// Criterion 7 (call sequence): the strict fake herdr-app sees exactly the window check and rename
// calls, with the session's app home; the live window behavior is the attended window tier.
import { test, expect } from 'bun:test';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cli, fixture, leaf, verified, yaml, type Fixture } from './helpers';
import { adopt, hcCore, setSeat, type HcCore, type Terminal, stopCoresAfterFile } from './hc-fixture';
import { readState, saveState } from '../src/state';
import { leafSlice } from '../src/scope';
import { spawnCaptured } from '../src/shell';
import { z } from 'zod';

stopCoresAfterFile();

async function setup(slug: string, window: 'open' | 'closed') {
  const f: Fixture = await fixture();
  setSeat(f, 'a', 'fake', 'work');
  const core: HcCore = await hcCore(f, { window });
  const path: string = leaf(f, slug, 'plan.synthesis');
  return { f, core, path };
}

async function teardown(f: Fixture, core: HcCore, slug: string): Promise<void> {
  await core.stop();
  await spawnCaptured(['systemctl', '--user', 'stop', leafSlice({ name: f.repo }, slug, f.home)]);
  f.clean();
}

test('window open: the start checks the window, waits for the pane, then renames the tab to the slug', async () => {
  const { f, core, path } = await setup('hw-open', 'open');
  const stopAdopt: () => void = adopt(core);
  try {
    expect((await cli(f, ['seat', 'hw-open', 'A'], f.root, core.env)).code).toBe(0);
    const tab: string = z.string().parse(readState(path).tab);
    expect(core.appCalls()).toEqual([
      { argv: ['ls'], home: core.appHome, planned: true },
      { argv: ['do', 'tab.rename', '--id', tab, '--name', 'hw-open'], home: core.appHome, planned: true },
    ]);
  } finally {
    stopAdopt();
    await teardown(f, core, 'hw-open');
  }
});

test('window closed: the start returns with labels set and no rename; a later pass with the window open names a failed leaf', async () => {
  const { f, core, path } = await setup('hw-closed', 'closed');
  try {
    expect((await cli(f, ['seat', 'hw-closed', 'A'], f.root, core.env)).code).toBe(0);
    expect(core.appCalls().map((call) => call.argv)).toEqual([['ls']]);
    const seats: Terminal[] = await core.terminals({ 'akrogon.leaf': 'hw-closed' }, false);
    expect(seats.map((t: Terminal) => t.labels['herdr.tab'])).toEqual([z.string().parse(readState(path).tab)]);
    saveState(path, {
      ...readState(path),
      phase: 'failed',
      failure: { cause: 'blocked', phase: 'plan.synthesis', slot: 'A', reason: 'meanwhile' },
    });
    core.setWindow('open');
    expect((await cli(f, ['next', '--resume'], f.root, core.env)).code).toBe(0);
    const tab: string = z.string().parse(readState(path).tab);
    expect(core.appCalls().map((call) => call.argv)).toContainEqual([
      'do',
      'tab.rename',
      '--id',
      tab,
      '--name',
      'hw-closed failed',
    ]);
    expect(core.appCalls().every((call) => call.planned && call.home === core.appHome)).toBe(true);
  } finally {
    await teardown(f, core, 'hw-closed');
  }
});

test('a failed rename leaves the seat running and status shows the tab unnamed', async () => {
  const { f, core } = await setup('hw-fail', 'open');
  core.setWindow('open', 'fail');
  const stopAdopt: () => void = adopt(core);
  try {
    expect((await cli(f, ['seat', 'hw-fail', 'A'], f.root, core.env)).code).toBe(0);
    const seats: Terminal[] = await core.terminals({ 'akrogon.leaf': 'hw-fail' }, false);
    expect(seats.map((t: Terminal) => t.state)).toEqual(['live']);
    const status = await cli(f, ['status', 'hw-fail'], f.root, core.env);
    expect(status.stdout).toContain('tab unnamed');
  } finally {
    stopAdopt();
    await teardown(f, core, 'hw-fail');
  }
});

for (const code of [0, 1])
  test(`slots B and C are stacked beside A, and a column helper exiting ${code} leaves all three running`, async () => {
    const slug: string = `hw-column-${code}`;
    const f: Fixture = await fixture();
    for (const seat of ['a', 'b'] as const) setSeat(f, seat, 'fake', 'work');
    yaml(resolve(f.root, 'issues/config.yaml'), {
      checks: { test: 'bun test' },
      grounding: 'none',
      slots: { c: { harness: 'fake', model: 'attacker-c', effort: 'low' } },
    });
    const core: HcCore = await hcCore(f, { window: 'open' });
    const log: string = resolve(f.home, 'column.log');
    writeFileSync(
      resolve(f.home, 'bin/herdr-consultant-column'),
      `#!/bin/sh\nprintf '%s\\n' "$HC_SESSION $*" >> ${log}\nexit ${code}\n`,
      { mode: 0o755 },
    );
    const path: string = leaf(f, slug, 'implement');
    const stopAdopt: () => void = adopt(core);
    try {
      expect((await cli(f, ['seat', slug, 'A'], f.root, core.env)).code).toBe(0);
      const worktree: string = z.string().parse(readState(path).worktree);
      writeFileSync(resolve(worktree, 'built.txt'), 'built\n');
      for (const argv of [
        ['git', 'add', 'built.txt'],
        ['git', 'commit', '-qm', 'built'],
      ])
        expect((await spawnCaptured(argv, { cwd: worktree })).code).toBe(0);
      await verified(f, slug, 'leaf');
      expect((await cli(f, ['phase', slug, 'check.review', '--slot', 'A'], f.root, core.env)).code).toBe(0);
      expect((await cli(f, ['next', slug], f.root, core.env)).code).toBe(0);
      const { A, B, C } = readState(path).seat;
      expect(readFileSync(log, 'utf8')).toBe(`${core.session} ${A?.address} ${B?.address} ${C?.address}\n`);
      const seats: Terminal[] = await core.terminals({ 'akrogon.leaf': slug }, false);
      expect(seats.map((t: Terminal) => t.state)).toEqual(['live', 'live', 'live']);
    } finally {
      stopAdopt();
      await teardown(f, core, slug);
    }
  });

test('window open but the pane never shows: the start kills what it started and exits non-zero with the address', async () => {
  const { f, core } = await setup('hw-nopane', 'open');
  try {
    // The pane never shows, so the wait is pure cost: a 3 s deadline still brackets the
    // window check, the terminal start and the cleanup the assertion covers.
    const started = await cli(f, ['seat', 'hw-nopane', 'A'], f.root, { ...core.env, AKROGON_PANE_WAIT_MS: '3000' });
    expect(started.code).not.toBe(0);
    const seats: Terminal[] = await core.terminals({ 'akrogon.leaf': 'hw-nopane' });
    expect(seats).toEqual([]);
    expect(core.appCalls().map((call) => call.argv)).toEqual([['ls']]);
    expect(`${started.stdout}\n${started.stderr}`).toMatch(/\bt\d+\b/);
  } finally {
    await teardown(f, core, 'hw-nopane');
  }
});
