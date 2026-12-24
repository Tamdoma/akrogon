// b-only-review criterion 3: a slot B terminal hc reports in `error` during check.review or
// check.repair is ended and started fresh with the same phase prompt once per phase visit, without
// charging a loss; a second error in the same visit fails the leaf with a reason naming the error and
// an attention notice. Real hc core, stand-in seats; `next <slug>` stands in for the listener's wake.
import { test, expect } from 'bun:test';
import { chmodSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { z } from 'zod';
import { cli, leaf, yaml } from './helpers';
import { hcFixture, noticeFiles, stopCoresAfterFile, type HcFixture, type Terminal } from './hc-fixture';
import { readState, type State } from '../src/state';

stopCoresAfterFile();

const BLOCK: string = 'cyber filter refused this turn';

// Each B turn whose phase has no marker yet prints the block on screen, reports hc `error` (hc 0.1.23
// keeps no kind or msg for it) and holds there while the hold file stands, as a provider block
// refusing every turn does. `every` errors every B turn; otherwise only
// the first B turn of each phase errors and later ones run through. A's turns always run through.
function errorB(f: HcFixture, every: boolean): () => void {
  const hold: string = resolve(f.core.standin, 'hold');
  writeFileSync(hold, '');
  const mark: string = every ? '' : `[ -e "$m" ] && exit 0\n: > "$m"\n`;
  writeFileSync(
    resolve(f.core.standin, 'hook'),
    `#!/bin/sh
case "$2" in *slot=B*) ;; *) exit 0 ;; esac
m="${f.core.standin}/errored-$(printf '%s' "$2" | sed 's/.*phase=\\([^ ]*\\).*/\\1/')"
${mark}printf '%s\\n\\033]7501;state=error\\007' '${BLOCK}'
while [ -e '${hold}' ]; do sleep 0.05; done
`,
  );
  chmodSync(resolve(f.core.standin, 'hook'), 0o755);
  return (): void => rmSync(hold, { force: true });
}

async function liveB(f: HcFixture, slug: string): Promise<Terminal[]> {
  return f.core.terminals({ 'akrogon.leaf': slug, 'akrogon.seat': 'b' }, false);
}

async function erroredB(f: HcFixture, path: string): Promise<string> {
  const address: string = z.string().parse(readState(path).seat.B?.address);
  await f.core.waitFor(address, (t: Terminal) => t.status?.state === 'error');
  return address;
}

const prompt = (slug: string, phase: string, path: string): string =>
  `check-issue ${slug} slot=B phase=${phase} leaf=${path}`;

test('an errored B is restarted once with its prompt and no loss; a second error in the visit fails the leaf with a notice', async () => {
  const f: HcFixture = await hcFixture();
  const release: () => void = errorB(f, true);
  try {
    const slug: string = 'be-twice';
    const path: string = leaf(f, slug, 'check.review', { fix_rounds: 1 });
    expect((await cli(f, ['next', slug], f.root, f.env)).code).toBe(0);
    const first: string = await erroredB(f, path);
    expect((await cli(f, ['next', slug], f.root, f.env)).code).toBe(0);
    const restarted: State = readState(path);
    expect(restarted.phase).toBe('check.review');
    expect(restarted.lost).toEqual({ A: 0, B: 0 });
    expect(restarted.attempts).toEqual({ A: 0, B: 0 });
    const second: string = z.string().parse(restarted.seat.B?.address);
    expect(second).not.toBe(first);
    expect((await liveB(f, slug)).map((t: Terminal) => t.address)).toEqual([second]);
    expect(f.core.tasks(second)).toEqual([prompt(slug, 'check.review', path)]);
    expect(await erroredB(f, path)).toBe(second);
    expect((await cli(f, ['next', slug], f.root, f.env)).code).toBe(0);
    const failed: State = readState(path);
    expect(failed.phase).toBe('failed');
    expect(failed.failure?.phase).toBe('check.review');
    expect(failed.failure?.slot).toBe('B');
    expect(failed.failure?.reason).toContain('error');
    expect(failed.failure?.reason).toContain(BLOCK);
    // No third B: the errored second seat is the only B left.
    expect((await liveB(f, slug)).map((t: Terminal) => t.address)).toEqual([second]);
    const notices = noticeFiles(f.core).filter((n) => n.title === `${f.repo}/${slug} failed`);
    expect(notices).toHaveLength(1);
    expect(notices[0].attention).toBe(true);
    expect(notices[0].body).toContain(BLOCK);
  } finally {
    release();
    await f.clean();
  }
});

test('the error restart is counted per phase visit: an error in check.repair after one in check.review restarts again', async () => {
  const f: HcFixture = await hcFixture();
  const release: () => void = errorB(f, false);
  try {
    const slug: string = 'be-visits';
    const path: string = leaf(f, slug, 'check.review', { fix_rounds: 1 });
    expect((await cli(f, ['next', slug], f.root, f.env)).code).toBe(0);
    const reviewFirst: string = await erroredB(f, path);
    expect((await cli(f, ['next', slug], f.root, f.env)).code).toBe(0);
    const reviewSecond: string = z.string().parse(readState(path).seat.B?.address);
    expect(reviewSecond).not.toBe(reviewFirst);
    expect(f.core.tasks(reviewSecond)).toEqual([prompt(slug, 'check.review', path)]);
    await f.core.waitFor(reviewSecond, (t: Terminal) => t.turn >= 1 && t.status?.state === 'idle');
    const moved = await cli(f, ['phase', slug, 'check.repair', '--slot', 'B', '--verdict', 'fix'], f.root, f.env);
    expect(moved.code).toBe(0);
    expect(readState(path).phase).toBe('check.repair');
    // The move dispatches its own leaf once, so the repair prompt goes to the standing B, whose
    // first repair turn errors.
    expect(await erroredB(f, path)).toBe(reviewSecond);
    expect((await cli(f, ['next', slug], f.root, f.env)).code).toBe(0);
    const repaired: State = readState(path);
    expect(repaired.phase).toBe('check.repair');
    expect(repaired.lost).toEqual({ A: 0, B: 0 });
    expect(repaired.attempts).toEqual({ A: 0, B: 0 });
    const repairSecond: string = z.string().parse(repaired.seat.B?.address);
    expect(repairSecond).not.toBe(reviewSecond);
    expect(f.core.tasks(repairSecond)).toEqual([prompt(slug, 'check.repair', path)]);
  } finally {
    release();
    await f.clean();
  }
});

function errorC(f: HcFixture): () => void {
  const hold: string = resolve(f.core.standin, 'hold');
  writeFileSync(hold, '');
  writeFileSync(
    resolve(f.core.standin, 'hook'),
    `#!/bin/sh
case "$2" in *slot=C*) ;; *) exit 0 ;; esac
printf '%s\\n\\033]7501;state=error\\007' '${BLOCK}'
while [ -e '${hold}' ]; do sleep 0.05; done
`,
  );
  chmodSync(resolve(f.core.standin, 'hook'), 0o755);
  return (): void => rmSync(hold, { force: true });
}

function seatCAddress(path: string): string {
  return z.string().parse((readState(path).seat as { C?: { address: string } }).C?.address);
}

test('an errored C is restarted once, then dropped on the second error without failing the leaf', async () => {
  const f: HcFixture = await hcFixture();
  const release: () => void = errorC(f);
  try {
    yaml(resolve(f.root, 'issues/config.yaml'), {
      grounding: 'none',
      checks: { test: 'bun test' },
      slots: { c: { harness: 'fake', model: 'attacker-c', effort: 'low' } },
    });
    const slug: string = 'be-c-drop';
    const path: string = leaf(f, slug, 'implement');
    // The move wakes its own leaf, so C's first errored turn is already standing.
    expect((await cli(f, ['phase', slug, 'check.review', '--slot', 'A'], f.root, f.env)).code).toBe(0);
    const first: string = seatCAddress(path);
    await f.core.waitFor(first, (t: Terminal) => t.status?.state === 'error');
    expect((await cli(f, ['next', slug], f.root, f.env)).code).toBe(0);
    const restarted: State = readState(path);
    expect(restarted.phase).toBe('check.review');
    expect(restarted.done as string[]).not.toContain('C');
    const second: string = seatCAddress(path);
    expect(second).not.toBe(first);
    expect(f.core.tasks(second)).toEqual([`attack-issue ${slug} slot=C phase=check.review leaf=${path}`]);
    await f.core.waitFor(second, (t: Terminal) => t.status?.state === 'error');
    expect((await cli(f, ['next', slug], f.root, f.env)).code).toBe(0);
    const dropped: State = readState(path);
    expect(dropped.phase).toBe('check.review');
    expect(dropped.done as string[]).toContain('C');
    expect(dropped.verdict).not.toHaveProperty('C');
    expect(dropped.failure).toBeUndefined();
    expect((await cli(f, ['phase', slug, 'merge', '--slot', 'B', '--verdict', 'ready'], f.root, f.env)).stdout).toBe(
      'moved merge',
    );
  } finally {
    release();
    await f.clean();
  }
});
