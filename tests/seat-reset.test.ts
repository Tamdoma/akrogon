// Implement seat reset criteria 1 to 7 (leaf implement-seat-restart) on a real hc core. Slot A is
// tests/door-agent.ts started through tests/seat-reset.sh under the harness name it emulates, so the
// transcript resolver finds its files and it answers the reset line as that harness did in the charting
// proofs. Every case drives the real `akrogon next`, `akrogon seat` and `akrogon phase` commands; the
// criterion 6 cases write the reset mark a stopped pass leaves behind, then run the next pass.
import { test, expect } from 'bun:test';
import { existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, watch } from 'node:fs';
import { resolve } from 'node:path';
import { z } from 'zod';
import { cli, leaf, WAIT_MS, yaml } from './helpers';
import { hcFixture, setSeat, stopCoresAfterFile, type HcFixture, type Terminal } from './hc-fixture';
import { next } from './setup-fixture';
import { readTimings, type TimingEvent } from '../src/timing';
import { spawnCaptured, type Result, type SpawnResult } from '../src/shell';

stopCoresAfterFile();

type Kind = 'claude' | 'codex' | 'pi' | 'agy';
type Mode = 'switch' | 'noswitch';
const wrapper: string = resolve(import.meta.dir, 'seat-reset.sh');
const resetLine: Record<Kind, string> = { claude: '/clear', agy: '/clear', codex: '/new', pi: '/new' };
// The confirmation bound of the cases that take the same-pane start: the product default is 30 s.
const shortBound: NodeJS.ProcessEnv = { AKROGON_RESET_CONFIRM_MS: '3000' };

const lineSchema = z.union([
  z.object({ input: z.string(), busy: z.boolean(), label: z.string().nullable() }),
  z.object({ turnEnd: z.string(), transcript: z.string() }),
]);
type Line = z.infer<typeof lineSchema>;

const stateSchema = z
  .object({
    phase: z.string(),
    attempts: z.object({ A: z.number(), B: z.number() }),
    lost: z.object({ A: z.number(), B: z.number() }),
    seat: z.object({ A: z.object({ session: z.string(), address: z.string() }).optional() }).passthrough(),
    prompted: z.object({ A: z.object({ turn: z.number(), address: z.string() }).optional() }).passthrough(),
    reset: z
      .object({
        address: z.string(),
        stage: z.string(),
        retired: z.string().nullable(),
        turn: z.number().optional(),
      })
      .optional(),
  })
  .passthrough();
type RawState = z.infer<typeof stateSchema>;

function raw(path: string): RawState {
  return stateSchema.parse(Bun.YAML.parse(readFileSync(resolve(path, 'state.yaml'), 'utf8')));
}

// Rewrites state.yaml with `change` merged in, as a pass that stopped part-way leaves it.
function seed(path: string, change: Record<string, unknown>): void {
  const current = z
    .record(z.string(), z.unknown())
    .parse(Bun.YAML.parse(readFileSync(resolve(path, 'state.yaml'), 'utf8')));
  // akrogon keeps state.yaml read-only, so the file is replaced rather than written in place.
  rmSync(resolve(path, 'state.yaml'));
  yaml(resolve(path, 'state.yaml'), { ...current, ...change });
}

// Points slot A at a door-agent kind, in `switch` (the reset starts a new conversation) or `noswitch`
// (it keeps the old one), and sets the repo's implement mode.
function seatKind(f: HcFixture, kind: Kind, mode: Mode, implement: 'inline' | 'subagents' = 'inline'): void {
  const bin: string = f.core.standin.replace(/standin-(\d+)$/, 'standin-bin-$1');
  rmSync(resolve(bin, kind), { force: true });
  symlinkSync(wrapper, resolve(bin, kind));
  setSeat(f, 'a', kind, mode);
  yaml(resolve(f.root, 'issues/config.yaml'), { checks: { test: 'bun test' }, grounding: 'none', implement });
}

