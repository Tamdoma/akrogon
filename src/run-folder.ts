// A held run's RAM folder under run_root (#195). The run claims the folder before creating it: a
// `<folder>.claim` file holding the liveness fields of its run record. The run removes the folder
// once its units are empty; `akrogon reclaim-runs`, which the listener starts once per interval,
// removes the folder of every claim `ownLive` reads dead. Nothing without a claim is touched.
import { randomBytes, randomUUID } from 'node:crypto';
import { existsSync, linkSync, mkdirSync, readdirSync, readFileSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { bootId, ownLive, recordSchema, unitsPopulated } from './admission';
import { globalHome, readGlobal } from './config';
import { withLock } from './state';

const claimSchema = recordSchema.pick({
  boot_id: true,
  pid: true,
  start_time: true,
  slice: true,
  unit: true,
  run: true,
});
export type RunClaim = ReturnType<typeof claimSchema.parse>;

const BASE62: string = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
// Five characters: old mkdtemp folders (`run-XXXXXX`) can never take a drawn name.
const drawName = (): string => `run-${[...randomBytes(5)].map((byte: number) => BASE62[byte % 62]).join('')}`;
const CLAIM: RegExp = /^run-[A-Za-z0-9]{5}\.claim$/;

// The claim is linked into place, so it appears whole and an existing claim refuses the name. The
// folder is created only after its claim, so a folder with a claim was never anyone else's.
export function claimRunFolder(root: string, claim: RunClaim, draw: () => string = drawName): string {
  for (;;) {
    const folder: string = resolve(root, draw());
    const temp: string = resolve(root, `.claim-${process.pid}-${randomUUID()}`);
    writeFileSync(temp, JSON.stringify(claim));
    try {
      linkSync(temp, `${folder}.claim`);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'EEXIST') continue;
      throw error;
    } finally {
      unlinkSync(temp);
    }
    try {
      mkdirSync(folder, { mode: 0o700 });
      return folder;
    } catch (error) {
      unlinkSync(`${folder}.claim`);
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
    }
  }
}

// rm first; only a failure that leaves the tree gives directories lacking u+rwx their bits back (top
// down, directories only: a hard link inside may share its mode with a file outside) and retries.
async function removeTree(path: string): Promise<boolean> {
  if ((await Bun.spawn(['rm', '-rf', path], { stdout: 'ignore', stderr: 'ignore' }).exited) === 0) return true;
  if (!existsSync(path)) return true;
  await Bun.spawn(['find', path, '-type', 'd', '!', '-perm', '-u=rwx', '-exec', 'chmod', 'u+rwx', '{}', ';'], {
    stdout: 'ignore',
    stderr: 'inherit',
  }).exited;
  await Bun.spawn(['rm', '-rf', path], { stdout: 'ignore', stderr: 'inherit' }).exited;
  return !existsSync(path);
}

async function dropClaimed(folder: string): Promise<boolean> {
  if (!(await removeTree(folder))) return false;
  rmSync(`${folder}.claim`, { force: true });
  return true;
}

// At run end, after the units' stop: work still draining in either unit keeps the folder for the sweep.
export async function releaseRunFolder(folder: string, claim: RunClaim): Promise<void> {
  if (unitsPopulated(claim)) return;
  if (!(await dropClaimed(folder)))
    process.stderr.write(`${JSON.stringify({ warning: 'run folder left for reclaim-runs', folder })}\n`);
}

const rootsList = (): string => resolve(globalHome(), 'run-roots');

// Append-only, so a sweep never loses a root a run is recording.
export function recordRunRoot(root: string): void {
  const list: string = rootsList();
  if (existsSync(list) && readFileSync(list, 'utf8').split('\n').includes(root)) return;
  writeFileSync(list, `${root}\n`, { flag: 'a' });
}

export async function reclaimRuns(): Promise<void> {
  const list: string = rootsList();
  const configured: string | undefined = readGlobal().run_root;
  const roots: string[] = [
    ...new Set([
      ...(existsSync(list) ? readFileSync(list, 'utf8').split('\n').filter(Boolean) : []),
      ...(configured === undefined ? [] : [configured]),
    ]),
  ].filter((root: string) => existsSync(root));
  const failures: Error[] = [];
  const boot: string = bootId();
  for (const root of roots)
    await withLock(root, async (): Promise<void> => {
      for (const entry of readdirSync(root, { withFileTypes: true })) {
        if (!entry.isFile() || !CLAIM.test(entry.name)) continue;
        const path: string = resolve(root, entry.name);
        const failed = (reason: string): void => {
          failures.push(new Error(JSON.stringify({ claim: path, reason })));
          process.stderr.write(`${JSON.stringify({ claim: path, kept: reason })}\n`);
        };
        let text: string;
        try {
          text = readFileSync(path, 'utf8');
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code === 'ENOENT') continue;
          failed(String(error));
          continue;
        }
        let claim: RunClaim;
        try {
          claim = claimSchema.parse(JSON.parse(text));
        } catch (error) {
          failed(`unreadable claim: ${String(error)}`);
          continue;
        }
        if (ownLive(claim, boot)) continue;
        if (!(await dropClaimed(path.slice(0, -'.claim'.length)))) failed('removal failed');
      }
    });
  if (failures.length > 0) throw new AggregateError(failures, 'reclaim-runs kept claims it could not settle');
}
