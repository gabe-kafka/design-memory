import SectionRef from './SectionRef.jsx';
import EquationBlock from './EquationBlock.jsx';
import RegimeCards from './RegimeCards.jsx';
import VariableTable from './VariableTable.jsx';
import { MONO, colors } from '../shared/theme.ts';

export default function WorkflowView({ workflow, activeNodeId, onNodeSelect }) {
  const node = workflow.nodes.find((n) => n.id === activeNodeId);
  if (!node) return null;

  return (
    <div style={{ flex: 1, padding: '20px 28px', maxWidth: 800, overflowY: 'auto' }}>
      {/* Title bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          gap: 10,
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: 1.5,
          color: colors.eq,
          marginBottom: 16,
          paddingBottom: 8,
          borderBottom: `1px solid ${colors.border}`,
          fontFamily: MONO,
        }}
      >
        <span>{node.title.toUpperCase()}</span>
        <SectionRef section={node.sectionRef} />
      </div>

      {/* Description */}
      {node.description && (
        <div
          style={{
            marginBottom: 16,
            color: colors.textMuted,
            fontSize: 12,
            fontFamily: MONO,
            lineHeight: 1.7,
          }}
        >
          {node.description}
        </div>
      )}

      {/* Decision / Regime Cards */}
      {node.decision && <RegimeCards node={node} />}

      {/* Equations */}
      {node.equations.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          {node.equations.length > 2 ? (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: node.equations.length > 3 ? '1fr 1fr' : '1fr',
                gap: 8,
              }}
            >
              {node.equations.map((eq) => (
                <EquationBlock key={eq.id} equation={eq} />
              ))}
            </div>
          ) : (
            node.equations.map((eq) => (
              <EquationBlock key={eq.id} equation={eq} />
            ))
          )}
        </div>
      )}

      {/* Variable Table */}
      {node.variables.length > 0 && <VariableTable variables={node.variables} />}

      {/* Notes */}
      {node.notes && node.notes.length > 0 && (
        <div
          style={{
            marginTop: 16,
            padding: '10px 12px',
            background: colors.surface,
            border: `1px solid ${colors.border}`,
            fontFamily: MONO,
            fontSize: 10,
            color: colors.textMuted,
            lineHeight: 1.7,
          }}
        >
          {node.notes.map((note, i) => (
            <div key={i} style={{ display: 'flex', gap: 8 }}>
              <span style={{ color: colors.textDim }}>{'>'}</span>
              <span>{note}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
