import { WorkflowDef, WorkflowNode, EquationDef } from '../schema/types';
import {
  CalcSheet,
  CalcSheetStep,
  CalcSheetDecision,
  CalcSheetEntry,
  CalcSheetInput,
  CalcSheetResult,
} from '../schema/calc-sheet';
import { evaluateCondition, evaluateExpression, substituteValues } from './evaluate';

interface CalcOptions {
  projectInfo?: {
    projectName?: string;
    member?: string;
    loadCase?: string;
    engineer?: string;
  };
  demandMoment?: number;
  designMethod?: 'LRFD' | 'ASD';
}

/**
 * Generates a complete calc sheet by walking the workflow graph.
 */
export function generateCalcSheet(
  workflow: WorkflowDef,
  inputs: Record<string, number>,
  options: CalcOptions = {},
): CalcSheet {
  const context: Record<string, number> = {};
  const steps: CalcSheetEntry[] = [];
  let stepNumber = 0;

  // 1. Load constants from all nodes
  for (const node of workflow.nodes) {
    for (const v of node.variables) {
      if (v.source === 'constant' && v.defaultValue !== undefined) {
        context[v.symbol] = v.defaultValue;
      }
    }
  }

  // 2. Load user inputs (override any defaults)
  for (const [k, v] of Object.entries(inputs)) {
    context[k] = v;
  }

  // 3. Resolve computation order
  const order = resolveOrder(workflow);

  // 4. Walk nodes in order
  for (const nodeId of order) {
    const node = workflow.nodes.find((n) => n.id === nodeId);
    if (!node) continue;

    // Skip section-type nodes that are alternatives (user picks the right Fcre path)
    // For now, compute all equations that have their inputs satisfied
    const nodeSteps = computeNode(node, context, stepNumber);
    for (const step of nodeSteps) {
      steps.push(step);
      stepNumber = step.stepNumber + 1;
    }
  }

  // 5. Build input list
  const calcInputs: CalcSheetInput[] = Object.entries(inputs).map(([symbol, value]) => {
    const varDef = findVariable(workflow, symbol);
    return {
      symbol,
      value,
      unit: varDef?.unit ?? '',
      source: 'User input',
      description: varDef?.name ?? symbol,
    };
  });

  // 6. Compute final results
  const { Mne, Mnl, Mnd, My } = context;
  const phi_b = workflow.safetyFactors.LRFD.phi_b;
  const Omega_b = workflow.safetyFactors.ASD.Omega_b;

  const limitStates = [
    { name: 'LTB (Mne)', value: Mne },
    { name: 'Local (Mnl)', value: Mnl },
    { name: 'Distortional (Mnd)', value: Mnd },
  ].filter((ls) => ls.value !== undefined && isFinite(ls.value));

  const governing = limitStates.reduce((min, ls) =>
    ls.value < min.value ? ls : min,
    limitStates[0] || { name: 'N/A', value: 0 },
  );

  const Mn = governing.value;
  const phi_b_Mn = phi_b * Mn;
  const Mn_over_Omega = Mn / Omega_b;

  const results: CalcSheetResult[] = limitStates.map((ls) => {
    const result: CalcSheetResult = {
      symbol: ls.name.split(' ')[0],
      value: ls.value,
      unit: 'kip-in',
      governingLimitState: governing.name,
    };
    if (options.demandMoment !== undefined) {
      const capacity =
        options.designMethod === 'ASD' ? ls.value / Omega_b : phi_b * ls.value;
      result.passFail = {
        demandValue: options.demandMoment,
        demandSymbol: 'Mu',
        ratio: options.demandMoment / capacity,
        pass: options.demandMoment <= capacity,
      };
    }
    return result;
  });

  return {
    id: crypto.randomUUID ? crypto.randomUUID() : `cs-${Date.now()}`,
    timestamp: new Date().toISOString(),
    workflowId: workflow.id,
    workflowTitle: workflow.title,
    standard: workflow.standard,
    projectInfo: options.projectInfo,
    inputs: calcInputs,
    steps,
    results,
    summary: {
      governingCapacity: Mn,
      unit: 'kip-in',
      governingLimitState: governing.name,
      phi_b_Mn,
      Mn_over_Omega,
    },
  };
}

/**
 * Computes a single node's equations, recording steps and decisions.
 */
