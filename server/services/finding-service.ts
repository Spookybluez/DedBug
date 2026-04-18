import type Database from "better-sqlite3";
import type {
  CreateFindingRequest,
  FindingReadiness,
  FindingResponse,
  FindingService,
} from "../contracts/findings";
import { evaluateReadiness, type ReadinessInput } from "./readiness-service";

type FindingRow = {
  id: number;
  program_id: number;
  title: string;
  summary: string;
  severity: string;
  confidence: string;
  status: string;
  reproduction_steps: string;
  impact_statement: string;
  affected_asset_summary: string;
  created_at: string;
  updated_at: string;
};

type ScopeAssetLinkRow = {
  scope_asset_id: number;
};

type PolicyRuleRow = {
  rule_type: string;
  title: string;
  description: string;
};

function mapFindingRowToResponse(
  finding: FindingRow,
  linkedScopeAssets: ScopeAssetLinkRow[],
  readiness: FindingReadiness,
): FindingResponse {
  return {
    id: finding.id,
    programId: finding.program_id,
    title: finding.title,
    summary: finding.summary,
    severity: finding.severity,
    confidence: finding.confidence,
    status: finding.status,
    reproductionSteps: finding.reproduction_steps,
    impactStatement: finding.impact_statement,
    affectedAssetSummary: finding.affected_asset_summary,
    linkedScopeAssetIds: linkedScopeAssets.map((asset) => asset.scope_asset_id),
    readiness,
    createdAt: finding.created_at,
    updatedAt: finding.updated_at,
  };
}

function buildReadiness(input: {
  programId: number;
  summary: string;
  reproductionSteps: string;
  impactStatement: string;
  linkedScopeAssetIds: number[];
  selectPolicyRules: (programId: number) => PolicyRuleRow[];
  selectEvidenceCount: (findingId: number) => number;
  findingId: number;
}): FindingReadiness {
  const policyRules = input.selectPolicyRules(input.programId);
  const readinessInput: ReadinessInput = {
    summary: input.summary,
    reproductionSteps: input.reproductionSteps,
    impactStatement: input.impactStatement,
    evidenceCount: input.selectEvidenceCount(input.findingId),
    linkedScopeAssetIds: [...new Set(input.linkedScopeAssetIds)],
    policyRules: policyRules.map((rule) => ({
      ruleType: rule.rule_type,
      title: rule.title,
      description: rule.description,
    })),
  };

  return evaluateReadiness(readinessInput);
}

export function createFindingService(db: Database.Database): FindingService {
  const insertFinding = db.prepare(`
    insert into findings (
      program_id,
      title,
      summary,
      severity,
      confidence,
      status,
      reproduction_steps,
      impact_statement,
      affected_asset_summary,
      created_at,
      updated_at
    ) values (
      @programId,
      @title,
      @summary,
      @severity,
      @confidence,
      @status,
      @reproductionSteps,
      @impactStatement,
      @affectedAssetSummary,
      @now,
      @now
    )
  `);

  const insertFindingScopeAsset = db.prepare(`
    insert into finding_scope_assets (finding_id, scope_asset_id)
    values (?, ?)
  `);

  const insertActivity = db.prepare(`
    insert into activity_log (
      actor,
      event_type,
      related_type,
      related_id,
      details_json,
      created_at
    ) values (?, ?, ?, ?, ?, ?)
  `);

  const selectFinding = db.prepare(`
    select id, program_id, title, summary, severity, confidence, status, reproduction_steps, impact_statement, affected_asset_summary, created_at, updated_at
    from findings
    where id = ?
  `);

  const selectLinkedScopeAssets = db.prepare(`
    select scope_asset_id
    from finding_scope_assets
    where finding_id = ?
    order by scope_asset_id
  `);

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

  const create = db.transaction((input: CreateFindingRequest): FindingResponse => {
    const now = new Date().toISOString();
    const result = insertFinding.run({
      ...input,
      now,
    });
    const findingId = Number(result.lastInsertRowid);
    const actor = input.actor?.trim() || "system";

    for (const scopeAssetId of [...new Set(input.linkedScopeAssetIds)]) {
      insertFindingScopeAsset.run(findingId, scopeAssetId);
    }

    const readiness = buildReadiness({
      programId: input.programId,
      summary: input.summary,
      reproductionSteps: input.reproductionSteps,
      impactStatement: input.impactStatement,
      linkedScopeAssetIds: input.linkedScopeAssetIds,
      selectPolicyRules: (programId) => selectPolicyRules.all(programId) as PolicyRuleRow[],
      selectEvidenceCount: (id) => {
        const row = selectEvidenceCount.get(id) as { count: number } | undefined;
        return row?.count ?? 0;
      },
      findingId,
    });

    insertActivity.run(
      actor,
      "finding.created",
      "finding",
      findingId,
      JSON.stringify({
        programId: input.programId,
        title: input.title,
        linkedScopeAssetIds: input.linkedScopeAssetIds,
      }),
      now,
    );

    const finding = selectFinding.get(findingId) as FindingRow | undefined;
    const linkedScopeAssets = selectLinkedScopeAssets.all(findingId) as ScopeAssetLinkRow[];

    if (!finding) {
      throw new Error("finding insert failed");
    }

    return mapFindingRowToResponse(finding, linkedScopeAssets, readiness);
  });

  return {
    create,
  };
}