function lines(f: HcFixture, address: string): Line[] {
  const file: string = resolve(f.core.standin, address, 'inputs.jsonl');
  if (!existsSync(file)) return [];
  return readFileSync(file, 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((line: string) => lineSchema.parse(JSON.parse(line)));
}

function inputs(f: HcFixture, address: string): string[] {
  return lines(f, address).flatMap((l: Line) => ('input' in l ? [l.input] : []));
}

const isPlan = (input: string): boolean => input.startsWith('plan-issue build slot=A phase=plan.synthesis');
const isImplement = (input: string): boolean => input.startsWith('implement-issue build slot=A phase=implement');

// The transcript the `nth` turn whose input matches wrote, once that turn has ended (woken by the
// record folder's change events; the timer only bounds it).
function turnEnded(f: HcFixture, address: string, match: (input: string) => boolean, nth: number = 1): Promise<string> {
  const folder: string = resolve(f.core.standin, address);
  mkdirSync(folder, { recursive: true });
  return new Promise<string>((done, fail) => {
    const check = (): void => {
      const all: Line[] = lines(f, address);
      const at: number[] = all.flatMap((l: Line, i: number) => ('input' in l && match(l.input) ? [i] : []));
      if (at.length < nth) return;
      const end: Line | undefined = all.slice(at[nth - 1] + 1).find((l: Line) => 'turnEnd' in l);
      if (end === undefined || !('turnEnd' in end)) return;
      clearTimeout(timer);
      watcher.close();
      done(end.transcript);
    };
    const watcher = watch(folder, () => check());
    const timer = setTimeout(() => {
      watcher.close();
      fail(new Error(`${address} never ended turn ${nth} of the matching input: ${JSON.stringify(lines(f, address))}`));
    }, WAIT_MS);
    check();
  });
}

// Resolves once `address` has received an input that matches, read from its record file.
function received(f: HcFixture, address: string, match: (input: string) => boolean): Promise<void> {
  const folder: string = resolve(f.core.standin, address);
  mkdirSync(folder, { recursive: true });
  return new Promise<void>((done, fail) => {
    const check = (): void => {
      if (!inputs(f, address).some(match)) return;
      clearTimeout(timer);
      watcher.close();
      done();
    };
    const watcher = watch(folder, () => check());
    const timer = setTimeout(() => {
      watcher.close();
      fail(new Error(`${address} never received the input: ${JSON.stringify(lines(f, address))}`));
    }, WAIT_MS);
    check();
  });
}

async function seatsA(f: HcFixture, slug: string, all: boolean): Promise<Terminal[]> {
  return f.core.terminals({ 'akrogon.leaf': slug, 'akrogon.seat': 'a' }, all);
}

function rows(f: HcFixture, slug: string): TimingEvent[] {
  return readTimings(f.root).filter((e: TimingEvent) => 'slug' in e && e.slug === slug);
}

function implementPrompts(f: HcFixture, slug: string): Extract<TimingEvent, { kind: 'prompt' }>[] {
  return rows(f, slug).flatMap((e: TimingEvent): Extract<TimingEvent, { kind: 'prompt' }>[] =>
    e.kind === 'prompt' && e.phase === 'implement' && e.slot === 'A' ? [e] : [],
  );
}

function lostRows(f: HcFixture, slug: string): TimingEvent[] {
  return rows(f, slug).filter((e: TimingEvent) => e.kind === 'seat_lost');
}

function phase(f: HcFixture, args: string[], env: NodeJS.ProcessEnv = {}): Promise<Result> {
  return cli(f, ['phase', 'build', ...args], f.root, { ...f.env, ...env });
}

// A planning seat for leaf `build` started by dispatch, its plan turn ended: the leaf path, A's
// address and the transcript the plan turn wrote.
async function planned(
  f: HcFixture,
  kind: Kind,
  mode: Mode,
  implement: 'inline' | 'subagents' = 'inline',
): Promise<{ path: string; a: string; plan: string }> {
  seatKind(f, kind, mode, implement);
  const path: string = leaf(f, 'build', 'plan.synthesis');
  const started: Result = await next(f, ['build']);
  expect(started.code).toBe(0);
  const live: Terminal[] = await seatsA(f, 'build', false);
  expect(live).toHaveLength(1);
  const a: string = live[0].address;
  const plan: string = await turnEnded(f, a, isPlan);
  await f.core.waitFor(a, (t: Terminal) => t.status?.state === 'idle');
  return { path, a, plan };
}

// The leaf after the reset path finished: one live A, no reset mark, no charge and no seat_lost row.
async function settled(f: HcFixture, path: string): Promise<Terminal> {
  const live: Terminal[] = await seatsA(f, 'build', false);
  expect(live).toHaveLength(1);
  const state: RawState = raw(path);
  expect(state.reset).toBeUndefined();
  expect(state.attempts).toEqual({ A: 0, B: 0 });
  expect(state.lost).toEqual({ A: 0, B: 0 });
  expect(lostRows(f, 'build')).toEqual([]);
  return live[0];
}

for (const kind of ['claude', 'pi', 'agy'] as const)
  test(`criterion 1 and 7: ${kind} A is reset in place and its implement prompt rows name the post-reset session`, async () => {
    const f: HcFixture = await hcFixture();
    try {
      const { path, a, plan } = await planned(f, kind, 'switch');
      expect((await phase(f, ['implement', '--slot', 'A'])).code).toBe(0);
      const implement: string = await turnEnded(f, a, isImplement);
      const got: string[] = inputs(f, a);
      expect(got).toHaveLength(3);
      expect(isPlan(got[0])).toBe(true);
      expect(got[1]).toBe(resetLine[kind]);
      expect(isImplement(got[2])).toBe(true);
      expect((await settled(f, path)).address).toBe(a);
      expect(implement).not.toBe(plan);
      expect(implementPrompts(f, 'build').map((e) => e.session)).toEqual([implement]);
      // A later re-prompt in the same phase (A ended its turn without reporting) goes to the current
      // session under today's silent-stop rule, and its row names that session too.
      await f.core.waitFor(a, (t: Terminal) => t.status?.state === 'idle');
      expect((await next(f, ['build'])).code).toBe(0);
      expect(await turnEnded(f, a, isImplement, 2)).toBe(implement);
      expect(inputs(f, a).filter((input: string) => input === resetLine[kind])).toHaveLength(1);
      expect(raw(path).attempts.A).toBe(1);
      expect(implementPrompts(f, 'build').map((e) => e.session)).toEqual([implement, implement]);
    } finally {
      await f.clean();
    }
  });

test('criterion 5 and 7: codex A, with no in-place confirmation, is reopened in its tab with the implement prompt once', async () => {
  const f: HcFixture = await hcFixture();
  try {
    const { path, a, plan } = await planned(f, 'codex', 'switch');
    const tab: string | undefined = (await f.core.get(a)).labels['herdr.tab'];
    expect((await phase(f, ['implement', '--slot', 'A'])).code).toBe(0);
    const fresh: Terminal = await settled(f, path);
    expect(fresh.address).not.toBe(a);
    expect(fresh.labels['herdr.tab']).toBe(z.string().parse(tab));
    expect(inputs(f, a).filter((input: string) => !isPlan(input))).toEqual([]);
    const implement: string = await turnEnded(f, fresh.address, isImplement);
    expect(inputs(f, fresh.address)).toHaveLength(1);
    expect(implement).not.toBe(plan);
    expect(implementPrompts(f, 'build').map((e) => e.session)).toEqual([implement]);
    expect(raw(path).seat.A?.address).toBe(fresh.address);
  } finally {
    await f.clean();
  }
});

test('criterion 5: an unconfirmed claude reset reopens A in its tab with the implement prompt once and no charge', async () => {
  const f: HcFixture = await hcFixture();
  try {
    const { path, a, plan } = await planned(f, 'claude', 'noswitch');
    const tab: string | undefined = (await f.core.get(a)).labels['herdr.tab'];
    expect((await phase(f, ['implement', '--slot', 'A'], shortBound)).code).toBe(0);
    const fresh: Terminal = await settled(f, path);
    expect(fresh.address).not.toBe(a);
    expect(fresh.labels['herdr.tab']).toBe(z.string().parse(tab));
    expect(inputs(f, a).filter((input: string) => !isPlan(input))).toEqual(['/clear']);
    const implement: string = await turnEnded(f, fresh.address, isImplement);
    expect(inputs(f, fresh.address)).toHaveLength(1);
    expect(implement).not.toBe(plan);
    expect(implementPrompts(f, 'build').map((e) => e.session)).toEqual([implement]);
  } finally {
    await f.clean();
  }
});

test('criterion 2: a move committed while A works sends no reset until its turn ends', async () => {
  const f: HcFixture = await hcFixture();
  try {
    seatKind(f, 'claude', 'switch');
    const path: string = leaf(f, 'build', 'plan.synthesis');
    expect((await cli(f, ['seat', 'build', 'A', '--task', 'hold plan'], f.root, f.env)).code).toBe(0);
    const a: string = (await seatsA(f, 'build', false))[0].address;
    await f.core.waitFor(a, (t: Terminal) => t.status?.state === 'working');
    // The move's own wake runs while A still works.
    expect((await phase(f, ['implement', '--slot', 'A'])).code).toBe(0);
    expect((await next(f, ['build'])).code).toBe(0);
    expect(inputs(f, a)).toEqual(['hold plan']);
    expect(raw(path).reset).toMatchObject({ address: a, stage: 'due' });
    const release: SpawnResult = await spawnCaptured([
      'sh',
      '-c',
      `printf 'go\\n' > '${resolve(f.core.standin, a, 'release')}'`,
    ]);
    expect(release.code).toBe(0);
    await turnEnded(f, a, (input: string) => input === 'hold plan');
    await f.core.waitFor(a, (t: Terminal) => t.status?.state === 'idle');
    expect((await next(f, ['build'])).code).toBe(0);
    await turnEnded(f, a, isImplement);
    const got: string[] = inputs(f, a);
    expect(got.slice(0, 2)).toEqual(['hold plan', '/clear']);
    expect(got.filter(isImplement)).toHaveLength(1);
    expect((await settled(f, path)).address).toBe(a);
  } finally {
    await f.clean();
  }
});

test('criterion 3: one reset per move, later re-prompts keep the session, and a second move resets again', async () => {
  const f: HcFixture = await hcFixture();
  try {
    const { path, a } = await planned(f, 'claude', 'switch');
    expect((await phase(f, ['implement', '--slot', 'A'])).code).toBe(0);
    const implement: string = await turnEnded(f, a, isImplement);
    for (const nth of [2, 3]) {
      await f.core.waitFor(a, (t: Terminal) => t.status?.state === 'idle');
      expect((await next(f, ['build'])).code).toBe(0);
      expect(await turnEnded(f, a, isImplement, nth)).toBe(implement);
    }
    expect(inputs(f, a).filter((input: string) => input === '/clear')).toHaveLength(1);
    // Today's silent-stop rule still counts the re-prompts and never charges a loss.
    expect(raw(path).attempts.A).toBe(2);
    expect(raw(path).lost.A).toBe(0);
    expect(lostRows(f, 'build')).toEqual([]);
    expect((await phase(f, ['failed', '--reason', 'back to planning', '--slot', 'A'])).code).toBe(0);
    expect((await phase(f, ['plan.synthesis'])).code).toBe(0);
    await turnEnded(f, a, isPlan, 2);
    await f.core.waitFor(a, (t: Terminal) => t.status?.state === 'idle');
    expect((await phase(f, ['implement', '--slot', 'A'])).code).toBe(0);
    await turnEnded(f, a, isImplement, 4);
    expect(inputs(f, a).filter((input: string) => input === '/clear')).toHaveLength(2);
    expect((await seatsA(f, 'build', false)).map((t: Terminal) => t.address)).toEqual([a]);
  } finally {
    await f.clean();
  }
});

test('a subagents repo resets A and delivers the implement prompt into the new session, as every repo now does', async () => {
  const f: HcFixture = await hcFixture();
  try {
    const { path, a, plan } = await planned(f, 'claude', 'switch', 'subagents');
    expect((await phase(f, ['implement', '--slot', 'A'])).code).toBe(0);
    const implement: string = await turnEnded(f, a, isImplement);
    expect(implement).not.toBe(plan);
    const got: string[] = inputs(f, a);
    expect(got).toHaveLength(3);
    expect(isPlan(got[0])).toBe(true);
    expect(got[1]).toBe(resetLine.claude);
    expect(isImplement(got[2])).toBe(true);
    expect((await settled(f, path)).address).toBe(a);
  } finally {
    await f.clean();
  }
});

test('criterion 4: a direct leaf moving to implement in an inline repo sends no reset and replaces no terminal', async () => {
  const f: HcFixture = await hcFixture();
  try {
    seatKind(f, 'claude', 'switch');
    const started = await f.core.hc([
      'run',
      '--bg',
      '--json',
      '--no-parent',
      '--name',
      'door-a',
      '--',
      'env',
      `TMPDIR=${f.home}`,
      'claude',
      '--model',
      'switch',
      'plan task',
    ]);
    expect(started.code).toBe(0);
    const a: string = z.object({ address: z.string() }).parse(JSON.parse(started.stdout)).address;
    await turnEnded(f, a, (input: string) => input === 'plan task');
    await f.core.waitFor(a, (t: Terminal) => t.status?.state === 'idle');
    const path: string = leaf(f, 'build', 'plan.synthesis', {
      direct: true,
      seat: { A: { session: f.core.session, address: a } },
    });
    expect((await phase(f, ['implement', '--slot', 'A'])).code).toBe(0);
    expect((await next(f, ['build'])).code).toBe(0);
    expect(raw(path).reset).toBeUndefined();
    expect(inputs(f, a)).toEqual(['plan task']);
    expect((await f.core.get(a)).state).toBe('live');
    expect(await seatsA(f, 'build', true)).toEqual([]);
  } finally {
    await f.clean();
  }
});

// Criterion 6: each mark below is what a pass leaves when it stops at that point; the next pass
// finishes with one live A, one delivery of the implement prompt and no charge.

test('criterion 6: a pass stopped after the reset keys finishes by the same-pane start', async () => {
  const f: HcFixture = await hcFixture();
  try {
    const { path, a, plan } = await planned(f, 'pi', 'switch');
    expect((await f.core.hc(['keys', a, '/', 'n', 'e', 'w', 'enter'])).code).toBe(0);
    await received(f, a, (input: string) => input === '/new');
    seed(path, { phase: 'implement', prompted: {}, reset: { address: a, stage: 'keys', retired: plan } });
    expect((await next(f, ['build'])).code).toBe(0);
    const fresh: Terminal = await settled(f, path);
    expect(fresh.address).not.toBe(a);
    await turnEnded(f, fresh.address, isImplement);
    expect(inputs(f, fresh.address)).toHaveLength(1);
    expect(inputs(f, a).filter(isImplement)).toEqual([]);
  } finally {
    await f.clean();
  }
});

test('criterion 6: a pass stopped after confirming, before the send, sends the implement prompt once', async () => {
  const f: HcFixture = await hcFixture();
  try {
    const { path, a, plan } = await planned(f, 'pi', 'switch');
    expect((await f.core.hc(['keys', a, '/', 'n', 'e', 'w', 'enter'])).code).toBe(0);
    await received(f, a, (input: string) => input === '/new');
    const turn: number = (await f.core.get(a)).turn;
    seed(path, { phase: 'implement', prompted: {}, reset: { address: a, stage: 'confirmed', retired: plan, turn } });
    expect((await next(f, ['build'])).code).toBe(0);
    const implement: string = await turnEnded(f, a, isImplement);
    expect(inputs(f, a).filter(isImplement)).toHaveLength(1);
    expect((await settled(f, path)).address).toBe(a);
    expect(implement).not.toBe(plan);
    expect(implementPrompts(f, 'build').map((e) => e.session)).toEqual([implement]);
  } finally {
    await f.clean();
  }
});

test('criterion 6: a pass stopped after the send records the delivery and sends nothing again', async () => {
  const f: HcFixture = await hcFixture();
  try {
    const { path, a, plan } = await planned(f, 'pi', 'switch');
    expect((await f.core.hc(['keys', a, '/', 'n', 'e', 'w', 'enter'])).code).toBe(0);
    await received(f, a, (input: string) => input === '/new');
    const turn: number = (await f.core.get(a)).turn;
    const prompt: string = `implement-issue build slot=A phase=implement leaf=${path}`;
    expect((await f.core.hc(['send', a, prompt])).code).toBe(0);
    const implement: string = await turnEnded(f, a, isImplement);
    await f.core.waitFor(a, (t: Terminal) => t.status?.state === 'idle');
    seed(path, { phase: 'implement', prompted: {}, reset: { address: a, stage: 'confirmed', retired: plan, turn } });
    expect((await next(f, ['build'])).code).toBe(0);
    expect(inputs(f, a).filter(isImplement)).toHaveLength(1);
    expect((await settled(f, path)).address).toBe(a);
    expect(raw(path).prompted.A).toEqual({ turn, address: a });
    // The recovered delivery still names the post-reset session (review F1).
    expect(implement).not.toBe(plan);
    expect((await f.core.get(a)).labels['akrogon.transcript']).toBe(implement);
    expect(implementPrompts(f, 'build').map((e) => e.session)).toEqual([implement]);
    // A pass stopped after writing that row, before dropping the mark, adds no second row.
    seed(path, { reset: { address: a, stage: 'confirmed', retired: plan, turn } });
    expect((await next(f, ['build'])).code).toBe(0);
    expect(inputs(f, a).filter(isImplement)).toHaveLength(1);
    expect((await settled(f, path)).address).toBe(a);
    expect(implementPrompts(f, 'build').map((e) => e.session)).toEqual([implement]);
    // A turn count that has not moved yet (A still in its implement turn) is no proof of a missing send:
    // the prompt in A's post-reset transcript is.
    const now: number = (await f.core.get(a)).turn;
    seed(path, { prompted: {}, reset: { address: a, stage: 'confirmed', retired: plan, turn: now } });
    expect((await next(f, ['build'])).code).toBe(0);
    expect(inputs(f, a).filter(isImplement)).toHaveLength(1);
    expect((await settled(f, path)).address).toBe(a);
    expect(implementPrompts(f, 'build').map((e) => e.session)).toEqual([implement]);
  } finally {
    await f.clean();
  }
});

for (const gone of [false, true])
  test(`criterion 6: a pass stopped inside the same-pane start finishes it (old A ${gone ? 'removed' : 'still live'})`, async () => {
    const f: HcFixture = await hcFixture();
    try {
      const { path, a, plan } = await planned(f, 'claude', 'switch');
      if (gone) {
        expect((await f.core.hc(['kill', a])).code).toBe(0);
        expect((await f.core.hc(['rm', a])).code).toBe(0);
      }
      seed(path, { phase: 'implement', prompted: {}, reset: { address: a, stage: 'fallback', retired: plan } });
      expect((await next(f, ['build'])).code).toBe(0);
      const fresh: Terminal = await settled(f, path);
      expect(fresh.address).not.toBe(a);
      await turnEnded(f, fresh.address, isImplement);
      expect(inputs(f, fresh.address)).toHaveLength(1);
      expect(inputs(f, a).filter(isImplement)).toEqual([]);
    } finally {
      await f.clean();
    }
  });

// Review F2: the same-pane start stopped after launching the replacement, before its seat record was
// saved (`old`) or after that save, before its first-task proof (`new`).
for (const saved of ['old', 'new'] as const)
  test(`criterion 6: a pass stopped after the same-pane start launched A keeps that A (${saved} seat record)`, async () => {
    const f: HcFixture = await hcFixture();
    try {
      const { path, a, plan } = await planned(f, 'codex', 'switch');
      const ref = raw(path).seat.A;
      expect((await f.core.hc(['kill', a])).code).toBe(0);
      expect((await f.core.hc(['rm', a])).code).toBe(0);
      seed(path, { phase: 'implement', prompted: {} });
      const prompt: string = `implement-issue build slot=A phase=implement leaf=${path}`;
      expect((await cli(f, ['seat', 'build', 'A', '--task', prompt], f.root, f.env)).code).toBe(0);
      const fresh: string = z.string().parse(raw(path).seat.A?.address);
      const implement: string = await turnEnded(f, fresh, isImplement);
      await f.core.waitFor(fresh, (t: Terminal) => t.status?.state === 'idle');
      seed(path, {
        ...(saved === 'old' ? { seat: { ...raw(path).seat, A: ref } } : {}),
        prompted: {},
        reset: { address: a, stage: 'fallback', retired: plan },
      });
      expect((await next(f, ['build'])).code).toBe(0);
      expect((await settled(f, path)).address).toBe(fresh);
      expect(raw(path).seat.A?.address).toBe(fresh);
      expect(inputs(f, fresh).filter(isImplement)).toHaveLength(1);
      expect(implementPrompts(f, 'build').map((e) => e.session)).toEqual([implement]);
    } finally {
      await f.clean();
    }
  });

// Review F2 (agy): agy gets its first task by a send after launch, so a pass stopped after launching and
// recording the replacement, before that send, leaves an idle agy A at turn 0 with no task.
test('criterion 6: a pass stopped before the launched agy A got its first task sends it once', async () => {
  const f: HcFixture = await hcFixture();
  try {
    const { path, a, plan } = await planned(f, 'agy', 'switch');
    const own: Record<string, string> = (await f.core.get(a)).labels;
    expect((await f.core.hc(['kill', a])).code).toBe(0);
    expect((await f.core.hc(['rm', a])).code).toBe(0);
    const labels: string[] = [
      'akrogon',
      'akrogon.repo',
      'akrogon.leaf',
      'akrogon.seat',
      'herdr.space',
      'herdr.tab',
    ].flatMap((key: string) => ['--label', `${key}=${z.string().parse(own[key])}`]);
    const started = await f.core.hc([
      'run',
      '--bg',
      '--json',
      '--no-parent',
      '--cwd',
      z.string().parse(raw(path).worktree),
      ...labels,
      '--',
      'env',
      `TMPDIR=${f.home}`,
      'agy',
      '--model',
      'switch',
    ]);
    expect(started.code).toBe(0);
    const fresh: string = z.object({ address: z.string() }).parse(JSON.parse(started.stdout)).address;
    await f.core.waitFor(fresh, (t: Terminal) => t.status?.state === 'idle');
    seed(path, {
      phase: 'implement',
      seat: { ...raw(path).seat, A: { session: f.core.session, address: fresh } },
      prompted: {},
      reset: { address: a, stage: 'fallback', retired: plan },
    });
    expect((await next(f, ['build'])).code).toBe(0);
    const implement: string = await turnEnded(f, fresh, isImplement);
    expect(inputs(f, fresh).filter(isImplement)).toHaveLength(1);
    expect((await settled(f, path)).address).toBe(fresh);
    expect(implement).not.toBe(plan);
    expect(implementPrompts(f, 'build').map((e) => e.session)).toEqual([implement]);
  } finally {
    await f.clean();
  }
});

test('criterion 6: a planning terminal that finished before the reset is replaced with no loss charged', async () => {
  const f: HcFixture = await hcFixture();
  try {
    const { path, a } = await planned(f, 'claude', 'switch');
    expect((await f.core.hc(['kill', a])).code).toBe(0);
    await f.core.waitFor(a, (t: Terminal) => t.state === 'finished');
    seed(path, { phase: 'implement', prompted: {}, reset: { address: a, stage: 'due', retired: null } });
    expect((await next(f, ['build'])).code).toBe(0);
    const fresh: Terminal = await settled(f, path);
    expect(fresh.address).not.toBe(a);
    await turnEnded(f, fresh.address, isImplement);
    expect(inputs(f, fresh.address)).toHaveLength(1);
  } finally {
    await f.clean();
  }
});

test('criterion 6: a mark left for a replaced seat is dropped and the current A gets the prompt with no reset', async () => {
  const f: HcFixture = await hcFixture();
  try {
    const { path, a, plan } = await planned(f, 'claude', 'switch');
    seed(path, { phase: 'implement', prompted: {}, reset: { address: 'tgone', stage: 'due', retired: null } });
    expect((await next(f, ['build'])).code).toBe(0);
    expect(await turnEnded(f, a, isImplement)).toBe(plan);
    expect(inputs(f, a).filter((input: string) => input === '/clear')).toEqual([]);
    expect((await settled(f, path)).address).toBe(a);
  } finally {
    await f.clean();
  }
});
