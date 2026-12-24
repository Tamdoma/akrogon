// b-only-review criteria 1 and 2: round-0 check.review prompts, waits on and takes the verdict
// from B alone under any legacy `implement` value a repo config still holds. Dispatch runs on the
// real hc core with stand-in seats; the verdict and waits_on cases run against leaf state alone.
import { test, expect } from 'bun:test';
import { resolve } from 'node:path';
import { z } from 'zod';
import { cli, fixture, leaf, yaml, type Fixture } from './helpers';
import { delivered, hcFixture, stopCoresAfterFile, type HcFixture } from './hc-fixture';
import { readState } from '../src/state';
import { type Result } from '../src/shell';

stopCoresAfterFile();

type Implement = 'inline' | 'subagents';

function setImplement(f: Fixture, implement: Implement): void {
  yaml(resolve(f.root, 'issues/config.yaml'), { checks: { test: 'bun test' }, grounding: 'none', implement });
}

const leafJsonSchema = z.looseObject({ slug: z.string(), waits_on: z.array(z.string()) });
const envelopeSchema = z.looseObject({
  repos: z.array(z.looseObject({ name: z.string(), leaves: z.array(leafJsonSchema) })),
});

async function waitsOn(f: Fixture, slug: string): Promise<string[]> {
  const status: Result = await cli(f, ['status', '--json']);
  expect(status.code).toBe(0);
  const leaves = envelopeSchema.parse(JSON.parse(status.stdout)).repos.flatMap((repo) => repo.leaves);
  const found = leaves.find((entry) => entry.slug === slug);
  expect(found).toBeDefined();
  return found!.waits_on;
}

const prompts: Record<Implement, readonly string[]> = { inline: ['b'], subagents: ['b'] };

function setAttacker(f: Fixture): void {
  yaml(resolve(f.root, 'issues/config.yaml'), {
    checks: { test: 'bun test' },
    grounding: 'none',
    slots: { c: { harness: 'fake', model: 'attacker-c', effort: 'low' } },
  });
}

for (const implement of ['inline', 'subagents'] as const)
  test(`round-0 check.review in an implement=${implement} repo prompts seats ${prompts[implement].join(' and ')}`, async () => {
    const f: HcFixture = await hcFixture();
    try {
      setImplement(f, implement);
      const slug: string = `rs-${implement}`;
      const path: string = leaf(f, slug, 'check.review');
      expect((await cli(f, ['next', slug], f.root, f.env)).code).toBe(0);
      const sent: { seat: string; text: string }[] = (await delivered(f, slug))
        .map(({ seat, text }) => ({ seat, text }))
        .sort((x, y) => x.seat.localeCompare(y.seat));
      expect(sent).toEqual(
        prompts[implement].map((seat: string) => ({
          seat,
          text: `check-issue ${slug} slot=${seat.toUpperCase()} phase=check.review leaf=${path}`,
        })),
      );
      expect(Object.keys(readState(path).seat).sort()).toEqual(prompts[implement].map((seat) => seat.toUpperCase()));
    } finally {
      await f.clean();
    }
  });

test("round-0 check.review in a repo holding implement: inline waits on B only and moves on B's verdict alone", async () => {
  const f: Fixture = await fixture();
  try {
    setImplement(f, 'inline');
    const ready: string = leaf(f, 'solo-ready', 'check.review');
    const fix: string = leaf(f, 'solo-fix', 'check.review');
    leaf(f, 'solo-wait', 'check.review');
    expect(await waitsOn(f, 'solo-wait')).toEqual(['B']);
    // A is not a review seat here: its verdict call is refused and records nothing.
    expect((await cli(f, ['phase', 'solo-ready', 'merge', '--slot', 'A', '--verdict', 'fix'])).code).not.toBe(0);
    expect(readState(ready)).toMatchObject({ phase: 'check.review', done: [], verdict: {} });
    const moved: Result = await cli(f, ['phase', 'solo-ready', 'merge', '--slot', 'B', '--verdict', 'ready']);
    expect(moved.code).toBe(0);
    expect(moved.stdout).not.toBe('recorded');
    expect(readState(ready).phase).toBe('merge');
    expect((await cli(f, ['phase', 'solo-fix', 'check.repair', '--slot', 'B', '--verdict', 'fix'])).code).toBe(0);
    expect(readState(fix).phase).toBe('check.repair');
  } finally {
    f.clean();
  }
});

