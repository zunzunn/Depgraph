import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { mkdirSync, writeFileSync, existsSync } from 'fs';
import { parseWorkspace } from './src/engine/parser';
import { resolveDependents } from './src/engine/resolver';
import { computeRiskLevel, buildAnalysisResult } from './src/engine/scorer';

function graphDataPlugin() {
  return {
    name: 'generate-graph-data',
    configureServer(server) {
      // Generate graph data before serving
      const rootPath = process.cwd();
      try {
        const graph = parseWorkspace(rootPath);
        const allPackages = Array.from(graph.packages.values());
        for (const p of allPackages) p.depth = 0;
        const analysis = buildAnalysisResult('workspace', allPackages);
        const outDir = path.join(rootPath, 'public');
        mkdirSync(outDir, { recursive: true });
        writeFileSync(path.join(outDir, 'graph.json'), JSON.stringify(analysis, null, 2));
      } catch {
        // If parsing fails (not in a monorepo), skip
      }
    },
    configurePreviewServer(server) {
      // Same for preview
      const rootPath = process.cwd();
      try {
        const graph = parseWorkspace(rootPath);
        const allPackages = Array.from(graph.packages.values());
        for (const p of allPackages) p.depth = 0;
        const analysis = buildAnalysisResult('workspace', allPackages);
        const outDir = path.join(rootPath, 'public');
        mkdirSync(outDir, { recursive: true });
        writeFileSync(path.join(outDir, 'graph.json'), JSON.stringify(analysis, null, 2));
      } catch {}
    },
  };
}

export default defineConfig({
  plugins: [react(), graphDataPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
