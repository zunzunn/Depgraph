#!/usr/bin/env node
import { Command } from 'commander';
import { parseWorkspace } from '../engine/parser.js';
import { resolveDependents } from '../engine/resolver.js';
import { computeRiskLevel, buildAnalysisResult } from '../engine/scorer.js';
import { detectChangedPackages } from '../engine/git-detector.js';
import { formatJson, formatCli } from '../shared/output.js';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const program = new Command();

program
  .name('depgraph')
  .description('Dependency graph visualizer for monorepos')
  .version('0.1.0');

program
  .argument('[package]', 'Package name to analyze (defaults to git-diff detection)')
  .option('-a, --affected', 'Show affected packages and test commands')
  .option('-f, --format <type>', 'Output format: text (default) or json', 'text')
  .option('-l, --list', 'List all packages in the workspace')
  .option('-s, --serve', 'Start the web UI')
  .option('-r, --root <path>', 'Path to workspace root (defaults to cwd)')
  .action(async (pkg, opts) => {
    const rootPath = opts.root || process.cwd();

    if (opts.list) {
      const graph = parseWorkspace(rootPath);
      console.log('Packages in workspace:');
      for (const [name, p] of graph.packages) {
        console.log(`  ${name} (${p.path})`);
      }
      return;
    }

    if (opts.serve) {
      console.log('Generating graph data...');
      const graph = parseWorkspace(rootPath);
      const allPackages = Array.from(graph.packages.values());
      for (const p of allPackages) p.depth = 0;
      const analysis = buildAnalysisResult('workspace', allPackages);
      const json = JSON.stringify(analysis, null, 2);
      const { writeFileSync } = require('fs');
      const outPath = join(rootPath, '.depgraph/graph.json');
      require('fs').mkdirSync(join(rootPath, '.depgraph'), { recursive: true });
      writeFileSync(outPath, json);
      console.log(`Graph data written to ${outPath}`);
      console.log('Starting web UI at http://localhost:5173...');
      const { spawn } = await import('child_process');
      spawn('npx', ['vite', '--port', '5173'], {
        cwd: join(__dirname, '../..'),
        stdio: 'inherit',
        shell: true,
      });
      return;
    }

    let targetPackages: string[] = [];

    if (pkg) {
      targetPackages = [pkg];
    } else {
      targetPackages = detectChangedPackages(rootPath);
      if (targetPackages.length === 0) {
        console.log('No changes detected via git diff. Use: depgraph <package-name>');
        return;
      }
      console.log(`Detected changed packages: ${targetPackages.join(', ')}`);
    }

    const graph = parseWorkspace(rootPath);

    for (const target of targetPackages) {
      if (!graph.packages.has(target)) {
        console.error(`Package '${target}' not found in workspace. Run 'depgraph --list'.`);
        continue;
      }

      const affected = resolveDependents(graph, target);

      for (const p of affected) {
        p.riskLevel = computeRiskLevel(p.depth);
      }

      const result = buildAnalysisResult(target, affected);

      if (opts.format === 'json') {
        console.log(formatJson(result));
      } else {
        console.log(formatCli(result));
      }
    }
  });

program.parse();
