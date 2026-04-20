import type { PackageNode, RiskLevel, AnalysisResult } from './types.js';

export function computeRiskLevel(depth: number): RiskLevel {
  if (depth === 0) return 'high';
  if (depth <= 2) return 'medium';
  return 'low';
}

export function computeRiskScore(affected: PackageNode[]): number {
  let score = 0;
  for (const pkg of affected) {
    score += pkg.depth;
    score += 1;
  }
  return Math.min(score, 10);
}

export function buildAnalysisResult(
  changed: string,
  affected: PackageNode[]
): AnalysisResult {
  const riskLevel = affected.length === 0 ? 'low' : 'high';

  return {
    changed,
    riskScore: computeRiskScore(affected),
    riskLevel,
    affected,
    testCommands: affected.map(pkg => `pnpm --filter ${pkg.name} test`),
  };
}