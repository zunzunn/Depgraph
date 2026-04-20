import { useState, useEffect } from 'react';
import { useGraph } from './hooks/useGraph';
import Sidebar from './components/Sidebar';
import DetailsPanel from './components/DetailsPanel';
import GraphView from './components/GraphView';
import FilterBar from './components/FilterBar';
import type { PackageNode } from '../engine/types';

export default function App() {
  const [selected, setSelected] = useState<PackageNode | null>(null);
  const [depthFilter, setDepthFilter] = useState<number | null>(null);
  const [searchPkg, setSearchPkg] = useState<string | null>(null);
  const { analysis, loading, error } = useGraph();

  useEffect(() => {
    if (searchPkg && analysis) {
      const found = analysis.affected.find(p => p.name === searchPkg);
      if (found) setSelected(found);
    }
  }, [analysis, searchPkg]);

  const handleSelect = (pkg: PackageNode) => {
    setSelected(pkg);
    setSearchPkg(pkg.name);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#0a0f1a', color: '#6b7280', fontFamily: 'system-ui, sans-serif' }}>
        Loading workspace...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#0a0f1a', color: '#ef4444', fontFamily: 'system-ui, sans-serif', fontSize: 14 }}>
        Error: {error}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#0a0f1a', color: '#e2e8f0', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 20px', borderBottom: '1px solid #1f2937', background: '#111827' }}>
        <div style={{ fontWeight: 700, fontSize: 18, letterSpacing: '-0.02em' }}>Depgraph</div>
        {analysis && (
          <div style={{ display: 'flex', gap: 16, fontSize: 13 }}>
            <span>Risk: <strong style={{ color: analysis.riskLevel === 'high' ? '#ef4444' : analysis.riskLevel === 'medium' ? '#f59e0b' : '#22c55e' }}>{analysis.riskLevel.toUpperCase()}</strong></span>
            <span>{analysis.affected.length} affected</span>
            <span>Score: {analysis.riskScore}/10</span>
          </div>
        )}
      </div>

      <FilterBar depthFilter={depthFilter} onFilterChange={setDepthFilter} />

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar selected={selected} onSelect={handleSelect} analysis={analysis} depthFilter={depthFilter} />
        <GraphView analysis={analysis} selected={selected} onSelect={handleSelect} depthFilter={depthFilter} />
        <DetailsPanel selected={selected} />
      </div>
    </div>
  );
}