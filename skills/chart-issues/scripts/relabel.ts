#!/usr/bin/env bun
// Relabels one batch of peer returns before slot A reads any of them:
// `bun relabel.ts <slots-folder> <batch> (<path> <seat> <address> <session>)...`
// Writes the base64 YAML key first, then renames each file to `<batch>-<label>.md`
// in the same folder with one shared mtime, and prints the label paths sorted
// by label. No printed line puts a label beside a seat, address, session or
// original path. Every refusal is checked before the first write.
import { randomInt } from 'node:crypto';
import { existsSync, mkdirSync, renameSync, statSync, utimesSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';

type Entry = { path: string; seat: string; address: string; session: string };

function die(message: string): never {
  process.stderr.write(message + '\n');
  process.exit(1);
}

const args: string[] = process.argv.slice(2);
const slotsArg: string | undefined = args[0];
const batch: string | undefined = args[1];
if (slotsArg === undefined || batch === undefined)
  die('usage: relabel.ts <slots-folder> <batch> (<path> <seat> <address> <session>)...');
const rest: string[] = args.slice(2);
if (rest.length % 4 !== 0)
  die(`relabel.ts: argument count after <batch> is not a multiple of four: ${rest[0] ?? '(none)'}`);
const groups: Entry[] = [];
for (let i: number = 0; i < rest.length; i += 4)
  groups.push({ path: rest[i], seat: rest[i + 1], address: rest[i + 2], session: rest[i + 3] });
if (groups.length > 260) die(`relabel.ts: more than 260 files given (${groups.length})`);

const slots: string = resolve(slotsArg);
const keyPath: string = join(slots, 'keys', `${batch}.b64`);
if (existsSync(keyPath)) die(`relabel.ts: key already exists: ${keyPath}`);

const labelFile: RegExp = new RegExp(`^${batch}-[a-z][0-9]\\.md$`);
const seen: Set<string> = new Set();
for (const g of groups) {
  const resolved: string = resolve(g.path);
  if (seen.has(resolved)) die(`relabel.ts: same path given twice: ${g.path}`);
  seen.add(resolved);
  if (dirname(resolved) !== slots) die(`relabel.ts: input is not in the slots folder: ${g.path}`);
  if (labelFile.test(basename(resolved))) die(`relabel.ts: input already carries a label name: ${g.path}`);
  const st = statSync(resolved, { throwIfNoEntry: false });
  if (st === undefined) die(`relabel.ts: input does not exist: ${g.path}`);
  if (!st.isFile()) die(`relabel.ts: input is not a file: ${g.path}`);
}

const letters: string = 'abcdefghijklmnopqrstuvwxyz';
function drawLabel(used: Set<string>): string {
  for (;;) {
    const n: number = randomInt(260);
    const label: string = `${letters[Math.floor(n / 10)]}${n % 10}`;
    if (used.has(label)) continue;
    if (existsSync(join(slots, `${batch}-${label}.md`))) continue;
    used.add(label);
    return label;
  }
}

const used: Set<string> = new Set();
const labels: string[] = groups.map(() => drawLabel(used));
const written: string = new Date().toISOString();
const key: Record<string, { seat: string; address: string; session: string; file: string; written: string }> = {};
groups.forEach((g, i) => {
  key[labels[i]] = { seat: g.seat, address: g.address, session: g.session, file: basename(g.path), written };
});
mkdirSync(join(slots, 'keys'), { recursive: true });
try {
  writeFileSync(keyPath, Buffer.from(Bun.YAML.stringify(key), 'utf8').toString('base64') + '\n', { flag: 'wx' });
} catch (error) {
  if ((error as NodeJS.ErrnoException).code === 'EEXIST') die(`relabel.ts: key already exists: ${keyPath}`);
  throw error;
}

const targets: string[] = groups.map((_, i) => join(slots, `${batch}-${labels[i]}.md`));
groups.forEach((g, i) => {
  try {
    renameSync(resolve(g.path), targets[i]);
  } catch {
    die(`relabel.ts: rename failed for ${g.path}; key kept at ${keyPath}`);
  }
});
const stamp: Date = new Date();
for (const t of targets) utimesSync(t, stamp, stamp);
for (const label of [...labels].sort()) process.stdout.write(`${join(slots, `${batch}-${label}.md`)}\n`);