test("a subagents repo's round-0 check.review waits on B alone and moves on B's verdict alone", async () => {
  const f: Fixture = await fixture();
  try {
    setImplement(f, 'subagents');
    const both: string = leaf(f, 'pair', 'check.review');
    expect(await waitsOn(f, 'pair')).toEqual(['B']);
    expect((await cli(f, ['phase', 'pair', 'merge', '--slot', 'A', '--verdict', 'fix'])).code).not.toBe(0);
    expect(readState(both)).toMatchObject({ phase: 'check.review', done: [], verdict: {} });
    const moved: Result = await cli(f, ['phase', 'pair', 'merge', '--slot', 'B', '--verdict', 'ready']);
    expect(moved.code).toBe(0);
    expect(moved.stdout).not.toBe('recorded');
    expect(readState(both).phase).toBe('merge');
  } finally {
    f.clean();
  }
});

test('first check.review with a slot C recipe prompts B and C in one pass, and a reported B is not prompted again', async () => {
  const f: HcFixture = await hcFixture();
  try {
    setAttacker(f);
    const slug: string = 'ac-pair';
    const path: string = leaf(f, slug, 'implement');
    expect((await cli(f, ['phase', slug, 'check.review', '--slot', 'A'], f.root, f.env)).code).toBe(0);
    expect(readState(path).phase).toBe('check.review');
    expect((await cli(f, ['next', slug], f.root, f.env)).code).toBe(0);
    const sent: { seat: string; address: string; text: string }[] = await delivered(f, slug);
    const bTasks: string[] = sent.filter((entry) => entry.seat === 'b').map((entry) => entry.text);
    const cTasks: string[] = sent.filter((entry) => entry.seat === 'c').map((entry) => entry.text);
    expect(new Set(sent.map((entry) => entry.seat))).toEqual(new Set(['b', 'c']));
    expect(bTasks.length).toBeGreaterThan(0);
    expect(cTasks.length).toBeGreaterThan(0);
    for (const text of bTasks) expect(text).toBe(`check-issue ${slug} slot=B phase=check.review leaf=${path}`);
    for (const text of cTasks) expect(text).toBe(`attack-issue ${slug} slot=C phase=check.review leaf=${path}`);
    const terminals = await f.core.terminals({ 'akrogon.leaf': slug }, true);
    const cTerminal = terminals.find((terminal) => terminal.labels['akrogon.seat'] === 'c');
    expect(cTerminal?.name).toEndWith('-c');
    expect(Object.keys(readState(path).seat).sort()).toEqual(['B', 'C']);
    // B reports ready: recorded only, C still owes. A further pass prompts C's side, never B again.
    const bBefore: number = bTasks.length;
    expect((await cli(f, ['phase', slug, 'merge', '--slot', 'B', '--verdict', 'ready'], f.root, f.env)).stdout).toBe(
      'recorded',
    );
    expect(readState(path).phase).toBe('check.review');
    expect((await cli(f, ['next', slug], f.root, f.env)).code).toBe(0);
    const after: { seat: string; text: string }[] = await delivered(f, slug);
    expect(after.filter((entry) => entry.seat === 'b')).toHaveLength(bBefore);
    // The seat verb starts C while the leaf waits for C, and refuses it where no C is owed.
    const started: Result = await cli(f, ['seat', slug, 'C'], f.root, f.env);
    expect(started.code).toBe(0);
    const solo: string = leaf(f, 'ac-solo', 'check.review', { fix_rounds: 1 });
    expect(solo).toBeDefined();
    expect((await cli(f, ['seat', 'ac-solo', 'C'], f.root, f.env)).code).not.toBe(0);
    expect(await f.core.terminals({ 'akrogon.leaf': 'ac-solo', 'akrogon.seat': 'c' }, true)).toEqual([]);
  } finally {
    await f.clean();
  }
});
