import { readFileSync, rmSync } from 'node:fs';
import { command } from './shell';
import { spawnFiles } from './shell';
import { fixtureSegments } from './test-files';

// Bun's documented test-file discovery: the basename ends `.test`, `_test`, `.spec` or `_spec`
// before one of these extensions.
const discovered: RegExp = /(?:\.test|_test|\.spec|_spec)\.(?:js|jsx|ts|tsx|mjs|cjs|mts|cts)$/;

function counted(path: string): boolean {
  const parts: string[] = path.split('/');
  if (parts[0] === 'issues') return false;
  if (parts.some((segment: string) => fixtureSegments.includes(segment))) return false;
  return discovered.test(parts[parts.length - 1]);
}

// A file's lines are its newline count plus one when the last line has no newline;
// an empty file counts zero lines.
function blobLines(bytes: Buffer): number {
  if (bytes.length === 0) return 0;
  let breaks: number = 0;
  for (const byte of bytes) if (byte === 0x0a) breaks += 1;
  return bytes[bytes.length - 1] === 0x0a ? breaks : breaks + 1;
}

// Test-file and test-line counts of one git tree, read through the object database so the
// verify worktree's sparseness never matters: `issues/` and the fixture segments of
// src/test-files.ts are out, every other path bun would discover is in.
export async function treeTestCounts(root: string, tree: string): Promise<{ test_files: number; test_lines: number }> {
  const listing: string = await command(
    ['git', 'ls-tree', '-r', '--format=%(objectname)%x09%(path)', tree, '-z'],
    root,
  );
  const entries: { oid: string; path: string }[] = listing
    .split('\0')
    .filter((entry: string) => entry !== '')
    .map((entry: string) => {
      const tab: number = entry.indexOf('\t');
      return { oid: entry.slice(0, tab), path: entry.slice(tab + 1) };
    })
    .filter((entry: { oid: string; path: string }) => counted(entry.path));
  if (entries.length === 0) return { test_files: 0, test_lines: 0 };
  const { child, captured } = spawnFiles(['git', 'cat-file', '--batch'], {
    cwd: root,
    stdin: entries.map((entry: { oid: string; path: string }) => entry.oid).join('\n') + '\n',
  });
  const exitCode: number = await child.exited;
  const output: Buffer = readFileSync(captured.outPath);
  const stderr: string = readFileSync(captured.errPath, 'utf8');
  rmSync(captured.dir, { recursive: true, force: true });
  if (exitCode !== 0) throw new Error(`git cat-file --batch exited ${exitCode} for tree ${tree}: ${stderr.trimEnd()}`);
  let lines: number = 0;
  let offset: number = 0;
  for (const entry of entries) {
    const newline: number = output.indexOf(0x0a, offset);
    if (newline === -1) throw new Error(`git cat-file --batch output ended before the header of ${entry.path}`);
    const header: string[] = output.subarray(offset, newline).toString('utf8').split(' ');
    if (header.length !== 3 || header[2] === undefined || Number.isNaN(Number.parseInt(header[2], 10)))
      throw new Error(`git cat-file --batch output holds no blob size for ${entry.oid}: ${header.join(' ')}`);
    const size: number = Number.parseInt(header[2], 10);
    const start: number = newline + 1;
    lines += blobLines(output.subarray(start, start + size));
    offset = start + size + 1;
  }
  return { test_files: entries.length, test_lines: lines };
}
