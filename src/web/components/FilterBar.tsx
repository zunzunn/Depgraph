interface Props {
  depthFilter: number | null;
  onFilterChange: (depth: number | null) => void;
}

export default function FilterBar({ depthFilter, onFilterChange }: Props) {
  const filters = [
    { label: 'All', value: null },
    { label: 'Depth 0-1', value: 1 },
    { label: 'Depth 0-2', value: 2 },
    { label: 'Depth 0-3+', value: 3 },
  ];

  return (
    <div style={{
      display: 'flex',
      gap: 8,
      padding: '8px 20px',
      borderBottom: '1px solid #1f2937',
      background: '#0d1117',
    }}>
      {filters.map(f => (
        <button
          key={String(f.value)}
          onClick={() => onFilterChange(f.value)}
          style={{
            padding: '4px 12px',
            fontSize: 12,
            borderRadius: 4,
            border: '1px solid',
            cursor: 'pointer',
            fontWeight: 500,
            background: depthFilter === f.value ? '#1e3a5f' : 'transparent',
            borderColor: depthFilter === f.value ? '#3b82f6' : '#374151',
            color: depthFilter === f.value ? '#60a5fa' : '#6b7280',
          }}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
}