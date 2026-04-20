import type { AnalysisResult } from '../engine/types.js';

export function formatJson(result: AnalysisResult): string {
  return JSON.stringify(result, null, 2);
}

export function formatCli(result: AnalysisResult): string {
  const lines: string[] = [];
  lines.push(`\n  Risk: ${result.riskLevel.toUpperCase()}  |  Depth: 0  |  ${result.affected.length} affected\n`);

  if (result.affected.length === 0) {
    lines.push(`No packages depend on '${result.changed}'. You're safe to ship.`);
    return lines.join('\n');
  }

  lines.push(`▶ Affected packages (${result.affected.length}):`);
  for (const pkg of result.affected) {
    lines.push(`  ${pkg.name}         [depth ${pkg.depth}] risk:${pkg.riskLevel.toUpperCase()}`);
  }

  lines.push(`\n▶ Tests to run:`);
  for (const cmd of result.testCommands) {
    lines.push(`  ${cmd}`);
  }

  lines.push(`\nTotal: ${result.testCommands.length} tests across ${result.affected.length} packages  |  Risk score: ${result.riskScore}/10`);

  return lines.join('\n');
}