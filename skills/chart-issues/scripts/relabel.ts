#!/usr/bin/env bun
// Relabels one batch of peer returns before slot A reads any of them:
// `bun relabel.ts <slots-folder> <batch> (<path> <seat> <address> <session>)...`
// Writes the base64 YAML key first, then renames each file to `<batch>-<label>.md`
// in the same folder with one shared mtime, and prints the label paths sorted
// by label. No printed line puts a label beside a seat, address, session or
// original path. Every refusal is checked before the first write.
import { randomInt } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, renameSync, statSync, utimesSync, writeFileSync } from 'node:fs';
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
const remainder: number = rest.length % 4;
if (remainder !== 0) die(`relabel.ts: incomplete group of four arguments for ${rest[rest.length - remainder]}`);
const groups: Entry[] = [];
for (let i: number = 0; i < rest.length; i += 4)
  groups.push({ path: rest[i], seat: rest[i + 1], address: rest[i + 2], session: rest[i + 3] });
const pool: string[] = [...'abcdefghijklmnopqrstuvwxyz'].flatMap((letter) =>
  Array.from({ length: 10 }, (_, digit) => `${letter}${digit}`),
);
if (groups.length > pool.length) die(`relabel.ts: more than ${pool.length} files given at ${groups[pool.length].path}`);

const slots: string = resolve(slotsArg);
const keyPath: string = join(slots, 'keys', `${batch}.b64`);
if (existsSync(keyPath)) die(`relabel.ts: key already exists: ${keyPath}`);

const seen: Set<string> = new Set();
for (const g of groups) {
  const resolved: string = resolve(g.path);
  if (seen.has(resolved)) die(`relabel.ts: same path given twice: ${g.path}`);
  seen.add(resolved);
  if (dirname(resolved) !== slots) die(`relabel.ts: input is not in the slots folder: ${g.path}`);
  const st = statSync(resolved, { throwIfNoEntry: false });
  if (st === undefined) die(`relabel.ts: input does not exist: ${g.path}`);
  if (!st.isFile()) die(`relabel.ts: input is not a file: ${g.path}`);
}

const targetName = (label: string): string => `${batch}-${label}.md`;
const existing: Set<string> = new Set(existsSync(slots) ? readdirSync(slots) : []);
const collision: string | undefined = pool.map(targetName).find((name) => existing.has(name));
if (collision !== undefined) die(`relabel.ts: target already exists: ${join(slots, collision)}`);

const labels: string[] = groups.map(() => pool.splice(randomInt(pool.length), 1)[0]);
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

const targets: string[] = labels.map((label) => join(slots, targetName(label)));
groups.forEach((g, i) => {
  try {
    renameSync(resolve(g.path), targets[i]);
  } catch {
    die(`relabel.ts: rename failed for ${g.path}; key kept at ${keyPath}`);
  }
});
const stamp: Date = new Date();
for (const t of targets) utimesSync(t, stamp, stamp);
for (const target of targets.sort()) process.stdout.write(`${target}\n`);
