import { describe, it, expect } from 'vitest';
import { parseWorkspace } from './parser.js';
import { resolveDependents } from './resolver.js';
import path from 'path';

describe('resolveDependents', () => {
  it('finds direct dependents', () => {
    const graph = parseWorkspace(path.join(import.meta.dirname, '../../test-fixtures/simple-monorepo'));
    const result = resolveDependents(graph, '@scope/shared');

    const names = result.map(p => p.name);
    expect(names).toContain('@scope/ui');
    expect(names).toContain('@scope/web');
  });

  it('assigns correct depth to dependents', () => {
    const graph = parseWorkspace(path.join(import.meta.dirname, '../../test-fixtures/simple-monorepo'));
    const result = resolveDependents(graph, '@scope/shared');

    const web = result.find(p => p.name === '@scope/web');
    expect(web?.depth).toBe(1);
  });

  it('returns empty for package with no dependents', () => {
    const graph = parseWorkspace(path.join(import.meta.dirname, '../../test-fixtures/simple-monorepo'));
    const result = resolveDependents(graph, '@scope/web');

    expect(result.length).toBe(0);
  });
});