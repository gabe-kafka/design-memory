import { useMemo, useCallback } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { colors, MONO } from '../../../components/shared/theme';

const REGIME_COLORS = {
  yield: colors.yield,
  inelastic: colors.inelastic,
  elastic: colors.elastic,
  section: colors.info,
  summary: colors.accent,
  default: colors.text,
};

function GraphNodeComponent({ data }) {
  const borderColor = REGIME_COLORS[data.variant] || colors.border;
  return (
    <div
      style={{
        background: colors.surface,
        border: `1px solid ${borderColor}`,
        padding: '10px 14px',
        fontFamily: MONO,
        minWidth: 180,
        maxWidth: 240,
      }}
    >
      <div style={{ fontSize: 9, color: colors.info, marginBottom: 4 }}>
        §{data.sectionRef}
      </div>
      <div style={{ fontSize: 11, color: colors.eq, fontWeight: 700, lineHeight: 1.4 }}>
        {data.title}
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
        {data.equationCount > 0 && (
          <span style={{ fontSize: 9, color: colors.textDim }}>
            {data.equationCount} eq{data.equationCount > 1 ? 's' : ''}
          </span>
        )}
        {data.hasDecision && (
          <span style={{ fontSize: 9, color: colors.warn }}>⑂ decision</span>
        )}
      </div>
    </div>
  );
}

const nodeTypes = { workflowNode: GraphNodeComponent };

const EDGE_COLORS = {
  requires: colors.info,
  feeds_into: colors.accent,
  decision: colors.warn,
};

export default function GraphPage({ workflow, onNodeSelect }) {
  const { initialNodes, initialEdges } = useMemo(() => {
    const nodes = workflow.nodes.map((node) => ({
      id: node.id,
      type: 'workflowNode',
      position: node.display.graphPosition || { x: 0, y: 0 },
      data: {
        title: node.title,
        sectionRef: node.sectionRef,
        variant: node.display.variant,
        equationCount: node.equations.length,
        hasDecision: !!node.decision,
      },
    }));

    const edges = workflow.nodes.flatMap((node) =>
      node.edges.map((edge) => ({
        id: `${node.id}-${edge.targetId}-${edge.type}`,
        source: edge.type === 'requires' ? edge.targetId : node.id,
        target: edge.type === 'requires' ? node.id : edge.targetId,
        label: edge.label,
        animated: edge.type === 'decision',
        style: { stroke: EDGE_COLORS[edge.type] || colors.border, strokeWidth: 1.5 },
        labelStyle: { fontFamily: MONO, fontSize: 9, fill: colors.textDim },
        labelBgStyle: { fill: colors.bg, fillOpacity: 0.8 },
      })),
    );

    return { initialNodes: nodes, initialEdges: edges };
  }, [workflow]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const handleNodeClick = useCallback(
    (_, node) => {
      if (onNodeSelect) onNodeSelect(node.id);
    },
    [onNodeSelect],
  );

  return (
    <div style={{ width: '100%', height: '100%', background: colors.bg }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.3}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
        style={{ background: colors.bg }}
      >
        <Background color={colors.border} gap={20} size={1} />
        <Controls
          style={{ background: colors.surface, border: `1px solid ${colors.border}` }}
        />
        <MiniMap
          nodeColor={() => colors.surface}
          maskColor="rgba(0,0,0,0.7)"
          style={{ background: colors.bg, border: `1px solid ${colors.border}` }}
        />
      </ReactFlow>
    </div>
  );
}
