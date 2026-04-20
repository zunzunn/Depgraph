import { useState, useEffect } from 'react';
import type { AnalysisResult } from '../../engine/types';

export function useGraph() {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/graph.json')
      .then(res => {
        if (!res.ok) throw new Error('No workspace found. Run depgraph --serve from a monorepo root.');
        return res.json();
      })
      .then(data => {
        setAnalysis(data as AnalysisResult);
        setLoading(false);
      })
      .catch(e => {
        setError(e instanceof Error ? e.message : 'Failed to load graph');
        setLoading(false);
      });
  }, []);

  return { analysis, loading, error };
}