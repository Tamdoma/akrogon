import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, type Dirent } from 'node:fs';
import { basename, dirname, relative, resolve, sep } from 'node:path';
import { z } from 'zod';
import { historicalPhaseSchema, phaseSchema, slotSchema, verdictSchema } from './routing';
import { within, withoutKey, type Repo } from './config';
import { command, writeYaml } from './shell';
import { issueFolders } from './park';

const counts = z.object({
  A: z.number().int().nonnegative().default(0),
  B: z.number().int().nonnegative().default(0),
  C: z.number().int().nonnegative().optional(),
  D: z.number().int().nonnegative().optional(),
});

// Slot C's recipe as recorded when a first check.review visit starts (plan D2); absent outside that visit.
const cRecipeSchema = z.strictObject({
  harness: z
    .string()
    .trim()
    .min(1)
    .regex(/^[^'"]*$/),
  model: z
    .string()
    .trim()
    .min(1)
    .regex(/^[^'"]*$/),
  effort: z
    .string()
    .trim()
    .min(1)
    .regex(/^[^'"]*$/),
});

export type CRecipe = z.infer<typeof cRecipeSchema>;

// The one harden visit: the entry head D started from, the recipe snapshot at entry, when the
// start note was written, D's reported head (the permission to take its commits off), and the
// drop and strip reasons. The record stays through merged as the once-per-issue memory.
export const hardenSchema = z.strictObject({
  entry: z.string().min(1),
  recipe: cRecipeSchema,
  started: z.iso.datetime().optional(),
  reported: z.string().min(1).optional(),
  dropped: z.string().min(1).optional(),
  stripped: z.string().min(1).optional(),
});

export type Harden = z.infer<typeof hardenSchema>;
const text = z.string().min(1);

export const failureSchema = z.strictObject({
  cause: z.enum(['blocked', 'attempts']),
  phase: historicalPhaseSchema,
  slot: slotSchema.optional(),
  reason: z.string().trim().min(1),
  delivery: z.string().optional(),
});

export type Failure = z.infer<typeof failureSchema>;

// The herdr-pane shape, still read from state written before hc seats.
const paneDeliveryErrorSchema = z.strictObject({
  command: z.array(z.string()),
  code: z.string(),
  message: z.string(),
  pane: z.string(),
  session: z.string().nullable(),
  at: z.string(),
  offset: z.number().int().nonnegative().optional(),
});

export const seatDeliveryErrorSchema = z.strictObject({
  code: z.enum(['not_confirmed', 'not_started']),
  address: text,
  turn: z.number().int().nonnegative(),
  screen: z.string().optional(),
  status: z.string().nullable().optional(),
  at: z.string(),
});

export type SeatDeliveryError = z.infer<typeof seatDeliveryErrorSchema>;

const deliveryErrorSchema = z.union([seatDeliveryErrorSchema, paneDeliveryErrorSchema]);

export type DeliveryError = z.infer<typeof deliveryErrorSchema>;

export const seatRefSchema = z.strictObject({ session: text, address: text });

export type SeatRef = z.infer<typeof seatRefSchema>;

export const promptedSchema = z.strictObject({ turn: z.number().int().nonnegative(), address: text });

export type Prompted = z.infer<typeof promptedSchema>;

// A string is the herdr agent session recorded before hc seats.
const promptedEntrySchema = z.union([promptedSchema, z.string().min(1)]);

export const sourcePattern = /^([a-zA-Z0-9-]+\/(?!\.{1,2}#)[a-zA-Z0-9._-]+)#([1-9][0-9]*)$/;

// Slot A's session reset after the plan.synthesis to implement move (non-direct leaves):
// the terminal it applies to, how far dispatch got, the planning transcript it retires and, once the
// reset is confirmed, A's turn just before the implement prompt goes in.
export const resetSchema = z.strictObject({
  address: text,
  stage: z.enum(['due', 'keys', 'confirmed', 'fallback']),
  retired: z.string().nullable(),
  turn: z.number().int().nonnegative().optional(),
});

export type Reset = z.infer<typeof resetSchema>;

export const toolSchema = z.strictObject({ name: text, path: text, version: text });

export type Tool = z.infer<typeof toolSchema>;

export const batchSchema = z.strictObject({
  attempt: z.string().min(1),
  started: z.iso.datetime().optional(),
  pressure_start: z
    .strictObject({
      cpu: z.number().int().nonnegative(),
      memory: z.number().int().nonnegative(),
      io: z.number().int().nonnegative(),
      boot_id: z.string(),
    })
    .optional(),
  recorded: z.boolean().optional(),
  built_on: z.string(),
  holder: z.strictObject({ base: z.string(), head: z.string() }),
  tools: z.array(toolSchema).optional(),
  top: z.string().optional(),
  tested_top: z.string().optional(),
  tested_main: z.string().optional(),
  candidate: z.string().optional(),
  // Records written before notice files hold a boolean: true was shown, false was never delivered.
  notified: z
    .preprocess(
      (value) => (value === true ? 'shown' : value === false ? undefined : value),
      z.enum(['pending', 'shown']).optional(),
    )
    .optional(),
  applied: z.boolean(),
  // Absent means seat: records written before command-run merges are B's.
  owner: z.enum(['command', 'seat']).optional(),
  wake: z.enum(['red', 'gate', 'push']).optional(),
  red: z.string().optional(),
  refusal: z.string().optional(),
});

export type Batch = z.infer<typeof batchSchema>;

// Written on the check.repair leaf a command-run merge evicted: why the land run or
// the merge turn moved it, the evicted top, and the evidence a repair seat needs.
export const mergeExitSchema = z.strictObject({
  reason: z.enum(['red', 'gate', 'conflict', 'dirty']),
  top: z.string().optional(),
  run: z.string().optional(),
  refusal: z.string().optional(),
  base: z.string().optional(),
  base_verdict: z.string().optional(),
});

export type MergeExit = z.infer<typeof mergeExitSchema>;

export const broadcastSchema = z.strictObject({
  kind: z.enum(['issue', 'epic']),
  name: text,
  destination: text,
  pushed: text,
  sources: z.array(z.string()),
});

export type Broadcast = z.infer<typeof broadcastSchema>;

export const stateSchema = z
  .strictObject({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    phase: phaseSchema,
    created: z.string(),
    repo: z.string(),
    'blocked-by': z.array(z.string()),
    sources: z.array(z.string().regex(sourcePattern)).optional(),
    busy_since: z
      .object({
        A: z.string().optional(),
        B: z.string().optional(),
        C: z.string().optional(),
        D: z.string().optional(),
      })
      .default({}),
    busy_notified: z
      .object({
        A: z.string().optional(),
        B: z.string().optional(),
        C: z.string().optional(),
        D: z.string().optional(),
      })
      .default({}),
    blocked_notified: z
      .object({
        A: z.string().optional(),
        B: z.string().optional(),
        C: z.string().optional(),
        D: z.string().optional(),
      })
      .default({}),
    attempts: counts.prefault({}),
    lost: counts.prefault({}),
    errored: counts.prefault({}),
    done: z.array(slotSchema).default([]),
    fix_rounds: z.number().int().nonnegative().default(0),
    verdict: z
      .object({
        A: verdictSchema.optional(),
        B: verdictSchema.optional(),
        C: verdictSchema.optional(),
        D: verdictSchema.optional(),
      })
      .default({}),
    tab: z.string().min(1).optional(),
    worktree: z.string().min(1).optional(),
    env_names: z.array(z.string()).default([]),
    env_generation: z.number().int().nonnegative().default(0),
    pane: z
      .object({
        A: z.string().min(1).optional(),
        B: z.string().min(1).optional(),
        C: z.string().min(1).optional(),
        D: z.string().min(1).optional(),
      })
      .default({}),
    seat: z
      .object({
        A: seatRefSchema.optional(),
        B: seatRefSchema.optional(),
        C: seatRefSchema.optional(),
        D: seatRefSchema.optional(),
      })
      .default({}),
    prompted: z
      .object({
        A: promptedEntrySchema.optional(),
        B: promptedEntrySchema.optional(),
        C: promptedEntrySchema.optional(),
        D: promptedEntrySchema.optional(),
      })
      .default({}),
    prompted_at: z
      .object({
        A: z.string().optional(),
        B: z.string().optional(),
        C: z.string().optional(),
        D: z.string().optional(),
      })
      .default({}),
    delivery_error: z
      .object({
        A: deliveryErrorSchema.optional(),
        B: deliveryErrorSchema.optional(),
        C: deliveryErrorSchema.optional(),
        D: deliveryErrorSchema.optional(),
      })
      .default({}),
    c_recipe: cRecipeSchema.optional(),
    harden: hardenSchema.optional(),
    failure: failureSchema.optional(),
    merge_stamp: z.string().optional(),
    merge_exit: mergeExitSchema.optional(),
    batch: batchSchema.optional(),
    broadcast: broadcastSchema.optional(),
    direct: z.boolean().optional(),
    frozen: z.record(z.string(), z.string().nullable()).optional(),
    frozen_cited: z.array(z.string()).optional(),
    reset: resetSchema.optional(),
  })
  .refine((state) => new Set(state.done).size === state.done.length, 'Duplicate done slot');

export type State = z.infer<typeof stateSchema>;

// State written on herdr panes (plan D17): a recorded pane, a string agent session or an old tab id
// holding `:`. No hc or herdr-app call carries its ids.
export function predatesHc(state: State): boolean {
  return (
    Object.values(state.pane).some((pane: string | undefined) => pane !== undefined) ||
    Object.values(state.prompted).some((entry: Prompted | string | undefined) => typeof entry === 'string') ||
    state.tab?.includes(':') === true
  );
}

export function refusePredatesHc(state: State): void {
  if (predatesHc(state)) throw new Error(`state predates hc: ${state.slug} records old herdr pane ids`);
}

// commitMove clears `prompted`, so on a merged leaf only the broadcast dispatch sets prompted.B.
export function broadcastPending(state: State): boolean {
  return state.phase === 'merged' && state.broadcast !== undefined && state.prompted.B === undefined;
}

export type Leaf = { path: string; state: State };

export class RepoMismatchError extends Error {
  constructor(path: string, stored: string, registered: string) {
    super(`Leaf repo mismatch at ${path}: stored key "${stored}", registered key "${registered}"`);
  }
}

export function readState(path: string): State {
  const file: string = resolve(path, 'state.yaml');
  let input: string;
  try {
    input = readFileSync(file, 'utf8');
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    throw new Error(`Cannot read state at ${file}: ${error.message}`, { cause: error });
  }
  let parsed: ReturnType<typeof Bun.YAML.parse>;
  try {
    parsed = Bun.YAML.parse(input);
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    throw new Error(`Invalid state ${file}: ${error.message}`, { cause: error });
  }
  try {
    return stateSchema.parse(withoutKey(parsed, 'debate'));
  } catch (error) {
    if (error instanceof z.ZodError)
      throw new z.ZodRealError([{ code: 'custom', path: [], message: `Invalid state ${file}` }, ...error.issues]);
    throw error;
  }
}

// Read-only so a seat's hand edit fails in its own turn; the rename in writeYaml still replaces it.
export function saveState(path: string, state: State): void {
  const file: string = resolve(path, 'state.yaml');
  writeYaml(file, state);
  chmodSync(file, 0o444);
}

// Schema validation for a caller constructing a state: parsing is state.ts's own job, so modules
// building a first state.yaml go through this instead of touching the schema.
export function parseLeafState(data: unknown): State {
  return stateSchema.parse(data);
}

// Open drafts and existing leaves at depth two: a direct leaf is always its owner's direct child.
export function slugLeafFolders(repo: Pick<Repo, 'root'>, slug: string): string[] {
  const found: string[] = [];
  for (const area of ['open', 'closed']) {
    const root: string = resolve(repo.root, 'issues', area);
    for (const owner of issueFolders(repo.root, `issues/${area}`)) {
      const candidate: string = resolve(root, owner, slug);
      if (
        statSync(candidate, { throwIfNoEntry: false })?.isDirectory() === true &&
        (area === 'open' || existsSync(resolve(candidate, 'state.yaml')))
      )
        found.push(candidate);
    }
  }
  return found;
}

function readRawLeafState(file: string): Record<string, unknown> {
  return z.record(z.string(), z.unknown()).parse(Bun.YAML.parse(readFileSync(file, 'utf8')));
}

export function directMarker(leafPath: string): boolean | undefined {
  const file: string = resolve(leafPath, 'state.yaml');
  return existsSync(file) ? readRawLeafState(file).direct === true : undefined;
}

// Called under the global state lock. Read the current state without materializing schema defaults.
export function rewriteSeatRefs(leafPath: string, caller: SeatRef, reviewer: SeatRef): void {
  const file: string = resolve(leafPath, 'state.yaml');
  const raw: Record<string, unknown> = readRawLeafState(file);
  if (raw.direct !== true) throw new Error(`${basename(leafPath)} is not a direct leaf`);
  const oldRefs = z.object({ A: z.unknown().optional(), B: z.unknown().optional() }).parse(raw.seat);
  const changed = (slot: 'A' | 'B', next: SeatRef): boolean => {
    const old = seatRefSchema.safeParse(oldRefs[slot]);
    return !old.success || old.data.session !== next.session || old.data.address !== next.address;
  };
  raw.seat = { A: caller, B: reviewer };
  if (typeof raw.delivery_error === 'object' && raw.delivery_error !== null) {
    const errors: Record<string, unknown> = raw.delivery_error as Record<string, unknown>;
    if (changed('A', caller)) delete errors.A;
    if (changed('B', reviewer)) delete errors.B;
  }
  writeYaml(file, raw);
  chmodSync(file, 0o444);
}

export function validateLeafDepth(areaRoot: string, leafPath: string): void {
  const depth: number = relative(areaRoot, leafPath).split(sep).filter(Boolean).length;
  z.number()
    .refine((value) => value === 2 || value === 3, `Invalid leaf depth: ${resolve(leafPath, 'state.yaml')}`)
    .parse(depth);
}

export type LeafFailure = { path: string; error: string };
export type ForeignLeaf = { path: string; stored: string };
export type Inventory = {
  leaves: Leaf[];
  unreadable: LeafFailure[];
  unknown: LeafFailure[];
  foreign: ForeignLeaf[];
};

export function readInventory(path: string, areaRoot: string): Inventory {
  const inv: Inventory = { leaves: [], unreadable: [], unknown: [], foreign: [] };
  function visit(dir: string): void {
    let entries: Dirent[];
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch (error) {
      if (!(error instanceof Error)) throw error;
      inv.unknown.push({ path: dir, error: error.message });
      return;
    }
    if (entries.some((entry) => entry.name === 'state.yaml')) {
      try {
        validateLeafDepth(areaRoot, dir);
        inv.leaves.push({ path: dir, state: readState(dir) });
      } catch (error) {
        if (!(error instanceof Error)) throw error;
        inv.unreadable.push({ path: dir, error: error.message });
      }
      return;
    }
    for (const entry of entries.filter((entry) => entry.isDirectory())) visit(resolve(dir, entry.name));
  }
  try {
    if (statSync(path, { throwIfNoEntry: false }) !== undefined) visit(path);
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    inv.unknown.push({ path, error: error.message });
  }
  return inv;
}

export function repoInventory(repo: Pick<Repo, 'name' | 'root'>, areas: readonly string[] = ['open']): Inventory {
  const inv: Inventory = { leaves: [], unreadable: [], unknown: [], foreign: [] };
  for (const area of areas) {
    const areaRoot: string = resolve(repo.root, 'issues', area);
    const part: Inventory = readInventory(areaRoot, areaRoot);
    inv.unreadable.push(...part.unreadable);
    inv.unknown.push(...part.unknown);
    for (const leaf of part.leaves)
      if (leaf.state.repo === repo.name) inv.leaves.push(leaf);
      else inv.foreign.push({ path: leaf.path, stored: leaf.state.repo });
  }
  const slugs: Set<string> = new Set();
  const duplicates: Set<string> = new Set();
  for (const leaf of inv.leaves) {
    if (slugs.has(leaf.state.slug)) duplicates.add(leaf.state.slug);
    slugs.add(leaf.state.slug);
  }
  for (const leaf of inv.leaves.filter((leaf) => duplicates.has(leaf.state.slug)))
    inv.unreadable.push({ path: leaf.path, error: `Duplicate leaf slug: ${leaf.state.slug}` });
  return { ...inv, leaves: inv.leaves.filter((leaf) => !duplicates.has(leaf.state.slug)) };
}

export function inventoryFailures(inv: Inventory): { ownedNames: Set<string>; incomplete: boolean } {
  return {
    ownedNames: new Set([...inv.unreadable, ...inv.foreign].map((failure) => basename(failure.path))),
    incomplete: inv.unknown.length > 0,
  };
}

export function inventoryUnder(inv: Inventory, path: string): Inventory {
  return {
    leaves: inv.leaves.filter((leaf) => within(leaf.path, path)),
    unreadable: inv.unreadable.filter((failure) => within(failure.path, path)),
    unknown: inv.unknown.filter((failure) => within(failure.path, path) || within(path, failure.path)),
    foreign: inv.foreign.filter((leaf) => within(leaf.path, path)),
  };
}

export function leavesUnder(path: string, areaRoot: string): Leaf[] {
  return readInventory(path, areaRoot).leaves;
}

export function allLeaves(repo: Repo): Leaf[] {
  return repoInventory(repo).leaves;
}

export function isParked(repo: Repo, slug: string): boolean {
  const parkedRoot: string = resolve(repo.root, 'issues/parked');
  return issueFolders(repo.root, 'issues/parked').some((owner) => {
    const ownerPath: string = resolve(parkedRoot, owner);
    return issueFolders(ownerPath, '.').some((child) => {
      const childPath: string = resolve(ownerPath, child);
      return (
        (child === slug && existsSync(resolve(childPath, 'state.yaml'))) ||
        issueFolders(childPath, '.').some((leaf) => leaf === slug && existsSync(resolve(childPath, leaf, 'state.yaml')))
      );
    });
  });
}

// Every folder holding a state.yaml under root, found by name without reading any state.
export function leafFolders(root: string): string[] {
  const found: string[] = [];
  function visit(path: string): void {
    let entries: Dirent[];
    try {
      entries = readdirSync(path, { withFileTypes: true });
    } catch (error) {
      if (!(error instanceof Error)) throw error;
      return;
    }
    if (entries.some((entry) => entry.name === 'state.yaml')) {
      found.push(path);
      return;
    }
    for (const entry of entries.filter((entry) => entry.isDirectory())) visit(resolve(path, entry.name));
  }
  visit(root);
  return found;
}

function slugFolders(
  repo: Pick<Repo, 'root'>,
  slug: string,
  closed: string[] = leafFolders(resolve(repo.root, 'issues/closed')),
): string[] {
  return [...leafFolders(resolve(repo.root, 'issues/open')), ...closed].filter((path) => basename(path) === slug);
}

// The repo's one readable closed leaf under the slug; only that folder's state is read.
export function closedLeaf(repo: Pick<Repo, 'name' | 'root'>, slug: string, listed?: string[]): Leaf | undefined {
  const closedRoot: string = resolve(repo.root, 'issues/closed');
  const folders: string[] = (listed ?? leafFolders(closedRoot)).filter((path) => basename(path) === slug);
  const leaves: Leaf[] = folders.length === 1 ? leavesUnder(folders[0], closedRoot) : [];
  return leaves.find((leaf) => leaf.state.repo === repo.name && leaf.state.slug === slug);
}

export function hasLeafFolder(repo: Repo, slug: string, exceptPath?: string, closed?: string[]): boolean {
  return slugFolders(repo, slug, closed).some((path) => path !== exceptPath);
}

export function missingLeafMessage(repo: Repo, slug: string): string {
  return `Missing leaf: ${slug}${isParked(repo, slug) ? ' (parked)' : ''}`;
}

export function findLeaf(repo: Repo, slug: string): Leaf {
  const folders: string[] = slugFolders(repo, slug);
  if (folders.length === 0) throw new Error(missingLeafMessage(repo, slug));
  if (folders.length > 1) throw new Error(`Duplicate leaf slug: ${slug}`);
  const path: string = folders[0];
  const state: State = readState(path);
  if (state.repo !== repo.name) throw new RepoMismatchError(path, state.repo, repo.name);
  if (state.slug !== slug)
    throw new Error(`Leaf slug mismatch at ${path}: folder "${basename(path)}", state slug "${state.slug}"`);
  return { path, state };
}

// Git lists every registered worktree inside add and remove and dies when a concurrent remove
// deletes an entry mid-listing, so both run under this lock in the common directory every checkout shares.
export async function worktreeLock(root: string): Promise<string> {
  return resolve(root, await command(['git', 'rev-parse', '--git-common-dir'], root), 'akrogon-worktree.lock');
}

export async function withLock<T>(
  path: string,
  action: () => Promise<T>,
  mode: 'exclusive' | 'shared' = 'exclusive',
): Promise<T> {
  // flock creates the lock file but not its parent: a first call against a
  // state home that nothing has created yet must not ENOENT.
  mkdirSync(dirname(path), { recursive: true });
  const child: Bun.Subprocess<'pipe', 'pipe', 'pipe'> = Bun.spawn(
    ['flock', mode === 'shared' ? '-s' : '-x', path, 'sh', '-c', 'printf locked; cat >/dev/null'],
    { stdin: 'pipe', stdout: 'pipe', stderr: 'pipe' },
  );
  const reader: ReadableStreamDefaultReader<Uint8Array> = child.stdout.getReader();
  const acquired: Awaited<ReturnType<typeof reader.read>> = await reader.read();
  if (acquired.done) {
    const stderr: string = await new Response(child.stderr).text();
    throw new Error(JSON.stringify({ lock: path, code: await child.exited, stderr }));
  }
  try {
    return await action();
  } finally {
    child.stdin.end();
    reader.releaseLock();
    const code: number = await child.exited;
    if (code !== 0)
      throw new Error(JSON.stringify({ lock: path, code, stderr: await new Response(child.stderr).text() }));
  }
}
