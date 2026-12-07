import { test, expect, spyOn } from 'bun:test';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { cli, fakeAkrogon, leaf, storeDir, yaml, type Fixture, verified } from './helpers';
import { readState, saveState, type State } from '../src/state';
import { capacityWaits, readTimings, wakeRows } from '../src/timing';
import { command, quote, type Result } from '../src/shell';
import { delivered, hcFixture, type HcFixture, stopCoresAfterFile } from './hc-fixture';

stopCoresAfterFile();

type Event = { kind: string; slug?: string; [key: string]: unknown };

function timings(f: Fixture): Event[] {
  const path: string = resolve(f.root, 'issues/timings.jsonl');
  if (!existsSync(path)) return [];
  return readFileSync(path, 'utf8')
    .trim()
    .split('\n')
    .filter((line) => line !== '')
    .map((line) => JSON.parse(line) as Event);
}
function leafEvents(f: Fixture, slug: string): Event[] {
  return timings(f).filter((event) => event.slug === slug);
}
function ofKind(events: Event[], kind: string): Event[] {
  return events.filter((event) => event.kind === kind);
}
async function next(f: HcFixture, args: string[]): Promise<Result> {
  return cli(f, ['next', ...args], f.root, f.env);
}
async function phase(f: HcFixture, args: string[]): Promise<Result> {
  return cli(f, ['phase', ...args], f.root, f.env);
}
async function commitFile(f: HcFixture, path: string, name: string): Promise<void> {
  const worktree: string = readState(path).worktree!;
  writeFileSync(resolve(worktree, name), `${name}\n`);
  await command(['git', 'add', name], worktree);
  await command(['git', 'commit', '-m', name], worktree);
}
// Waits until every live seat of the leaf has finished its turn, so the next pass can deliver.
async function idleAll(f: HcFixture, slug: string): Promise<void> {
  for (const seat of await f.core.terminals({ 'akrogon.leaf': slug }, false))
    await f.core.waitFor(seat.address, (t) => t.status?.state === 'idle');
}
function warnings(result: Result): string[] {
  return result.stderr.split('\n').filter((line) => line.includes('timing append failed'));
}

test('visit events: a leaf driven to merged records every visit, prompt, seat_done and batch', async () => {
  const f: HcFixture = await hcFixture();
  try {
    const path: string = leaf(f, 'solo', 'plan.synthesis');
    expect((await next(f, ['solo'])).code).toBe(0);
    await commitFile(f, path, 'app.ts');
    expect((await phase(f, ['solo', 'implement', '--slot', 'A'])).code).toBe(0);
    await idleAll(f, 'solo');
    expect((await next(f, ['solo'])).code).toBe(0);
    await verified(f, 'solo', 'leaf');
    expect((await phase(f, ['solo', 'check.review', '--slot', 'A'])).code).toBe(0);
    await idleAll(f, 'solo');
    expect((await next(f, ['solo'])).code).toBe(0);
    await commitFile(f, path, 'app2.ts');
    expect((await phase(f, ['solo', 'merge', '--slot', 'A', '--verdict', 'fix'])).stdout).toBe('recorded');
    expect((await phase(f, ['solo', 'check.repair', '--slot', 'B', '--verdict', 'fix'])).code).toBe(0);
    await idleAll(f, 'solo');
    expect((await next(f, ['solo'])).code).toBe(0);
    expect((await phase(f, ['solo', 'check.fix', '--slot', 'B', '--pairs', '0'])).code).toBe(0);
    await idleAll(f, 'solo');
    expect((await next(f, ['solo'])).code).toBe(0);
    await verified(f, 'solo', 'leaf');
    expect((await phase(f, ['solo', 'check.review', '--slot', 'A'])).code).toBe(0);
    await idleAll(f, 'solo');
    expect((await next(f, ['solo'])).code).toBe(0);
    expect((await phase(f, ['solo', 'merge', '--slot', 'B', '--verdict', 'ready'])).code).toBe(0);
    await idleAll(f, 'solo');
    expect((await next(f, ['solo'])).code).toBe(0);
    const attempt: string = readState(path).batch!.attempt;
    await verified(f, 'solo', 'merge');
    expect((await phase(f, ['solo', 'merged'])).code).toBe(0);

    const events: Event[] = leafEvents(f, 'solo');
    const startPhases: [string, number][] = ofKind(events, 'visit_start').map((v) => [
      v.phase as string,
      v.visit as number,
    ]);
    expect(startPhases).toContainEqual(['plan.synthesis', 0]);
    expect(startPhases).toContainEqual(['implement', 0]);
    expect(startPhases).toContainEqual(['check.review', 0]);
    expect(startPhases).toContainEqual(['check.repair', 0]);
    expect(startPhases).toContainEqual(['check.fix', 0]);
    expect(startPhases).toContainEqual(['check.review', 1]);
    expect(startPhases).toContainEqual(['merge', 0]);
    expect(startPhases).toContainEqual(['merged', 0]);

    const prompts: Event[] = ofKind(events, 'prompt');
    const delivered: [string, string, number][] = prompts
      .filter((p) => p.outcome === 'delivered')
      .map((p) => [p.slot as string, p.phase as string, p.visit as number]);
    expect(delivered).toContainEqual(['A', 'plan.synthesis', 0]);
    expect(delivered).toContainEqual(['A', 'implement', 0]);
    expect(delivered).toContainEqual(['A', 'check.review', 0]);
    expect(delivered).toContainEqual(['B', 'check.review', 0]);
    expect(delivered).toContainEqual(['B', 'check.repair', 0]);
    expect(delivered).toContainEqual(['A', 'check.fix', 0]);
    expect(delivered).toContainEqual(['B', 'check.review', 1]);
    expect(delivered.filter(([, phase]) => phase === 'merge')).toEqual([]);
    const batchPrompt: Event | undefined = prompts.find((p) => p.attempt === attempt);
    expect(batchPrompt).toBeUndefined();
    // The stand-in harness writes no transcript, so the resolver records null; the kinds tier
    // (tests/e2e/kinds.e2e.ts) covers resolved transcripts of real harnesses.
    expect(prompts.every((p) => Object.hasOwn(p, 'session') && p.session === null)).toBe(true);

    const seatDone: Event[] = ofKind(events, 'seat_done');
    expect(seatDone).toHaveLength(1);
    expect(seatDone[0]).toMatchObject({ slot: 'A', phase: 'check.review', visit: 0 });

    const batches: Event[] = ofKind(events, 'batch');
    expect(batches).toHaveLength(1);
    expect(batches[0]).toMatchObject({ attempt, holder: 'solo' });
    expect(batches[0]).not.toHaveProperty('members');
    expect(typeof batches[0].built_on).toBe('string');
  } finally {
    await f.clean();
  }
});

