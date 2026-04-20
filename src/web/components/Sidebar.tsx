import { useState } from 'react';
import type { PackageNode, AnalysisResult } from '../../engine/types';

interface Props {
  selected: PackageNode | null;
  onSelect: (pkg: PackageNode) => void;
  analysis: AnalysisResult | null;
  depthFilter: number | null;
}

export default function Sidebar({ selected, onSelect, analysis, depthFilter }: Props) {
  const [search, setSearch] = useState('');

  const packages = analysis?.affected || [];

  const filtered = packages.filter(p =>
    depthFilter === null || p.depth <= depthFilter
  ).filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{
      width: 240,
      borderRight: '1px solid #1f2937',
      display: 'flex',
      flexDirection: 'column',
      background: '#111827',
      overflow: 'hidden',
    }}>
      <div style={{ padding: '12px 16px', borderBottom: '1px solid #1f2937' }}>
        <input
          value={search}
          onChange={e => setSearch((e.target as HTMLInputElement).value)}
          placeholder="Search packages..."
          style={{
            width: '100%',
            background: '#0a0f1a',
            border: '1px solid #374151',
            borderRadius: 6,
            padding: '8px 12px',
            color: '#e2e8f0',
            fontSize: 13,
            outline: 'none',
          }}
        />
      </div>
      <div style={{ flex: 1, overflow: 'auto', padding: '8px 0' }}>
        {filtered.map(pkg => (
          <div
            key={pkg.name}
            onClick={() => onSelect(pkg)}
            style={{
              padding: '8px 16px',
              cursor: 'pointer',
              background: selected?.name === pkg.name ? '#1e3a5f' : 'transparent',
              borderLeft: selected?.name === pkg.name ? '3px solid #3b82f6' : '3px solid transparent',
              fontSize: 13,
              color: pkg.depth === 0 ? '#fff' : '#9ca3af',
              fontWeight: pkg.depth === 0 ? 600 : 400,
            }}
          >
            <div style={{ marginBottom: 2 }}>{pkg.name}</div>
            <div style={{ display: 'flex', gap: 8, fontSize: 11, color: '#6b7280' }}>
              <span>depth {pkg.depth}</span>
              <span style={{
                color: pkg.riskLevel === 'high' ? '#ef4444' : pkg.riskLevel === 'medium' ? '#f59e0b' : '#22c55e',
              }}>
                {pkg.riskLevel}
              </span>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div style={{ padding: '16px', fontSize: 13, color: '#6b7280', textAlign: 'center' }}>
            No packages match
          </div>
        )}
      </div>
    </div>
  );
}