export type PolicyRule = {
  ruleType: string;
  title: string;
  description: string;
};

export type ReadinessInput = {
  title: string;
  summary: string;
  reproductionSteps: string;
  impactStatement: string;
  evidenceCount: number;
  linkedScopeAssetIds: number[];
  policyRules: PolicyRule[];
};

export function evaluateReadiness(input: ReadinessInput) {
  const blockers: string[] = [];

  if (!input.summary.trim()) blockers.push("Add a summary before submission.");
  if (!input.reproductionSteps.trim()) blockers.push("Add reproduction steps before submission.");
  if (!input.impactStatement.trim()) blockers.push("Add an impact statement before submission.");
  if (input.evidenceCount === 0) blockers.push("Attach at least one evidence item before submission.");
  if (input.linkedScopeAssetIds.length === 0) blockers.push("Link at least one in-scope asset before submission.");

  const warnings = input.policyRules
    .filter((rule) => rule.ruleType === "exclusion")
    .map((rule) => `Check exclusion: ${rule.title}`);

  return { ready: blockers.length === 0, blockers, warnings };
}
