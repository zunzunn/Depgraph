import type { PackageNode, WorkspaceGraph } from './types.js';

export function resolveDependents(graph: WorkspaceGraph, packageName: string): PackageNode[] {
  const { packages } = graph;
  const target = packages.get(packageName);
  if (!target) return [];

  // Build reverse lookup: package name -> list of packages that depend on it
  const dependentMap = new Map<string, string[]>();
  for (const [name, pkg] of packages) {
    for (const dep of pkg.dependencies) {
      if (!dependentMap.has(dep)) dependentMap.set(dep, []);
      dependentMap.get(dep)!.push(name);
    }
  }

  // BFS from target, tracking depth
  const visited = new Set<string>();
  const queue: Array<{ name: string; depth: number }> = [];
  const result: PackageNode[] = [];

  const directDependents = dependentMap.get(packageName) || [];
  for (const dep of directDependents) {
    queue.push({ name: dep, depth: 1 });
  }

  while (queue.length > 0) {
    const { name, depth } = queue.shift()!;
    if (visited.has(name)) continue;
    visited.add(name);

    const pkg = packages.get(name);
    if (!pkg) continue;

    const node: PackageNode = { ...pkg, depth, dependents: [] };
    result.push(node);

    const transitive = dependentMap.get(name) || [];
    for (const t of transitive) {
      if (!visited.has(t)) {
        queue.push({ name: t, depth: depth + 1 });
      }
    }
  }

  // Populate reverse lookup on target package too
  target.dependents = result.map(p => p.name);

  return result;
}