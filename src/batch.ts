import { existsSync, mkdirSync, readdirSync, rmdirSync, rmSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { dirname, resolve, sep } from 'node:path';
import { deleteSetupMarker, worktreeStore, type Repo } from './config';
import { checkLocation } from './guard';
import { withLock, worktreeLock, type Harden, type Leaf } from './state';
import { command, run, CommandError, type Result } from './shell';
import { removeRetiredLessons } from './lessons';
import { createSparseWorktree } from './next';
import { writeOwner } from './reconcile';

export async function removeEmptyUntrackedDirs(worktree: string): Promise<void> {
  const present: string = await command(['git', 'ls-files', '-c', '-z'], worktree);
  const files: Set<string> = new Set(present.split('\0').filter((path) => path !== ''));
  const dirs: string[] = [];
  const keep: Set<string> = new Set();
  function keepDir(rel: string): void {
    let kept: string = rel;
    while (kept !== '.' && kept !== '') {
      keep.add(kept);
      kept = dirname(kept);
    }
  }
  async function walk(path: string, rel: string): Promise<void> {
    const children: string[] = [];
    for (const entry of readdirSync(path, { withFileTypes: true })) {
      const entryRel: string = rel === '' ? entry.name : rel + sep + entry.name;
      if (entry.isDirectory() && entry.name !== '.git' && !files.has(entryRel)) {
        children.push(entryRel);
      } else {
        keepDir(rel);
      }
    }
    if (children.length === 0) return;
    const ignored: Result = await run(
      ['git', 'check-ignore', '-z', '--stdin'],
      worktree,
      undefined,
      children.join('\0'),
    );
    if (ignored.code !== 0 && ignored.code !== 1)
      throw new CommandError(['git', 'check-ignore', '-z', '--stdin'], worktree, ignored);
    const ignoredDirs: Set<string> = new Set(ignored.stdout.split('\0'));
    for (const child of children) {
      if (ignoredDirs.has(child)) keepDir(child);
      else {
        dirs.push(child);
        await walk(resolve(worktree, child), child);
      }
    }
  }
  await walk(worktree, '');
  for (const rel of dirs.toReversed()) if (!keep.has(rel)) rmdirSync(resolve(worktree, rel));
}

export function attemptId(): string {
  return randomUUID();
}

export async function memberBase(repo: Repo, builtOn: string, head: string): Promise<string> {
  return command(['git', 'merge-base', builtOn, head], repo.root);
}

export async function isAncestor(cwd: string, a: string, b: string): Promise<boolean> {
  const result: Result = await run(['git', 'merge-base', '--is-ancestor', a, b], cwd);
  if (result.code === 0) return true;
  if (result.code === 1) return false;
  throw new CommandError(['git', 'merge-base', '--is-ancestor', a, b], cwd, result);
}

export async function hardenLocks(worktree: string, slug: string): Promise<string[]> {
  const paths: string[] = ['index.lock', 'HEAD.lock', `refs/heads/${slug}.lock`];
  const args: string[] = paths.flatMap((path) => ['--git-path', path]);
  return (await command(['git', 'rev-parse', '--path-format=absolute', ...args], worktree)).split('\n');
}

export async function branchSha(repo: Repo, slug: string): Promise<string | undefined> {
  const result: Result = await run(
    ['git', 'rev-parse', '--verify', '--quiet', `refs/heads/${slug}^{commit}`],
    repo.root,
  );
  if (result.code === 0) return result.stdout;
  if (result.code === 1) return undefined;
  throw new CommandError(['git', 'rev-parse', `refs/heads/${slug}^{commit}`], repo.root, result);
}

export type StackResult = { ok: true; top: string } | { ok: false; refusal: string };

export async function buildStack(
  repo: Repo,
  builtOn: string,
  holderHead: string,
  retirementHead: string = holderHead,
): Promise<StackResult> {
  const dir: string = resolve(worktreeStore(repo), 'batch-' + attemptId());
  const owner: string = `${dir}.owner`;
  checkLocation(dir);
  mkdirSync(dirname(dir), { recursive: true });
  writeOwner(owner);
  try {
    await createSparseWorktree(repo, dir, builtOn, { detach: true });
    let tip: string = builtOn;
    if (!(await isAncestor(dir, holderHead, tip))) {
      const held: Result = await run(
        ['git', '-c', 'advice.mergeConflict=false', 'rebase', '-q', '--onto', tip, tip, holderHead],
        dir,
      );
      if (held.code !== 0) return { ok: false, refusal: [held.stdout, held.stderr].filter(Boolean).join('\n') };
      tip = await command(['git', 'rev-parse', 'HEAD'], dir);
    }
    const removed: string[] = await removeRetiredLessons(dir, builtOn, 'HEAD', [
      { base: await memberBase(repo, builtOn, retirementHead), head: retirementHead },
    ]);
    if (removed.length > 0) {
      await command(['git', 'add', 'learnings/LESSONS.md'], dir);
      await command(['git', 'commit', '-m', 'lessons: retire applied lines'], dir);
      tip = await command(['git', 'rev-parse', 'HEAD'], dir);
    }
    return { ok: true, top: tip };
  } finally {
    await withLock(await worktreeLock(repo.root), () =>
      command(['git', 'worktree', 'remove', '--force', dir], repo.root),
    );
    rmSync(owner, { force: true });
  }
}

export type MoveResult = { moved: 'worktree' | 'ref' | 'dirty-ref' };

export async function move(
  repo: Repo,
  slug: string,
  target: string,
  leaf: Leaf,
  expected?: string,
): Promise<MoveResult> {
  const ref: string = `refs/heads/${slug}`;
  const worktree: string | undefined =
    leaf.state.worktree !== undefined && existsSync(leaf.state.worktree) ? leaf.state.worktree : undefined;
  const head: string | undefined = await branchSha(repo, slug);
  if (expected !== undefined && head !== expected && (head !== undefined || leaf.state.harden !== undefined))
    return { moved: 'dirty-ref' };
  if (worktree !== undefined) {
    if (head === undefined || (await run(['git', 'symbolic-ref', '-q', 'HEAD'], worktree)).stdout !== ref)
      return { moved: 'dirty-ref' };
    if ((await command(['git', 'status', '--porcelain'], worktree)) !== '') return { moved: 'dirty-ref' };
    await deleteSetupMarker(worktree);
  }
  // Git compares the old tip while holding the ref lock. Never reset a commit made during the build.
  const argv: string[] = ['git', 'update-ref', ref, target, head ?? ''];
  const result: Result = await run(argv, repo.root);
  if (result.code !== 0) {
    if ((await branchSha(repo, slug)) !== head) return { moved: 'dirty-ref' };
    throw new CommandError(argv, repo.root, result);
  }
  if (worktree === undefined || head === undefined) return { moved: 'ref' };
  if (head !== target) await command(['git', 'read-tree', '-u', '-m', head, target], worktree);
  const remaining: string = await command(['git', 'status', '--porcelain'], worktree);
  return { moved: remaining === '' ? 'worktree' : 'dirty-ref' };
}

export async function applyTop(repo: Repo, leaf: Leaf, top: string, head: string): Promise<boolean> {
  return (await move(repo, leaf.state.slug, top, leaf, head)).moved !== 'dirty-ref';
}

// Only a rebase of the exact reported tip carries D's strip permission forward.
export function restackedHarden(harden: Harden | undefined, head: string, top: string | undefined): Harden | undefined {
  return top !== undefined && harden?.reported === head ? { ...harden, reported: top } : harden;
}
