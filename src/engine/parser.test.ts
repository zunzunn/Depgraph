import { describe, it, expect } from 'vitest';
import { parseWorkspace } from './parser.js';
import path from 'path';

describe('parseWorkspace', () => {
  it('parses a workspace and builds a package graph', () => {
    const root = path.join(import.meta.dirname, '../../test-fixtures/simple-monorepo');
    const graph = parseWorkspace(root);

    expect(graph.packages.size).toBeGreaterThan(0);
    expect(graph.packages.has('@scope/shared')).toBe(true);
    expect(graph.packages.has('@scope/web')).toBe(true);
  });

  it('maps dependencies to package names', () => {
    const root = path.join(import.meta.dirname, '../../test-fixtures/simple-monorepo');
    const graph = parseWorkspace(root);
    const web = graph.packages.get('@scope/web')!;

    expect(web.dependencies).toContain('@scope/shared');
    expect(web.dependencies).toContain('@scope/ui');
  });
});