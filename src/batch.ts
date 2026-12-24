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

export async function move(repo: Repo, slug: string, target: string, leaf: Leaf): Promise<MoveResult> {
  if (leaf.state.worktree !== undefined && existsSync(leaf.state.worktree)) {
    const status: string = await command(['git', '-C', leaf.state.worktree, 'status', '--porcelain'], repo.root);
    if (status !== '') {
      await command(['git', 'update-ref', 'refs/heads/' + slug, target], repo.root);
      return { moved: 'dirty-ref' };
    }
    // The checkout state changes under the reset: the recorded setup no longer matches it.
    await deleteSetupMarker(leaf.state.worktree);
    await command(['git', '-C', leaf.state.worktree, 'reset', '--keep', target], repo.root);
    const remaining: string = await command(['git', '-C', leaf.state.worktree, 'status', '--porcelain'], repo.root);
    return { moved: remaining === '' ? 'worktree' : 'dirty-ref' };
  }
  await command(['git', 'update-ref', 'refs/heads/' + slug, target], repo.root);
  return { moved: 'ref' };
}

// Moves the holder branch to the built top; a dirty worktree puts the branch back at head.
export async function applyTop(repo: Repo, leaf: Leaf, top: string, head: string): Promise<boolean> {
  if (leaf.state.harden !== undefined) return moveHardened(repo, leaf.state, head, top);
  if ((await move(repo, leaf.state.slug, top, leaf)).moved !== 'dirty-ref') return true;
  await move(repo, leaf.state.slug, head, leaf);
  return false;
}

// During a harden retry another seat may have committed since the stack was built.
// Compare the expected tip under Git's ref lock and never reset a newer commit.
async function moveHardened(repo: Repo, state: Leaf['state'], head: string, top: string): Promise<boolean> {
  const ref: string = `refs/heads/${state.slug}`;
  const worktree: string | undefined =
    state.worktree !== undefined && existsSync(state.worktree) ? state.worktree : undefined;
  if (worktree !== undefined) {
    if ((await run(['git', 'symbolic-ref', '-q', 'HEAD'], worktree)).stdout !== ref) return false;
    if ((await command(['git', '-C', worktree, 'status', '--porcelain'], repo.root)) !== '') return false;
    await deleteSetupMarker(worktree);
  }
  const argv: string[] = ['git', 'update-ref', ref, top, head];
  const result: Result = await run(argv, repo.root);
  if (result.code !== 0) {
    if ((await branchSha(repo, state.slug)) !== head) return false;
    throw new CommandError(argv, repo.root, result);
  }
  if (worktree === undefined) return true;
  if (head !== top) await command(['git', 'read-tree', '-u', '-m', head, top], worktree);
  return (await command(['git', '-C', worktree, 'status', '--porcelain'], repo.root)) === '';
}

// Only a rebase of the exact reported tip carries D's strip permission forward.
export function restackedHarden(harden: Harden | undefined, head: string, top: string | undefined): Harden | undefined {
  return top !== undefined && harden?.reported === head ? { ...harden, reported: top } : harden;
}
