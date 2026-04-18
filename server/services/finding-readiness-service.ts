import type Database from "better-sqlite3";
import type { FindingReadiness } from "../contracts/findings";
import { evaluateReadiness, type ReadinessInput } from "./readiness-service";

type PolicyRuleRow = {
  rule_type: string;
  title: string;
  description: string;
};

export type AssembleFindingReadinessInput = {
  findingId: number;
  programId: number;
  summary: string;
  reproductionSteps: string;
  impactStatement: string;
  linkedScopeAssetIds: number[];
};

export type FindingReadinessService = {
  assembleForFinding(input: AssembleFindingReadinessInput): FindingReadiness;
};

export function createFindingReadinessService(db: Database.Database): FindingReadinessService {
  const selectPolicyRules = db.prepare(`
    select rule_type, title, description
    from policy_rules
    where program_id = ?
    order by id
  `);

  const selectEvidenceCount = db.prepare(`
    select count(*) as count
    from evidence_items
    where finding_id = ?
  `);

  function assembleReadinessInput(input: AssembleFindingReadinessInput): ReadinessInput {
    const policyRules = selectPolicyRules.all(input.programId) as PolicyRuleRow[];
    const evidenceRow = selectEvidenceCount.get(input.findingId) as { count: number } | undefined;

    return {
      summary: input.summary,
      reproductionSteps: input.reproductionSteps,
      impactStatement: input.impactStatement,
      evidenceCount: evidenceRow?.count ?? 0,
      linkedScopeAssetIds: [...new Set(input.linkedScopeAssetIds)],
      policyRules: policyRules.map((rule) => ({
        ruleType: rule.rule_type,
        title: rule.title,
        description: rule.description,
      })),
    };
  }

  return {
    assembleForFinding(input: AssembleFindingReadinessInput): FindingReadiness {
      return evaluateReadiness(assembleReadinessInput(input));
    },
  };
}
