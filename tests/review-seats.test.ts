// b-only-review criteria 1 and 2: who the round-0 check.review prompts, waits on and takes the verdict
// from follows the repo's `implement` setting. Dispatch runs on the real hc core with stand-in seats;
// the verdict and waits_on cases run the command against leaf state alone.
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

const prompts: Record<Implement, readonly string[]> = { inline: ['b'], subagents: ['a', 'b'] };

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

test("an inline repo's round-0 check.review waits on B only and moves on B's verdict alone", async () => {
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

test("a subagents repo's round-0 check.review still waits on A and B and moves only once both report", async () => {
  const f: Fixture = await fixture();
  try {
    setImplement(f, 'subagents');
    const both: string = leaf(f, 'pair', 'check.review');
    expect(await waitsOn(f, 'pair')).toEqual(['A', 'B']);
    const first: Result = await cli(f, ['phase', 'pair', 'merge', '--slot', 'B', '--verdict', 'ready']);
    expect(first.code).toBe(0);
    expect(first.stdout).toBe('recorded');
    expect(readState(both).phase).toBe('check.review');
    expect(await waitsOn(f, 'pair')).toEqual(['A']);
    expect((await cli(f, ['phase', 'pair', 'check.repair', '--slot', 'A', '--verdict', 'fix'])).code).toBe(0);
    expect(readState(both).phase).toBe('check.repair');
  } finally {
    f.clean();
  }
});
