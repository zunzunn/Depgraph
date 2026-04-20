import { useCallback, useEffect, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import dagre from 'dagre';
import type { PackageNode, AnalysisResult } from '../../engine/types';

interface Props {
  analysis: AnalysisResult | null;
  selected: PackageNode | null;
  onSelect: (pkg: PackageNode) => void;
  depthFilter: number | null;
}

const NODE_WIDTH = 160;
const NODE_HEIGHT = 50;

function getLayoutedNodes(nodes: Node[], edges: Edge[]): Node[] {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: 'TB', ranksep: 80, nodesep: 40 });

  nodes.forEach(node => {
    g.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  });

  edges.forEach(edge => {
    g.setEdge(edge.source, edge.target);
  });

  dagre.layout(g);

  return nodes.map(node => {
    const pos = g.node(node.id);
    return {
      ...node,
      position: {
        x: pos.x - NODE_WIDTH / 2,
        y: pos.y - NODE_HEIGHT / 2,
      },
    };
  });
}

function buildNodesAndEdges(analysis: AnalysisResult | null, selected: PackageNode | null, depthFilter: number | null): { nodes: Node[]; edges: Edge[] } {
  if (!analysis) return { nodes: [], edges: [] };

  const pkgs = depthFilter !== null
    ? analysis.affected.filter(p => p.depth <= depthFilter)
    : analysis.affected;

  const nodes: Node[] = pkgs.map(pkg => ({
    id: pkg.name,
    data: { label: pkg.name, pkg },
    position: { x: 0, y: 0 },
    style: {
      background: selected?.name === pkg.name ? '#1a4b8c' : '#1e3a5f',
      border: `2px solid ${selected?.name === pkg.name ? '#3b82f6' : '#60a5fa'}`,
      borderRadius: 8,
      padding: '10px 16px',
      color: '#e2e8f0',
      fontSize: 12,
      fontWeight: 600,
      minWidth: NODE_WIDTH,
      boxShadow: selected?.name === pkg.name ? '0 0 20px rgba(59,130,246,0.5)' : 'none',
    },
  }));

  // Changed node at top
  nodes.push({
    id: analysis.changed,
    data: { label: analysis.changed, pkg: { name: analysis.changed, depth: 0, riskLevel: 'high' as const } },
    position: { x: 0, y: 0 },
    style: {
      background: '#1a4b8c',
      border: '3px solid #3b82f6',
      borderRadius: 8,
      padding: '12px 20px',
      color: '#fff',
      fontSize: 13,
      fontWeight: 700,
      minWidth: NODE_WIDTH,
      boxShadow: selected?.name === analysis.changed ? '0 0 20px rgba(59,130,246,0.5)' : 'none',
    },
  });

  const edges: Edge[] = [];
  for (const pkg of pkgs) {
    for (const dep of pkg.dependencies) {
      const depExists = analysis.affected.some(p => p.name === dep) || dep === analysis.changed;
      if (depExists) {
        const highlighted = selected?.name === dep || selected?.name === pkg.name;
        edges.push({
          id: `${dep}-${pkg.name}`,
          source: dep,
          target: pkg.name,
          style: {
            stroke: highlighted ? '#3b82f6' : '#374151',
            strokeWidth: highlighted ? 2 : 1,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: highlighted ? '#3b82f6' : '#374151',
          },
        });
      }
    }
  }

  return { nodes, edges };
}

export default function GraphView({ analysis, selected, onSelect, depthFilter }: Props) {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  useEffect(() => {
    const { nodes: rawNodes, edges: rawEdges } = buildNodesAndEdges(analysis, selected, depthFilter);
    if (rawNodes.length === 0) return;
    const layouted = getLayoutedNodes(rawNodes, rawEdges);
    setNodes(layouted);
    setEdges(rawEdges);
  }, [analysis, selected, depthFilter, setNodes, setEdges]);

  const onNodeClick = useCallback((_: unknown, node: Node) => {
    if (node.data?.pkg) {
      onSelect(node.data.pkg as PackageNode);
    }
  }, [onSelect]);

  if (!analysis) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0f1a', color: '#4b5563', fontSize: 14 }}>
        No packages to display
      </div>
    );
  }

  return (
    <div style={{ flex: 1, background: '#0a0f1a' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        fitView
        fitViewOptions={{ padding: 0.2 }}
      >
        <Background color="#1f2937" gap={20} />
        <Controls style={{ background: '#111827', border: '1px solid #1f2937' }} />
      </ReactFlow>
    </div>
  );
}