test('check events: scope, ordering, exit and duration; killed and worker and verify runs', async () => {
  const f: HcFixture = await hcFixture();
  try {
    const path: string = leaf(f, 'chks', 'implement');
    expect((await next(f, ['chks'])).code).toBe(0);
    const worktree: string = readState(path).worktree!;

    const failed: Result = await cli(f, ['run-check', '--name', 'smoke', '--', 'sh', '-c', 'exit 3'], worktree, f.env);
    expect(failed.code).toBe(3);
    const events: Event[] = leafEvents(f, 'chks');
    const smokeStart: Event | undefined = ofKind(events, 'check_start').find((e) => e.name === 'smoke');
    const smokeEnd: Event | undefined = ofKind(events, 'check_end').find((e) => e.name === 'smoke');
    expect(smokeStart).toMatchObject({ scope: 'leaf', name: 'smoke', phase: 'implement' });
    expect(smokeEnd).toMatchObject({ scope: 'leaf', name: 'smoke', exit: 3 });
    expect(smokeEnd?.duration_ms).toBeGreaterThanOrEqual(0);
    expect(smokeEnd?.log).toContain('check-smoke-');
    expect(smokeEnd?.run).toBe(smokeStart?.run);

    await expect(cli(f, ['run-check', '--name', 'hang', '--', 'sleep', '30'], worktree, f.env, 2000)).rejects.toThrow();
    expect(ofKind(leafEvents(f, 'chks'), 'check_start').some((e) => e.name === 'hang')).toBe(true);
    expect(ofKind(leafEvents(f, 'chks'), 'check_end').some((e) => e.name === 'hang')).toBe(false);

    const worker: string = resolve(storeDir(f), 'chks-u1');
    await command(['git', 'worktree', 'add', '--detach', worker, 'HEAD'], f.root);
    const workerRun: Result = await cli(f, ['run-check', '--name', 'wrk', '--', 'true'], worker, f.env);
    expect(workerRun.code).toBe(0);
    const workerStart: Event | undefined = ofKind(leafEvents(f, 'chks'), 'check_start').find((e) => e.name === 'wrk');
    expect(workerStart).toMatchObject({ scope: 'worker', unit: 'u1' });
    await command(['git', 'worktree', 'remove', '--force', worker], f.root);

    yaml(resolve(f.root, 'issues/config.yaml'), {
      env: ['AKROGON_HOME', 'AKROGON_LEAF_TEMP_ROOT'],
      setup: 'mkdir -p node_modules',
      checks: { b: 'true' },
      grounding: 'none',
    });
    writeFileSync(resolve(f.root, '.env'), 'AKROGON_HOME=declared\nAKROGON_LEAF_TEMP_ROOT=declared\n');
    const shim: { env: NodeJS.ProcessEnv } = fakeAkrogon(f);
    const verified: Result = await cli(f, ['verify'], worktree, { ...f.env, ...shim.env });
    expect(verified.code).toBe(0);
    const verifyStart: Event | undefined = ofKind(leafEvents(f, 'chks'), 'check_start').find((e) => e.name === 'b');
    const verifyEnd: Event | undefined = ofKind(leafEvents(f, 'chks'), 'check_end').find((e) => e.name === 'b');
    expect(verifyStart).toMatchObject({ scope: 'leaf', phase: 'implement' });
    expect(verifyEnd).toMatchObject({ scope: 'leaf', exit: 0 });
  } finally {
    await f.clean();
  }
});

