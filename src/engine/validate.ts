import { WorkflowDef, VariableDef } from '../schema/types';

export interface ValidationResult {
  valid: boolean;
  missing: string[];
  warnings: string[];
}

/**
 * Collects all required input variables for a workflow (source === 'input', no defaultValue).
 */
export function getRequiredInputs(workflow: WorkflowDef, nodeIds?: string[]): VariableDef[] {
  const seen = new Set<string>();
  const inputs: VariableDef[] = [];

  const nodes = nodeIds
    ? workflow.nodes.filter((n) => nodeIds.includes(n.id))
    : workflow.nodes;

  for (const node of nodes) {
    for (const v of node.variables) {
      if (v.source === 'input' && !seen.has(v.symbol)) {
        seen.add(v.symbol);
        inputs.push(v);
      }
    }
  }
  return inputs;
}

/**
 * Validates that all required inputs are present and numeric.
 */
export function validateInputs(
  workflow: WorkflowDef,
  inputs: Record<string, number>,
  nodeIds?: string[],
): ValidationResult {
  const required = getRequiredInputs(workflow, nodeIds);
  const missing: string[] = [];
  const warnings: string[] = [];

  // Add constants with defaults to the check context
  const allVars = new Map<string, VariableDef>();
  for (const node of workflow.nodes) {
    for (const v of node.variables) {
      allVars.set(v.symbol, v);
    }
  }

  for (const v of required) {
    if (v.defaultValue !== undefined) continue; // Has a default, not strictly required
    if (!(v.symbol in inputs)) {
      missing.push(v.symbol);
    } else if (typeof inputs[v.symbol] !== 'number' || !isFinite(inputs[v.symbol])) {
      warnings.push(`${v.symbol}: invalid numeric value`);
    }
  }

  // Range warnings
  if ('Fy' in inputs && inputs.Fy <= 0) warnings.push('Fy must be positive');
  if ('Sf' in inputs && inputs.Sf <= 0) warnings.push('Sf must be positive');
  if ('Ly' in inputs && inputs.Ly <= 0) warnings.push('Ly must be positive');

  return { valid: missing.length === 0 && warnings.length === 0, missing, warnings };
}