function computeNode(
  node: WorkflowNode,
  context: Record<string, number>,
  startStep: number,
): CalcSheetEntry[] {
  const entries: CalcSheetEntry[] = [];
  let step = startStep;
  const computedEquationIds = new Set<string>();
  const branchEquationIds = new Set(node.decision?.branches.map((branch) => branch.equationId) ?? []);

  const computeAvailableEquations = (equations: EquationDef[]) => {
    let progressed = true;

    // Re-run the node until no more equations become satisfiable from prior outputs.
    while (progressed) {
      progressed = false;

      for (const eq of equations) {
        if (computedEquationIds.has(eq.id) || !hasAllInputs(eq, context)) continue;

        const result = computeEquation(eq, context, step, node);
        entries.push(result);
        computedEquationIds.add(eq.id);
        step++;
        progressed = true;
      }
    }
  };

  if (node.decision) {
    computeAvailableEquations(node.equations.filter((eq) => !branchEquationIds.has(eq.id)));

    const param = node.decision.parameter;
    const paramValue = context[param];

    if (paramValue !== undefined && isFinite(paramValue)) {
      const branchResults = node.decision.branches.map((branch) => {
        let satisfied = false;
        try {
          satisfied = evaluateCondition(branch.condition, context);
        } catch {
          satisfied = false;
        }
        return {
          conditionLabel: branch.conditionLabel,
          conditionSubstituted: substituteValues(branch.condition, context),
          satisfied,
        };
      });

      const selectedIdx = branchResults.findIndex((b) => b.satisfied);
      const selectedBranch = selectedIdx >= 0 ? node.decision.branches[selectedIdx] : null;

      const decision: CalcSheetDecision = {
        type: 'decision',
        stepNumber: step,
        nodeId: node.id,
        sectionRef: node.sectionRef,
        parameter: param,
        parameterValue: paramValue,
        branches: branchResults,
        selectedBranch: selectedBranch?.resultLabel ?? 'NONE',
        selectedEquationId: selectedBranch?.equationId ?? '',
        reasoning: selectedBranch
          ? `${param} = ${paramValue.toFixed(2)} → ${selectedBranch.conditionLabel} → ${selectedBranch.resultLabel}`
          : `Could not determine regime for ${param} = ${paramValue}`,
      };
      entries.push(decision);
      step++;

      // Only compute the selected equation
      if (selectedBranch) {
        const eq = node.equations.find((e) => e.id === selectedBranch.equationId);
        if (eq && !computedEquationIds.has(eq.id) && hasAllInputs(eq, context)) {
          const result = computeEquation(eq, context, step, node);
          entries.push(result);
          computedEquationIds.add(eq.id);
          step++;
        }
      }
    }

    return entries;
  }

  computeAvailableEquations(node.equations);

  return entries;
}

function computeEquation(
  eq: EquationDef,
  context: Record<string, number>,
  stepNumber: number,
  node: WorkflowNode,
): CalcSheetStep {
  const value = evaluateExpression(eq.compute, context);
  context[eq.output] = value;

  const inputValues: Record<string, number> = {};
  for (const sym of eq.inputs) {
    if (context[sym] !== undefined) inputValues[sym] = context[sym];
  }

  return {
    type: 'calculation',
    stepNumber,
    nodeId: node.id,
    sectionRef: node.sectionRef,
    title: eq.label,
    equationId: eq.id,
    equationLatex: eq.latex,
    equationPlain: eq.plain,
    substituted: substituteValues(eq.plain, inputValues),
    result: {
      symbol: eq.output,
      value,
      unit: findUnit(node, eq.output),
    },
  };
}

function hasAllInputs(eq: EquationDef, context: Record<string, number>): boolean {
  return eq.inputs.every((sym) => context[sym] !== undefined && isFinite(context[sym]));
}

function findVariable(workflow: WorkflowDef, symbol: string) {
  for (const node of workflow.nodes) {
    const v = node.variables.find((v) => v.symbol === symbol);
    if (v) return v;
  }
  return null;
}

function findUnit(node: WorkflowNode, symbol: string): string {
  const v = node.variables.find((v) => v.symbol === symbol);
  return v?.unit ?? '';
}

/**
 * Resolves computation order via topological sort.
 * Nodes with 'requires' edges must be computed first.
 */
function resolveOrder(workflow: WorkflowDef): string[] {
  const nodeMap = new Map(workflow.nodes.map((n) => [n.id, n]));
  const inDegree = new Map<string, number>();
  const adj = new Map<string, string[]>();

  for (const node of workflow.nodes) {
    if (!inDegree.has(node.id)) inDegree.set(node.id, 0);
    if (!adj.has(node.id)) adj.set(node.id, []);
  }

  // Build dependency graph: if A 'requires' B, then B must come before A
  for (const node of workflow.nodes) {
    for (const edge of node.edges) {
      if (edge.type === 'requires') {
        // node requires edge.targetId → edge.targetId must come first
        adj.get(edge.targetId)?.push(node.id);
        inDegree.set(node.id, (inDegree.get(node.id) ?? 0) + 1);
      }
    }
  }

  // Kahn's algorithm
  const queue: string[] = [];
  for (const [id, deg] of inDegree) {
    if (deg === 0) queue.push(id);
  }

  const order: string[] = [];
  while (queue.length > 0) {
    const current = queue.shift()!;
    order.push(current);
    for (const next of adj.get(current) ?? []) {
      const newDeg = (inDegree.get(next) ?? 1) - 1;
      inDegree.set(next, newDeg);
      if (newDeg === 0) queue.push(next);
    }
  }

  // Add any nodes not in the dependency graph (orphans)
  for (const node of workflow.nodes) {
    if (!order.includes(node.id)) order.push(node.id);
  }

  return order;
}
