import { MONO, colors } from '../shared/theme.ts';

const viewOptions = ['Reference', 'Calculator', 'Graph'];

export default function Sidebar({
  workflow,
  activeNodeId,
  onNodeSelect,
  onViewChange,
  currentView,
}) {
  return (
    <div
      style={{
        width: 220,
        minWidth: 220,
        borderRight: `1px solid ${colors.border}`,
        display: 'flex',
        flexDirection: 'column',
        fontFamily: MONO,
      }}
    >
      {/* Node list */}
      <div style={{ flex: 1, padding: '8px 0', overflowY: 'auto' }}>
        {workflow.nodes.map((node) => {
          const isActive = node.id === activeNodeId;
          return (
            <div
              key={node.id}
              onClick={() => onNodeSelect(node.id)}
              style={{
                padding: '8px 16px',
                fontSize: 10,
                cursor: 'pointer',
                color: isActive ? colors.eq : colors.textDim,
                background: isActive ? colors.surface : 'transparent',
                borderLeft: isActive
                  ? `2px solid ${colors.accent}`
                  : '2px solid transparent',
                transition: 'all 0.1s ease',
                lineHeight: 1.5,
              }}
            >
              <span style={{ color: colors.info, marginRight: 6 }}>
                §{node.sectionRef}
              </span>
              {node.title}
            </div>
          );
        })}
      </div>

      {/* View toggle */}
      {onViewChange && (
        <div
          style={{
            borderTop: `1px solid ${colors.border}`,
            padding: '8px',
            display: 'flex',
            gap: 4,
          }}
        >
          {viewOptions.map((view) => {
            const isActive = currentView === view.toLowerCase();
            return (
              <button
                key={view}
                onClick={() => onViewChange(view)}
                style={{
                  flex: 1,
                  padding: '6px 0',
                  fontSize: 9,
                  fontFamily: MONO,
                  letterSpacing: 0.5,
                  cursor: 'pointer',
                  border: `1px solid ${isActive ? colors.accent : colors.border}`,
                  background: isActive ? colors.accentDim : colors.surface,
                  color: isActive ? colors.accent : colors.textDim,
                  transition: 'all 0.1s ease',
                }}
              >
                {view}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
