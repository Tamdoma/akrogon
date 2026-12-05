import { realpathSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { z } from 'zod';

const captureSchema = z.array(z.strictObject({ owner: z.string(), run: z.string() }));
type Capture = z.infer<typeof captureSchema>[number];
const recordedCaptures: string | undefined = process.env.AKROGON_CAPTURES;
export const captureAncestry: readonly Capture[] =
  recordedCaptures === undefined ? [] : captureSchema.parse(JSON.parse(recordedCaptures));

// The enclosing run-check capture, when the caller sits inside one that owns
// this folder: the owner dir itself, its parent (a --holder <chart>/direct
// capture against the chart folder), or its open/closed/parked sibling moved
// since the run started. The check is env state, so it refuses before the
// folder's own lock wait could deadlock on the caller's held lock.
export function enclosingCapture(folder: string): string | undefined {
  const real = (path: string): string => {
    try {
      return realpathSync(path);
    } catch {
      return resolve(path);
    }
  };
  const f: string = real(folder);
  const sibling = (dir: string): string | undefined => {
    const state: string = basename(dir);
    return ['open', 'closed', 'parked'].includes(state) ? dirname(dir) : undefined;
  };
  const fsib: string | undefined = sibling(dirname(f));
  for (const { owner, run } of captureAncestry.toReversed()) {
    const o: string = real(owner);
    if (o === f || dirname(o) === f) return run;
    if (fsib !== undefined && fsib === sibling(dirname(o)) && basename(f) === basename(o)) return run;
  }
  return undefined;
}
