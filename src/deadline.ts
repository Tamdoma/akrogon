import { z } from 'zod';
import { scanBunOutput } from './flaky';
import { readTimings } from './timing';

// The override parses exactly as AKROGON_RESCUE_DEADLINE_MS does: a positive
// decimal integer string, or undefined when unset; anything else throws.
export function parseDeadlineMs(value: string | undefined): number | undefined {
  if (value === undefined) return undefined;
  return z
    .string()
    .regex(/^[1-9][0-9]*$/)
    .transform(Number)
    .parse(value);
}

export type LegBound = {
  ms: number;
  source: 'history' | 'default' | 'override';
  longest?: number;
  count?: number;
};

// One pass's bounds from one read's rows: the override replaces every computed
// bound; otherwise max(20 min, twice the longest exit-0 check_end duration of
// the name) over every phase and all retained rows, or 60 min when no green
// row of the name was read.
export function legDeadlineRows(
  rows: readonly { kind: string; name?: string; exit?: number; duration_ms?: number }[],
  name: string,
  overrideMs: number | undefined,
): LegBound {
  if (overrideMs !== undefined) return { ms: overrideMs, source: 'override' };
  const greens: number[] = rows
    .filter((row) => row.kind === 'check_end' && row.name === name && row.exit === 0)
    .map((row) => row.duration_ms ?? 0);
  if (greens.length === 0) return { ms: 60 * 60_000, source: 'default' };
  const longest: number = Math.max(...greens);
  return { ms: Math.max(20 * 60_000, 2 * longest), source: 'history', longest, count: greens.length };
}

// The standalone per-name read: the same arithmetic over the repo's own
// timings file. A failed read leaves no history, so the default applies.
export function legDeadline(
  root: string,
  name: string,
  overrideMs: number | undefined,
): { ms: number; source: 'history' | 'default' | 'override' } {
  const bound: LegBound = legDeadlineRows(readTimings(root), name, overrideMs);
  return { ms: bound.ms, source: bound.source };
}

// Pipe tokens of one chained line: everything before its last `|`, trimmed.
function chainOf(line: string): string[] {
  const at: number = line.lastIndexOf('|');
  if (at === -1) return [];
  return line
    .slice(0, at)
    .split('|')
    .map((token: string) => token.trim());
}

const finishDone: RegExp = /^\s*Done in [\d.]+m?s\s*$/;
const finishExited: RegExp = /^\s*Exited with code \d+\s*$/;

function sameChain(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((token: string, index: number) => token === b[index]);
}

function prefixOf(short: readonly string[], long: readonly string[]): boolean {
  return short.length < long.length && short.every((token: string, index: number) => token === long[index]);
}

// The deadline failure-name scan. A chain is in flight when it printed output
// and is not finished; printing counts the chain's strict prefixes too, so a
// parent that never printed a finish line names itself once every chain below
// it finished. A chain is finished by its own `Done in` line, its own
// `Exited with code` line, or an ancestor's `Done in` line; an ancestor's
// `Exited with code` finishes nothing below it. `inflight` is the innermost
// in-flight chains' final tokens in first-output order.
// `names` is today's scan names of the whole pre-stop output minus `(no test
// name)`, plus one `(script) <name>` per innermost in-flight chain, or `(no
// test name)` when nothing names anything. No line is dropped: every byte the
// scan reads was written before the stop was issued, so a chain's nonzero
// `Exited` is a real script failure of the ordinary scan, never stop-wave
// output; finishing a chain removes only its in-flight status.
export function deadlineScan(text: string): { names: string[]; inflight: string[] } {
  const open: string[][] = [];
  const doneChains: string[][] = [];
  const exitedChains: string[][] = [];
  const underDone = (tokens: readonly string[]): boolean =>
    doneChains.some(
      (entry) =>
        tokens.length >= entry.length && entry.every((token: string, index: number) => token === tokens[index]),
    );
  const isFinished = (tokens: readonly string[]): boolean =>
    tokens.length > 0 &&
    (underDone(tokens) ||
      exitedChains.some((entry) => sameChain(entry, tokens)) ||
      doneChains.some((entry) => sameChain(entry, tokens)));
  const drop = (test: (candidate: string[]) => boolean): void => {
    for (let index: number = open.length - 1; index >= 0; index -= 1) if (test(open[index])) open.splice(index, 1);
  };
  for (const line of text.split(/\r\n|[\n\r]/)) {
    const tokens: string[] = chainOf(line);
    if (tokens.length === 0) continue;
    const content: string = line.slice(line.lastIndexOf('|') + 1);
    if (finishDone.test(content)) {
      doneChains.push(tokens);
      drop((candidate) => tokens.every((token, index) => token === candidate[index]));
    } else if (finishExited.test(content)) {
      exitedChains.push(tokens);
      drop((candidate) => sameChain(candidate, tokens));
    } else {
      for (let length: number = 1; length <= tokens.length; length += 1) {
        const prefix: string[] = tokens.slice(0, length);
        if (isFinished(prefix)) continue;
        if (!open.some((entry) => sameChain(entry, prefix))) open.push(prefix);
      }
    }
  }
  const inflightChains: string[][] = open.filter((tokens) => !open.some((other) => prefixOf(tokens, other)));
  const inflight: string[] = [...new Set(inflightChains.map((tokens) => tokens[tokens.length - 1]))];
  const scanNames: string[] = scanBunOutput(text).names.filter((name) => name !== '(no test name)');
  const scripts: string[] = inflightChains.map((tokens) => `(script) ${tokens[tokens.length - 1]}`);
  const names: string[] = [...new Set([...scanNames, ...scripts])];
  return { names: names.length === 0 ? ['(no test name)'] : names, inflight };
}
