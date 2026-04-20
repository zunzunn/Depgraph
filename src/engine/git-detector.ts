import { execSync } from 'child_process';
import { readFileSync, readdirSync } from 'fs';
import path from 'path';

export function detectChangedPackages(rootPath: string, ref = 'HEAD'): string[] {
  try {
    execSync('git rev-parse --verify ' + ref, { cwd: rootPath, stdio: 'pipe' });
  } catch {
    return [];
  }

  let output: string;
  try {
    output = execSync(`git diff --name-only ${ref}...${ref}^`, {
      cwd: rootPath,
      encoding: 'utf-8',
    }).toString().trim();
  } catch {
    try {
      output = execSync('git diff --name-only --staged', {
        cwd: rootPath,
        encoding: 'utf-8',
      }).toString().trim();
    } catch {
      return [];
    }
  }

  if (!output) return [];

  const changedFiles = output.split('\n').filter(Boolean);

  const rootPkgPath = path.join(rootPath, 'package.json');
  let patterns: string[] = [];
  try {
    const rootPkg = JSON.parse(readFileSync(rootPkgPath, 'utf-8'));
    patterns = rootPkg.workspaces || [];
  } catch {
    return [];
  }

  const fileToPkg = new Map<string, string>();
  for (const pattern of patterns) {
    const base = pattern.replace(/\/\*$/, '');
    try {
      const entries = readdirSync(path.join(rootPath, base));
      for (const entry of entries) {
        const pkgJsonPath = path.join(rootPath, base, entry, 'package.json');
        try {
          const pkg = JSON.parse(readFileSync(pkgJsonPath, 'utf-8'));
          fileToPkg.set(path.join(base, entry), pkg.name);
        } catch {}
      }
    } catch {}
  }

  const changedPkgs = new Set<string>();
  for (const file of changedFiles) {
    for (const [pkgPath, pkgName] of fileToPkg) {
      if (file.startsWith(pkgPath) || file.startsWith(pkgPath.replace(/^\.\//, ''))) {
        changedPkgs.add(pkgName);
      }
    }
  }

  return Array.from(changedPkgs);
}