test('check events carry the merge attempt id inside a merge attempt', async () => {
  const f: HcFixture = await hcFixture();
  try {
    const path: string = leaf(f, 'att', 'implement');
    expect((await next(f, ['att'])).code).toBe(0);
    const worktree: string = readState(path).worktree!;
    await commitFile(f, path, 'a.ts');
    const head: string = await command(['git', 'rev-parse', 'HEAD'], worktree);
    saveState(path, {
      ...readState(path),
      phase: 'merge',
      merge_stamp: '2026-10-13T00:00:00.000Z',
      batch: {
        attempt: 'att-9',
        built_on: head,
        holder: { base: head, head },
        applied: true,
      },
    });
    const run: Result = await cli(f, ['run-check', '--name', 'm', '--', 'true'], worktree, f.env);
    expect(run.code).toBe(0);
    const events: Event[] = leafEvents(f, 'att');
    const start: Event | undefined = ofKind(events, 'check_start').find((e) => e.name === 'm');
    const end: Event | undefined = ofKind(events, 'check_end').find((e) => e.name === 'm');
    expect(start).toMatchObject({ attempt: 'att-9', phase: 'merge' });
    expect(end).toMatchObject({ attempt: 'att-9' });
  } finally {
    await f.clean();
  }
});

test('waits: pause writes repo_pause on and off; parked, prerequisite and merge waits open and close once', async () => {
  const f: HcFixture = await hcFixture();
  try {
    expect((await cli(f, ['pause'], f.root, f.env)).code).toBe(0);
    expect((await cli(f, ['unpause'], f.root, f.env)).code).toBe(0);
    const pauses: Event[] = ofKind(timings(f), 'repo_pause');
    expect(pauses.map((p) => p.pause)).toEqual(['on', 'off']);
    expect(pauses[0].slug).toBeUndefined();

    leaf(f, 'dep', 'plan.synthesis', {}, 'dep-issue');
    expect((await cli(f, ['park', 'dep-issue'], f.root, f.env)).code).toBe(0);
    expect(ofKind(leafEvents(f, 'dep'), 'wait').map((e) => e.reason)).toEqual(['parked']);

    leaf(f, 'w', 'plan.synthesis', { 'blocked-by': ['dep'] });
    // A picked leaf with a parked dependency is refused like other fatal dep labels; the wait is still recorded.
    expect((await next(f, ['w'])).code).not.toBe(0);
    expect((await next(f, ['w'])).code).not.toBe(0);
    let waits: Event[] = ofKind(leafEvents(f, 'w'), 'wait');
    expect(waits).toHaveLength(1);
    expect(waits[0]).toMatchObject({ reason: 'parked', blocking: 'dep' });

    expect((await cli(f, ['unpark', 'dep-issue'], f.root, f.env)).code).toBe(0);
    expect(ofKind(leafEvents(f, 'dep'), 'wait').map((e) => e.reason)).toEqual(['parked', 'none']);
    expect((await next(f, ['w'])).code).toBe(0);
    expect((await next(f, ['w'])).code).toBe(0);
    waits = ofKind(leafEvents(f, 'w'), 'wait');
    expect(waits.map((e) => e.reason)).toEqual(['parked', 'prerequisite']);
    expect(waits[1].blocking).toBe('dep');

    const m1: string = leaf(f, 'm1', 'plan.synthesis');
    expect((await next(f, ['m1'])).code).toBe(0);
    await commitFile(f, m1, 'm1.ts');
    saveState(m1, {
      ...readState(m1),
      phase: 'merge',
      merge_stamp: '2026-10-13T00:00:00.000Z',
    });
    leaf(f, 'm2', 'merge', { merge_stamp: '2026-10-13T01:00:00.000Z' });
    expect((await next(f, ['m2'])).code).toBe(0);
    expect((await next(f, ['m2'])).code).toBe(0);
    const m2Waits: Event[] = ofKind(leafEvents(f, 'm2'), 'wait');
    expect(m2Waits.filter((e) => e.reason === 'merge_turn')).toHaveLength(1);
    expect(m2Waits[0]).toMatchObject({ reason: 'merge_turn', blocking: 'm1' });
    expect(ofKind(leafEvents(f, 'm1'), 'batch')).toHaveLength(1);
    expect(ofKind(leafEvents(f, 'm1'), 'prompt').filter((p) => p.phase === 'merge')).toHaveLength(0);

    const attempt: string = readState(m1).batch!.attempt;
    await verified(f, 'm1', 'merge');
    expect((await phase(f, ['m1', 'merged'])).code).toBe(0);
    expect(readState(m1).phase).toBe('merged');
    const m2State: State = readState(resolve(f.root, 'issues/open/issue/m2'));
    expect(m2State.phase).toBe('merge');

    // The merged wake claimed m2's turn; m2 holds its own batch with no prompt.
    expect(m2State.batch?.applied).toBe(true);
    const m2All: Event[] = ofKind(leafEvents(f, 'm2'), 'wait');
    expect(m2All.filter((e) => e.blocking === 'm1')).toHaveLength(1);
    expect(m2All.at(-1)).toMatchObject({ reason: 'merge_turn' });
  } finally {
    await f.clean();
  }
});

