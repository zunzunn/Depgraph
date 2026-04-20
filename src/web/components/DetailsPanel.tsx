import type { PackageNode } from '../../engine/types';

interface Props {
  selected: PackageNode | null;
}

export default function DetailsPanel({ selected }: Props) {
  if (!selected) {
    return (
      <div style={{
        width: 280,
        borderLeft: '1px solid #1f2937',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#4b5563',
        fontSize: 13,
        background: '#111827',
      }}>
        Click a package to see details
      </div>
    );
  }

  const copyTests = () => {
    const cmd = `pnpm --filter ${selected.name} test`;
    navigator.clipboard.writeText(cmd).catch(() => {});
  };

  return (
    <div style={{
      width: 280,
      borderLeft: '1px solid #1f2937',
      padding: 20,
      background: '#111827',
      overflow: 'auto',
    }}>
      <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>{selected.name}</div>

      <div style={{ display: 'grid', gap: 12 }}>
        <div>
          <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Depth</div>
          <div style={{ fontSize: 13 }}>{selected.depth}</div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Risk Level</div>
          <div style={{
            fontSize: 13,
            fontWeight: 600,
            color: selected.riskLevel === 'high' ? '#ef4444' : selected.riskLevel === 'medium' ? '#f59e0b' : '#22c55e',
          }}>
            {selected.riskLevel.toUpperCase()}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Path</div>
          <div style={{ fontSize: 12, color: '#9ca3af', fontFamily: 'monospace' }}>{selected.path}</div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Depends On</div>
          <div style={{ fontSize: 12 }}>
            {selected.dependencies.length === 0 ? (
              <span style={{ color: '#4b5563' }}>none</span>
            ) : (
              selected.dependencies.map(d => (
                <div key={d} style={{ marginBottom: 2 }}>{d}</div>
              ))
            )}
          </div>
        </div>
      </div>

      <button
        onClick={copyTests}
        style={{
          marginTop: 20,
          width: '100%',
          padding: '10px 16px',
          background: '#1a4b8c',
          border: '1px solid #3b82f6',
          borderRadius: 6,
          color: '#fff',
          fontSize: 13,
          cursor: 'pointer',
          fontWeight: 600,
        }}
      >
        Copy test command
      </button>
    </div>
  );
}