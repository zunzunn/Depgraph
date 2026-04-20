export type RiskLevel = 'low' | 'medium' | 'high';

export interface PackageNode {
  name: string;
  path: string;
  dependencies: string[];
  dependents: string[];
  depth: number;
  riskLevel: RiskLevel;
}

export interface AnalysisResult {
  changed: string;
  riskScore: number;
  riskLevel: RiskLevel;
  affected: PackageNode[];
  testCommands: string[];
}

export interface WorkspaceGraph {
  rootPath: string;
  packages: Map<string, PackageNode>;
}
