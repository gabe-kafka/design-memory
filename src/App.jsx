import { useState } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { cfsLtbWorkflow } from './schema/workflows/cfs-ltb';
import AppShell from './components/layout/AppShell';
import Header from './components/layout/Header';
import Sidebar from './components/layout/Sidebar';
import WorkflowView from './components/workflow/WorkflowView';
import CalcSheetPage from './pages/CalcSheetPage';
import GraphPage from './pages/GraphPage';
import { colors, MONO } from './components/shared/theme';

export default function App() {
  const workflow = cfsLtbWorkflow;
  const [activeNodeId, setActiveNodeId] = useState(workflow.nodes[0]?.id ?? '');
  const [currentView, setCurrentView] = useState('reference');
  const navigate = useNavigate();

  const handleViewChange = (view) => {
    const v = view.toLowerCase();
    setCurrentView(v);
    if (v === 'calculator') navigate('/calc');
    else if (v === 'graph') navigate('/graph');
    else navigate('/');
  };

  return (
    <AppShell>
      <Header workflow={workflow} />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar
          workflow={workflow}
          activeNodeId={activeNodeId}
          onNodeSelect={(id) => {
            setActiveNodeId(id);
            setCurrentView('reference');
            navigate('/');
          }}
          onViewChange={handleViewChange}
          currentView={currentView}
        />
        <div style={{ flex: 1, overflow: 'auto' }}>
          <Routes>
            <Route
              path="/"
              element={
                <WorkflowView
                  workflow={workflow}
                  activeNodeId={activeNodeId}
                  onNodeSelect={setActiveNodeId}
                />
              }
            />
            <Route path="/calc" element={<CalcSheetPage />} />
            <Route path="/graph" element={<GraphPage workflow={workflow} onNodeSelect={(id) => { setActiveNodeId(id); setCurrentView('reference'); navigate('/'); }} />} />
          </Routes>
        </div>
      </div>
    </AppShell>
  );
}
