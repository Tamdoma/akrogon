import { existsSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { type GlobalConfig, type Repo, within } from './config';
import { mergedSlugs, type LogRecord } from './log';
import { type Gap, gaps, readReadiness, type Readiness } from './readiness';
import { closedLeaf, hasLeafFolder, isParked, leafFolders, type Leaf } from './state';
import { isStopped } from './stop';

export type Block =
  { kind: 'deps' } | { kind: 'inputs'; missing: Gap[] } | { kind: 'twin'; open: string; conflict: string };

export type DepDetail = { slug: string; label: string };

export function twinConflict(repo: Repo, leafPath: string): { open: string; conflict: string } | null {
  const openRoot: string = resolve(repo.root, 'issues/open');
  if (!within(leafPath, openRoot)) return null;
  const parts: string[] = relative(openRoot, leafPath).split(sep).filter(Boolean);
  const open: string = resolve(openRoot, parts[0]);
  for (const area of ['closed', 'parked']) {
    const conflict: string = resolve(repo.root, 'issues', area, parts[0]);
    if (existsSync(conflict)) return { open, conflict };
  }
  return null;
}

export function unmergedDeps(repo: Repo, leaf: Leaf, leaves: Leaf[]): DepDetail[] {
  // A slug whose folder prune cut stays satisfied through its to: merged row in log.jsonl;
  // folder evidence outranks the row, so the row is read only for a slug with no folder at all.
  let merged: Set<string> | undefined;
  const byLog = (slug: string): boolean => {
    merged ??= mergedSlugs(repo.root);
    return merged.has(slug);
  };
  let closed: string[] | undefined;
  return leaf.state['blocked-by'].flatMap((slug: string): DepDetail[] => {
    const dependency: Leaf | undefined =
      leaves.find((item) => item.state.slug === slug) ??
      closedLeaf(repo, slug, (closed ??= leafFolders(resolve(repo.root, 'issues/closed'))));
    if (dependency !== undefined && dependency.state.phase === 'merged') return [];
    if (dependency !== undefined) return [{ slug, label: dependency.state.phase }];
    if (isParked(repo, slug)) return [{ slug, label: 'parked' }];
    if (hasLeafFolder(repo, slug, undefined, closed)) return [{ slug, label: 'unreadable' }];
    if (byLog(slug)) return [];
    return [{ slug, label: 'missing' }];
  });
}

export function blockDetail(
  global: GlobalConfig,
  repo: Repo,
  leaf: Leaf,
  leaves: Leaf[],
):
  | { kind: 'deps'; deps: DepDetail[] }
  | { kind: 'inputs'; missing: Gap[] }
  | { kind: 'twin'; open: string; conflict: string }
  | null {
  const twin: { open: string; conflict: string } | null = twinConflict(repo, leaf.path);
  if (twin !== null) return { kind: 'twin', ...twin };
  const deps: DepDetail[] = unmergedDeps(repo, leaf, leaves);
  if (deps.length > 0) return { kind: 'deps', deps };
  const readiness: Readiness | null = readReadiness(leaf.path);
  if (readiness !== null) {
    const missing: Gap[] = gaps(global, readiness);
    if (missing.length > 0) return { kind: 'inputs', missing };
  }
  return null;
}

export function eligibility(global: GlobalConfig, repo: Repo, leaf: Leaf, leaves: Leaf[]): Block | null {
  const twin: { open: string; conflict: string } | null = twinConflict(repo, leaf.path);
  if (twin !== null) return { kind: 'twin', ...twin };
  if (unmergedDeps(repo, leaf, leaves).length > 0) return { kind: 'deps' };
  const readiness: Readiness | null = readReadiness(leaf.path);
  if (readiness !== null) {
    const missing: Gap[] = gaps(global, readiness);
    if (missing.length > 0) return { kind: 'inputs', missing };
  }
  return null;
}

export function dependentCounts(leaves: Leaf[]): Map<string, number> {
  const unmerged: Map<string, Leaf> = new Map(
    leaves.filter((leaf) => leaf.state.phase !== 'merged').map((leaf) => [leaf.state.slug, leaf]),
  );
  const dependents: Map<string, Set<string>> = new Map();
  for (const leaf of unmerged.values())
    for (const slug of leaf.state['blocked-by'])
      if (unmerged.has(slug)) {
        if (!dependents.has(slug)) dependents.set(slug, new Set());
        dependents.get(slug)!.add(leaf.state.slug);
      }
  const counts: Map<string, number> = new Map();
  for (const leaf of leaves) {
    const reached: Set<string> = new Set([leaf.state.slug]);
    const stack: string[] = [...(dependents.get(leaf.state.slug) ?? [])];
    while (stack.length > 0) {
      const slug: string = stack.pop()!;
      if (reached.has(slug)) continue;
      reached.add(slug);
      for (const dependent of dependents.get(slug) ?? []) stack.push(dependent);
    }
    counts.set(leaf.state.slug, reached.size - 1);
  }
  return counts;
}

export type QueueEntry = { leaf: Leaf; place: number; noRecord: boolean };

export function mergeQueue(global: GlobalConfig, repo: Repo, leaves: Leaf[], log: () => LogRecord[]): QueueEntry[] {
  const eligible: Leaf[] = leaves.filter(
    (leaf) =>
      leaf.state.phase === 'merge' &&
      eligibility(global, repo, leaf, leaves) === null &&
      (leaf.state.batch !== undefined || !isStopped(leaf.state.repo, leaf.state.slug)),
  );
  const stamp: Map<string, string> = new Map();
  if (eligible.some((leaf) => leaf.state.merge_stamp === undefined))
    for (const entry of log()) if (entry.record.to === 'merge') stamp.set(entry.record.slug, entry.record.ts);
  const counts: Map<string, number> = dependentCounts(leaves);
  return eligible
    .map((leaf) => ({ leaf, time: leaf.state.merge_stamp ?? stamp.get(leaf.state.slug) }))
    .sort(
      (a, b) =>
        Number(b.leaf.state.batch !== undefined) - Number(a.leaf.state.batch !== undefined) ||
        (counts.get(b.leaf.state.slug) ?? 0) - (counts.get(a.leaf.state.slug) ?? 0) ||
        (a.time === undefined && b.time === undefined
          ? a.leaf.state.slug.localeCompare(b.leaf.state.slug)
          : a.time === undefined
            ? 1
            : b.time === undefined
              ? -1
              : a.time.localeCompare(b.time) || a.leaf.state.slug.localeCompare(b.leaf.state.slug)),
    )
    .map(({ leaf, time }, index) => ({ leaf, place: index + 1, noRecord: time === undefined }));
}
