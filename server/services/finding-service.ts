import type Database from "better-sqlite3";
import type {
  CreateFindingRequest,
  FindingReadiness,
  FindingResponse,
  FindingService,
} from "../contracts/findings";
import { createFindingReadinessService, type FindingReadinessService } from "./finding-readiness-service";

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

export function createFindingService(
  db: Database.Database,
  readinessService: FindingReadinessService = createFindingReadinessService(db),
): FindingService {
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

    const readiness = readinessService.assembleForFinding({
      findingId,
      programId: input.programId,
      summary: input.summary,
      reproductionSteps: input.reproductionSteps,
      impactStatement: input.impactStatement,
      linkedScopeAssetIds: input.linkedScopeAssetIds,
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
