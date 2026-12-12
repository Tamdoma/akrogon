import { test, expect } from 'bun:test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { readGlobal } from '../src/config';
import { gaps, readReadiness, readinessSchema, type Gap, type Readiness } from '../src/readiness';
import { fixture, type Fixture } from './helpers';

function readinessBlock(): string {
  const md: string = readFileSync(resolve(import.meta.dir, '../skills/chart-issues/assets/handoff.md'), 'utf8');
  const heading: number = md.indexOf('### readiness.yaml');
  if (heading === -1) throw new Error('handoff.md: missing "### readiness.yaml" heading');
  const open: number = md.indexOf('```yaml', heading);
  if (open === -1) throw new Error('handoff.md: missing yaml fence under "### readiness.yaml"');
  const body: number = open + '```yaml'.length;
  const close: number = md.indexOf('```', body);
  if (close === -1) throw new Error('handoff.md: unclosed yaml fence under "### readiness.yaml"');
  return md.slice(body, close).trim();
}

test('handoff.md readiness.yaml example parses against readinessSchema', () => {
  const readiness: Readiness = readinessSchema.parse(Bun.YAML.parse(readinessBlock()));
  expect(readiness.inputs.length).toBeGreaterThan(0);
  expect(readiness.produces.length).toBeGreaterThan(0);
  expect(readiness.grants.length).toBeGreaterThan(0);
  expect(readiness.retained.length).toBeGreaterThan(0);
  expect(readiness.proofs.length).toBeGreaterThan(0);
  expect([...new Set(readiness.inputs.map((input: Readiness['inputs'][number]) => input.kind))].sort()).toEqual([
    'env',
    'file',
  ]);
  expect(readiness.grants[0].fixtures.length).toBeGreaterThan(0);
  expect(readiness.grants.some((grant) => grant.approved.by === 'standing')).toBe(true);
});

test('draft readiness.yaml gaps without state.yaml', async () => {
  const f: Fixture = await fixture();
  const prev: string | undefined = process.env.AKROGON_HOME;
  try {
    const parsedYaml: unknown = Bun.YAML.parse(readinessBlock());
    const readiness: Readiness = readinessSchema.parse({
      ...(parsedYaml as object),
      inputs: (parsedYaml as { inputs: { holder: string }[] }).inputs.map((input: { holder: string }) =>
        input.holder === 'repo' ? { ...input, holder: f.repo } : input,
      ),
    });
    const env: Readiness['inputs'][number] | undefined = readiness.inputs.find(
      (input: Readiness['inputs'][number]) => input.kind === 'env',
    );
    const file: Readiness['inputs'][number] | undefined = readiness.inputs.find(
      (input: Readiness['inputs'][number]) => input.kind === 'file',
    );
    if (env === undefined || file === undefined) throw new Error('example missing env or file input');

    const draft: string = resolve(f.root, 'issues/open/draft');
    mkdirSync(draft, { recursive: true });
    writeFileSync(resolve(draft, 'readiness.yaml'), Bun.YAML.stringify(readiness));
    writeFileSync(resolve(f.root, '.env'), `${env.name}=x\n`);
    writeFileSync(resolve(f.root, file.name), 'PEM DATA\n');

    process.env.AKROGON_HOME = f.home;
    const parsed: Readiness | null = readReadiness(draft);
    if (parsed === null) throw new Error('readReadiness returned null for a draft without state.yaml');
    expect(gaps(readGlobal(), parsed)).toEqual([]);

    writeFileSync(resolve(f.root, '.env'), 'OTHER=1\n');
    const missing: Gap = { kind: 'env', name: 'EXAMPLE_API_TOKEN', holder: f.repo, steps: env.steps };
    expect(gaps(readGlobal(), parsed)).toEqual([missing]);
  } finally {
    if (prev === undefined) delete process.env.AKROGON_HOME;
    else process.env.AKROGON_HOME = prev;
    f.clean();
  }
});

test('seed-issue and chart-issues share the operator decision heading start', () => {
  const marker: string = '## Operator decision (';
  const mention: RegExp = /#{1,6}\s*operator\s+decision\s*\(/gi;
  const copies: string[] = ['../skills/seed-issue/SKILL.md', '../skills/chart-issues/SKILL.md'];
  const texts: string[] = copies.map((copy: string) => readFileSync(resolve(import.meta.dir, copy), 'utf8'));
  copies.forEach((copy: string, index: number) => {
    const found: string[] = texts[index].match(mention) ?? [];
    expect({ copy, mentions: found.length > 0 }).toEqual({ copy, mentions: true });
    expect({ copy, differing: found.filter((m: string) => m !== marker) }).toEqual({ copy, differing: [] });
  });
  const templateHeadings: string[] = texts[0].split('\n').filter((line: string) => line.startsWith(marker));
  expect({ copy: copies[0], templateHeadings: templateHeadings.length > 0 }).toEqual({
    copy: copies[0],
    templateHeadings: true,
  });
});
