// ─── Variable Definition ───
export interface VariableDef {
  symbol: string;
  name: string;
  unit: string;
  source: 'input' | 'computed' | 'constant' | 'lookup';
  defaultValue?: number;
  description?: string;
}

// ─── Equation Definition ───
export interface EquationDef {
  id: string;
  label: string;
  latex: string;
  plain: string;
  compute: string;
  inputs: string[];
  output: string;
}

// ─── Decision Logic ───
export interface DecisionBranch {
  condition: string;
  conditionLabel: string;
  targetNodeId: string;
  resultLabel: string;
  equationId: string;
}

export interface DecisionDef {
  parameter: string;
  branches: DecisionBranch[];
}

// ─── Graph Edges ───
export interface NodeEdge {
  targetId: string;
  label?: string;
  type: 'requires' | 'feeds_into' | 'decision';
}

// ─── Display Hints ───
export interface DisplayHints {
  variant: 'default' | 'yield' | 'inelastic' | 'elastic' | 'section' | 'summary';
  color?: string;
  graphPosition?: { x: number; y: number };
}

// ─── Workflow Node ───
export interface WorkflowNode {
  id: string;
  title: string;
  sectionRef: string;
  description: string;
  variables: VariableDef[];
  equations: EquationDef[];
  decision?: DecisionDef;
  edges: NodeEdge[];
  display: DisplayHints;
  notes?: string[];
}

// ─── Workflow Definition ───
export interface WorkflowDef {
  id: string;
  title: string;
  standard: string;
  chapter: string;
  version: string;
  nodes: WorkflowNode[];
  entryNodeId: string;
  safetyFactors: {
    LRFD: { phi_b: number };
    ASD: { Omega_b: number };
  };
}
