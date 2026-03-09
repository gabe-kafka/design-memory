export interface CalcSheetInput {
  symbol: string;
  value: number;
  unit: string;
  source: string;
  description: string;
}

export interface CalcSheetStep {
  type: 'calculation';
  stepNumber: number;
  nodeId: string;
  sectionRef: string;
  title: string;
  equationId: string;
  equationLatex: string;
  equationPlain: string;
  substituted: string;
  result: { symbol: string; value: number; unit: string };
  intermediates?: { symbol: string; value: number; unit: string }[];
}

export interface CalcSheetDecision {
  type: 'decision';
  stepNumber: number;
  nodeId: string;
  sectionRef: string;
  parameter: string;
  parameterValue: number;
  branches: {
    conditionLabel: string;
    conditionSubstituted: string;
    satisfied: boolean;
  }[];
  selectedBranch: string;
  selectedEquationId: string;
  reasoning: string;
}

export type CalcSheetEntry = CalcSheetStep | CalcSheetDecision;

export interface CalcSheetResult {
  symbol: string;
  value: number;
  unit: string;
  governingLimitState: string;
  passFail?: {
    demandValue: number;
    demandSymbol: string;
    ratio: number;
    pass: boolean;
  };
}

export interface CalcSheet {
  id: string;
  timestamp: string;
  workflowId: string;
  workflowTitle: string;
  standard: string;
  projectInfo?: {
    projectName?: string;
    member?: string;
    loadCase?: string;
    engineer?: string;
  };
  inputs: CalcSheetInput[];
  steps: CalcSheetEntry[];
  results: CalcSheetResult[];
  summary: {
    governingCapacity: number;
    unit: string;
    governingLimitState: string;
    phi_b_Mn: number;
    Mn_over_Omega: number;
  };
}
