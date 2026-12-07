const testSegments: readonly string[] = ['test', 'tests', '__tests__', 'e2e', 'spec', 'specs'];

export const fixtureSegments: readonly string[] = [
  'fixture',
  'fixtures',
  '__fixtures__',
  '__snapshots__',
  'testdata',
  'golden',
  'goldens',
];

export const basenames: readonly RegExp[] = [/^.+\.test\..+$/, /^.+\.spec\..+$/, /^.+\.e2e\..+$/, /^.+_test\..+$/];

function fixtureFile(parts: string[]): boolean {
  return parts.some((segment) => fixtureSegments.includes(segment)) || parts[parts.length - 1].endsWith('.snap');
}

function named(parts: string[]): boolean {
  const name: string = parts[parts.length - 1];
  return parts.some((segment) => testSegments.includes(segment)) || basenames.some((re) => re.test(name));
}

export function testFile(path: string): boolean {
  const parts: string[] = path.split('/');
  return named(parts) || fixtureFile(parts);
}

export function namedTestFile(path: string): boolean {
  const parts: string[] = path.split('/');
  return named(parts) && !fixtureFile(parts);
}
