// The one definition of which files under issues/ Git tracks. akrogon init
// writes these lines as one marked block into a repo's .gitignore, akrogon's
// own .gitignore carries the same block, and prune-records adopts the block in
// already registered repos — all from this export, never a hand copy.
//
// Git prunes traversal into a directory whose own path is ignored, so the depth
// chain hides each depth and re-includes only directories, never with a blanket
// !/issues/**/ re-include: a nested repository inside implementation subtrees
// stays hidden, and lifecycle file names are re-included by name at any depth.
// The implementation-folder re-includes are scoped to the exact depths of grp,
// epic and direct-owner leaf implementation folders. A folder named
// implementation directly inside a grp leaf's implementation folder is
// re-included at depth five along with them, because a leaf may itself be
// named implementation and tracking its report outranks hiding a nested repo
// there; git then stages such a nested repo with its embedded warning.
export const ALLOWLIST_BEGIN: string = '# >>> akrogon-issues >>>';
export const ALLOWLIST_END: string = '# <<< akrogon-issues <<<';

export const ALLOWLIST_PATTERNS: readonly string[] = [
  '/issues/*',
  '!/issues/open/',
  '!/issues/closed/',
  '!/issues/parked/',
  '!/issues/chart/',
  '/issues/*/*',
  '!/issues/*/*/',
  '/issues/*/*/*',
  '!/issues/*/*/*/',
  '/issues/*/*/*/*',
  '!/issues/*/*/*/*/',
  '/issues/*/*/*/*/*',
  '!/issues/chart/*/direct/*/*/',
  '/issues/*/*/*/*/*/*',
  '/issues/chart/*/direct/*/*/*/*',
  '!/issues/config.yaml',
  '!/issues/log.jsonl',
  '!/issues/**/ISSUE.md',
  '!/issues/**/EPIC.md',
  '!/issues/**/brief.md',
  '!/issues/**/design.md',
  '!/issues/**/readiness.yaml',
  '!/issues/**/state.yaml',
  '!/issues/**/report.md',
  '!/issues/*/*/*/implementation/',
  '!/issues/*/*/*/*/implementation/',
  '!/issues/chart/*/direct/*/*/implementation/',
  '!/issues/chart/*/CHART.md',
  '!/issues/chart/*/INTAKE.md',
  '!/issues/chart/*/seats.yaml',
  '!/issues/chart/*/USAGE.md',
  '!/issues/chart/*/forks/*.md',
  '!/issues/chart/*/slots/keys/*.b64',
  '!/issues/chart/*/slots/merged/*.md',
  '!/issues/chart/sources/**',
  '/issues/worktrees/',
  '/issues/seeds/',
];

const RETIRED_LINES: readonly string[] = [
  'issues/open/**/*.log',
  'issues/parked/**/*.log',
  'issues/chart/*/direct/**/*.log',
];

const MARKER: RegExp = /^# (>>>|<<<) (.+?) (>>>|<<<)$/;

function marker(line: string): { kind: '>>>' | '<<<'; name: string } | null {
  const match: RegExpMatchArray | null = line.match(MARKER);
  if (match === null || match[1] !== match[3]) return null;
  return { kind: match[1] as '>>>' | '<<<', name: match[2] };
}

export function allowlistBlock(): string {
  return [ALLOWLIST_BEGIN, ...ALLOWLIST_PATTERNS, ALLOWLIST_END].join('\n') + '\n';
}

// Replaces this repo's ignore content: own blocks drop whole (markers and
// everything between them), the retired per-folder *.log lines drop, and the
// fresh block appends at the end. Lines inside another tool's marked region
// copy verbatim, so a foreign block holding even a retired line is untouched.
export function applyAllowlist(prior: string): string {
  const kept: string[] = [];
  let inside: 'own' | { foreign: string } | null = null;
  for (const line of prior.split('\n')) {
    const own: boolean = line === ALLOWLIST_BEGIN || line === ALLOWLIST_END;
    if (inside === 'own') {
      if (line === ALLOWLIST_END) inside = null;
      continue;
    }
    if (inside !== null) {
      kept.push(line);
      const end = marker(line);
      if (end !== null && end.kind === '<<<' && end.name === inside.foreign) inside = null;
      continue;
    }
    if (own) {
      if (line === ALLOWLIST_BEGIN) inside = 'own';
      continue;
    }
    if (RETIRED_LINES.includes(line)) continue;
    kept.push(line);
    const begin = marker(line);
    if (begin !== null && begin.kind === '>>>') inside = { foreign: begin.name };
  }
  while (kept.length > 0 && kept[kept.length - 1] === '') kept.pop();
  return (kept.length > 0 ? kept.join('\n') + '\n' : '') + allowlistBlock();
}

// In-process evaluation of the block for repo-relative paths under issues/,
// following gitignore semantics: each line is anchored at the repo root (every
// line here carries a leading slash), `*` and `?` never cross a slash, `**`
// spans any depth, a trailing slash restricts the line to directories, a `!`
// negates, the last matching line decides, and an excluded parent directory
// hides everything beneath it no matter what deeper lines say. prune uses this
// to know, before the block exists in .gitignore, which tracked files the
// adoption would untrack; paths outside issues/ are not the block's surface
// and read as unignored.
type Pattern = { negative: boolean; dirOnly: boolean; segments: string[] };

function parsePattern(line: string): Pattern {
  const negative: boolean = line.startsWith('!');
  const body: string = negative ? line.slice(1) : line;
  const dirOnly: boolean = body.endsWith('/');
  const anchored: string = (dirOnly ? body.slice(0, -1) : body).replace(/^\//, '');
  return { negative, dirOnly, segments: anchored.split('/') };
}

function matchOne(segment: string, pattern: string): boolean {
  const escaped: string = pattern
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '[^/]*')
    .replace(/\?/g, '[^/]');
  return new RegExp(`^${escaped}$`).test(segment);
}

function matchSegments(segments: string[], patterns: string[]): boolean {
  if (patterns.length === 0) return segments.length === 0;
  if (patterns[0] === '**')
    for (let skip: number = 0; skip <= segments.length; skip++)
      if (matchSegments(segments.slice(skip), patterns.slice(1))) return true;
  return (
    segments.length > 0 && matchOne(segments[0], patterns[0]) && matchSegments(segments.slice(1), patterns.slice(1))
  );
}

function matches(path: string, isDir: boolean, pattern: Pattern): boolean {
  if (pattern.dirOnly && !isDir) return false;
  return matchSegments(path.split('/'), pattern.segments);
}

function excludedByPatterns(path: string, isDir: boolean, patterns: Pattern[]): boolean {
  const hits: Pattern[] = patterns.filter((pattern) => matches(path, isDir, pattern));
  return hits.length > 0 && !hits[hits.length - 1].negative;
}

export function allowlistIgnored(path: string): boolean {
  if (!path.startsWith('issues/')) return false;
  const patterns: Pattern[] = ALLOWLIST_PATTERNS.map(parsePattern);
  const parts: string[] = path.split('/');
  for (let depth: number = 1; depth < parts.length; depth++)
    if (excludedByPatterns(parts.slice(0, depth).join('/'), true, patterns)) return true;
  return excludedByPatterns(path, false, patterns);
}
