/**
 * Safe expression evaluator for workflow equations.
 * Uses Function constructor with a whitelisted Math context.
 */

const MATH_CONTEXT: Record<string, unknown> = {
  Math,
  PI: Math.PI,
  sqrt: Math.sqrt,
  pow: Math.pow,
  abs: Math.abs,
  min: Math.min,
  max: Math.max,
  log: Math.log,
  log10: Math.log10,
  ceil: Math.ceil,
  floor: Math.floor,
  round: Math.round,
};

export function evaluateExpression(
  expression: string,
  variables: Record<string, number>,
): number {
  try {
    const result = runExpression(expression, variables);
    if (typeof result !== 'number' || !isFinite(result)) {
      throw new Error(`Expression evaluated to invalid number: ${result}`);
    }
    return result;
  } catch (err) {
    throw new Error(
      `Failed to evaluate "${expression}": ${err instanceof Error ? err.message : err}`,
    );
  }
}

export function evaluateCondition(
  expression: string,
  variables: Record<string, number>,
): boolean {
  try {
    const result = runExpression(expression, variables);
    if (typeof result !== 'boolean') {
      throw new Error(`Condition evaluated to non-boolean value: ${result}`);
    }
    return result;
  } catch (err) {
    throw new Error(
      `Failed to evaluate condition "${expression}": ${err instanceof Error ? err.message : err}`,
    );
  }
}

/**
 * Substitutes variable names with their numeric values in a plain-text expression.
 * Returns a string like "1.0 * 4.32 * 2.1 * sqrt(45.6 * 128.3) / 3.45"
 */
export function substituteValues(
  plainExpression: string,
  variables: Record<string, number>,
): string {
  let substituted = plainExpression;
  // Sort by symbol length descending to avoid partial replacements (e.g., "Sf" before "S")
  const sortedSymbols = Object.keys(variables).sort((a, b) => b.length - a.length);
  for (const symbol of sortedSymbols) {
    const value = variables[symbol];
    const formatted = Number.isInteger(value) ? value.toString() : value.toFixed(4).replace(/0+$/, '').replace(/\.$/, '');
    // Replace whole-word occurrences only
    substituted = substituted.replace(new RegExp(`\\b${escapeRegex(symbol)}\\b`, 'g'), formatted);
  }
  return substituted;
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function runExpression(
  expression: string,
  variables: Record<string, number>,
): unknown {
  const context = { ...MATH_CONTEXT, ...variables };
  const keys = Object.keys(context);
  const values = Object.values(context);
  const fn = new Function(...keys, `"use strict"; return (${expression});`);
  return fn(...values);
}
