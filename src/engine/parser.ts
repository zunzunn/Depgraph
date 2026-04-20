import { readFileSync, readdirSync, statSync } from 'fs';
import { join, resolve, relative } from 'path';
import type { PackageNode, WorkspaceGraph } from './types.js';

export function parseWorkspace(rootPath: string): WorkspaceGraph {
  const rootPkg = JSON.parse(readFileSync(join(rootPath, 'package.json'), 'utf-8'));
  const patterns: string[] = rootPkg.workspaces || [];

  const packagePaths: string[] = [];
  for (const pattern of patterns) {
    const base = resolve(rootPath, pattern.replace(/\/\*$/, ''));
    try {
      const entries = readdirSync(base);
      for (const entry of entries) {
        const fullPath = join(base, entry);
        if (statSync(fullPath).isDirectory()) {
          packagePaths.push(fullPath);
        }
      }
    } catch {
      // skip invalid patterns
    }
  }

  const packages = new Map<string, PackageNode>();
  for (const pkgPath of packagePaths) {
    const pkgJsonPath = join(pkgPath, 'package.json');
    try {
      const pkg = JSON.parse(readFileSync(pkgJsonPath, 'utf-8'));
      const allDeps = [
        ...Object.keys(pkg.dependencies || {}),
        ...Object.keys(pkg.devDependencies || {}),
      ];
      packages.set(pkg.name, {
        name: pkg.name,
        path: relative(rootPath, pkgPath),
        dependencies: allDeps,
        dependents: [],
        depth: -1,
        riskLevel: 'low',
      });
    } catch {
      // skip invalid packages
    }
  }

  return { rootPath, packages };
}