test('unwritable timings: prompts, checks and moves complete with one warning per append', async () => {
  const f: HcFixture = await hcFixture();
  try {
    mkdirSync(resolve(f.root, 'issues/timings.jsonl'));
    const path: string = leaf(f, 'unw', 'plan.synthesis');
    const dispatched: Result = await next(f, ['unw']);
    expect(dispatched.code).toBe(0);
    expect((await delivered(f, 'unw')).some((p) => p.text.startsWith('plan-issue unw '))).toBe(true);
    expect(warnings(dispatched).length).toBeGreaterThanOrEqual(1);

    await idleAll(f, 'unw');
    const moved: Result = await phase(f, ['unw', 'implement', '--slot', 'A']);
    expect(moved.code).toBe(0);
    expect(moved.stdout).toContain('moved implement');
    // The move runs its own-leaf pass (plan D14), which prompts the idle seat: one warning each for
    // the move's visit_start, the pass's visit_start (the unreadable file reads as empty) and the prompt.
    // The sweep's tool_kill row no longer fails here: kill rows append to their own sibling ledger,
    // which the blocking directory does not shadow.
    expect(warnings(moved)).toHaveLength(3);
    expect((await delivered(f, 'unw')).some((p) => p.text.startsWith('implement-issue unw '))).toBe(true);
    expect(readState(path).phase).toBe('implement');

    const check: Result = await cli(
      f,
      ['run-check', '--leaf', path, '--name', 'c', '--', 'sh', '-c', 'exit 5'],
      f.root,
      f.env,
    );
    expect(check.code).toBe(5);
    expect(warnings(check)).toHaveLength(2);
  } finally {
    await f.clean();
  }
});

test('wait ends when an operator removes a prerequisite and a picked leaf has missing inputs', async () => {
  const f: HcFixture = await hcFixture();
  try {
    leaf(f, 'dep', 'plan.synthesis');
    const path: string = leaf(f, 'waiting', 'plan.synthesis', { 'blocked-by': ['dep'] });
    yaml(resolve(path, 'readiness.yaml'), {
      inputs: [
        {
          kind: 'file',
          name: 'approval.txt',
          holder: f.repo,
          purpose: 'operator approval',
          consumers: ['waiting'],
          steps: 'create approval.txt',
          source: 'operator',
          done: 'file exists',
        },
      ],
      produces: [],
      grants: [],
      retained: [],
      proofs: [],
    });
    expect((await next(f, ['waiting'])).code).toBe(0);
    saveState(path, { ...readState(path), 'blocked-by': [] });
    const blocked: Result = await next(f, ['waiting']);
    expect(blocked.code).toBe(1);
    expect(blocked.stderr).toContain('Leaf inputs are missing');
    expect(ofKind(leafEvents(f, 'waiting'), 'wait').map((event) => event.reason)).toEqual(['prerequisite', 'none']);
  } finally {
    await f.clean();
  }
});

test('repo pause event is persisted before its state lock is released', async () => {
  const f: HcFixture = await hcFixture();
  try {
    writeFileSync(
      resolve(f.home, 'bin/flock'),
      `#!/bin/sh\n/usr/bin/flock "$@"\nstatus=$?\nif [ -f ${quote(resolve(f.root, 'issues/timings.jsonl'))} ]; then\n  cp ${quote(resolve(f.root, 'issues/timings.jsonl'))} "$AKROGON_HOME/timings-at-unlock.jsonl"\nelse\n  : > "$AKROGON_HOME/timings-at-unlock.jsonl"\nfi\nexit "$status"\n`,
      { mode: 0o755 },
    );
    expect((await cli(f, ['pause'], f.root, f.env)).code).toBe(0);
    const snapshot: string = readFileSync(resolve(f.home, 'timings-at-unlock.jsonl'), 'utf8');
    const events: Event[] = snapshot
      .trim()
      .split('\n')
      .filter((line) => line !== '')
      .map((line) => JSON.parse(line) as Event);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ kind: 'repo_pause', repo: f.repo, pause: 'on' });
  } finally {
    await f.clean();
  }
});

function maxActive(f: HcFixture, value: number): void {
  const global = Bun.YAML.parse(readFileSync(resolve(f.home, 'config.yaml'), 'utf8')) as object;
  yaml(resolve(f.home, 'config.yaml'), { ...global, max_active: value });
}

test('capacity waits: a refused dispatch records one capacity wait that closes on dispatch', async () => {
  const f: HcFixture = await hcFixture();
  try {
    leaf(f, 'waiter', 'plan.synthesis');
    leaf(f, 'queued', 'plan.synthesis');
    maxActive(f, 1);
    expect((await next(f, ['waiter'])).code).toBe(0);
    expect((await next(f, ['queued'])).code).toBe(0);
    expect((await next(f, ['queued'])).code).toBe(0);
    expect(readState(resolve(f.root, 'issues/open/issue/queued')).worktree).toBeUndefined();
    expect(ofKind(leafEvents(f, 'queued'), 'wait').map((event) => event.reason)).toEqual(['capacity']);
    maxActive(f, 3);
    expect((await next(f, ['queued'])).code).toBe(0);
    expect(readState(resolve(f.root, 'issues/open/issue/queued')).worktree).toBeDefined();
    expect(ofKind(leafEvents(f, 'queued'), 'wait').map((event) => event.reason)).toEqual(['capacity']);
  } finally {
    await f.clean();
  }
});

const capacityRow = (f: HcFixture, slug: string, ts: string): string =>
  JSON.stringify({ kind: 'wait', slug, reason: 'capacity', ts, repo: f.repo }) + '\n';

test('capacity waits: the wake reads each row by its decoded slug and a bad row hides only its own leaf', async () => {
  const f: HcFixture = await hcFixture();
  try {
    leaf(f, 'held', 'plan.synthesis');
    maxActive(f, 1);
    expect((await next(f, ['held'])).code).toBe(0);
    const amber: string = leaf(f, 'amber', 'plan.synthesis');
    const child: string = leaf(f, 'child-amber', 'plan.synthesis');
    const path: string = resolve(f.root, 'issues/timings.jsonl');
    writeFileSync(
      path,
      readFileSync(path, 'utf8') +
        capacityRow(f, 'amber', '2026-11-23T09:00:00.000Z').replace('"slug":"amber"', '"slug": "\\u0061mber"') +
        capacityRow(f, 'child-amber', '2026-11-23T09:00:00.000Z').replace('"capacity"', '"bogus"') +
        '{"kind":"wait","slug":"child-amber",\n',
    );
    maxActive(f, 3);
    const woke: Result = await next(f, ['--wake']);
    expect(woke.code).toBe(0);
    expect(woke.stderr.split('\n').filter((line) => line.includes('timing line skipped'))).toHaveLength(2);
    expect(readState(amber).worktree).toBeDefined();
    expect(readState(child).worktree).toBeUndefined();
  } finally {
    await f.clean();
  }
});

test('capacity waits: a manual seat ends its capacity wait in timings.jsonl and the wake keeps its first visit', async () => {
  const f: HcFixture = await hcFixture();
  try {
    leaf(f, 'held', 'plan.synthesis');
    maxActive(f, 1);
    expect((await next(f, ['held'])).code).toBe(0);
    leaf(f, 'older', 'plan.synthesis');
    leaf(f, 'newer', 'plan.synthesis');
    expect((await next(f, ['older'])).code).toBe(0);
    expect((await next(f, ['newer'])).code).toBe(0);
    maxActive(f, 2);
    expect((await cli(f, ['seat', 'newer', 'A'], f.root, f.env)).code).toBe(0);
    expect([...capacityWaits(readTimings(f.root)).keys()]).toEqual(['older']);
    expect((await next(f, ['--wake'])).code).toBe(0);
    expect(ofKind(leafEvents(f, 'newer'), 'visit_start')).toHaveLength(1);
  } finally {
    await f.clean();
  }
});

test('wake rows: a later read parses only whole lines appended since, and a shorter file is read from the start', () => {
  const root: string = mkdtempSync(resolve(tmpdir(), 'wake-rows-'));
  const warn = spyOn(console, 'warn');
  try {
    const path: string = resolve(root, 'issues/timings.jsonl');
    mkdirSync(resolve(root, 'issues'));
    const row = (slug: string): string =>
      JSON.stringify({ kind: 'wait', slug, reason: 'capacity', ts: '2026-11-23T09:00:00.000Z', repo: 'r' }) + '\n';
    const first: string = row('first');
    const second: string = row('second');
    writeFileSync(path, first + second.slice(0, 10));
    expect(wakeRows(root).map((event) => event.slug)).toEqual(['first']);
    // The kept line is overwritten with bytes that do not parse: only the completed second line is read.
    writeFileSync(path, 'x'.repeat(first.length - 1) + '\n' + second);
    expect(wakeRows(root).map((event) => event.slug)).toEqual(['first', 'second']);
    expect(warn).not.toHaveBeenCalled();
    writeFileSync(path, row('third'));
    expect(wakeRows(root).map((event) => event.slug)).toEqual(['third']);
  } finally {
    warn.mockRestore();
    rmSync(root, { recursive: true, force: true });
  }
});

const wakeWait = (slug: string): string =>
  JSON.stringify({ kind: 'wait', slug, reason: 'capacity', ts: '2026-11-23T09:00:00.000Z', repo: 'r' }) + '\n';

test('wake rows: an unreadable log keeps the held rows and warns with the error; an absent log has none', () => {
  const root: string = mkdtempSync(resolve(tmpdir(), 'wake-rows-'));
  const warn = spyOn(console, 'warn');
  try {
    mkdirSync(resolve(root, 'issues'));
    mkdirSync(resolve(root, 'logs'));
    writeFileSync(resolve(root, 'logs/timings.jsonl'), wakeWait('queued'));
    symlinkSync(resolve(root, 'logs/timings.jsonl'), resolve(root, 'issues/timings.jsonl'));
    expect(wakeRows(root).map((event) => event.slug)).toEqual(['queued']);
    chmodSync(resolve(root, 'logs'), 0o000);
    expect(wakeRows(root).map((event) => event.slug)).toEqual(['queued']);
    expect(String(warn.mock.calls[0]?.[0])).toContain('EACCES');
    chmodSync(resolve(root, 'logs'), 0o755);
    rmSync(resolve(root, 'logs/timings.jsonl'));
    expect(wakeRows(root)).toEqual([]);
  } finally {
    warn.mockRestore();
    chmodSync(resolve(root, 'logs'), 0o755);
    rmSync(root, { recursive: true, force: true });
  }
});

test('wake rows: a log replaced by another file of the same size is read from the start', () => {
  const root: string = mkdtempSync(resolve(tmpdir(), 'wake-rows-'));
  try {
    const path: string = resolve(root, 'issues/timings.jsonl');
    mkdirSync(resolve(root, 'issues'));
    writeFileSync(path, wakeWait('queued'));
    expect(wakeRows(root).map((event) => event.slug)).toEqual(['queued']);
    writeFileSync(resolve(root, 'issues/next.jsonl'), wakeWait('otherx'));
    renameSync(resolve(root, 'issues/next.jsonl'), path);
    expect(wakeRows(root).map((event) => event.slug)).toEqual(['otherx']);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
