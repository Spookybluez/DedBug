import type Database from "better-sqlite3";

export type ScopeAssetInput = {
  assetType: string;
  identifier: string;
  notes?: string;
};

export type PolicyRuleInput = {
  ruleType: string;
  title: string;
  description: string;
};

export type CreateProgramInput = {
  name: string;
  platform: string;
  programUrl: string;
  disclosurePolicySummary: string;
  rewardNotes: string;
  responseSlaNotes: string;
  deadlineAt: string;
  scopeAssets: ScopeAssetInput[];
  policyRules: PolicyRuleInput[];
};

export type ProgramRecord = CreateProgramInput & {
  id: number;
  createdAt: string;
  updatedAt: string;
};

export function createProgramService(db: Database.Database) {
  const insertProgram = db.prepare(`
    insert into programs (
      name,
      platform,
      program_url,
      disclosure_policy_summary,
      reward_notes,
      response_sla_notes,
      deadline_at,
      created_at,
      updated_at
    ) values (
      @name,
      @platform,
      @programUrl,
      @disclosurePolicySummary,
      @rewardNotes,
      @responseSlaNotes,
      @deadlineAt,
      @now,
      @now
    )
  `);

  const insertScopeAsset = db.prepare(`
    insert into scope_assets (program_id, asset_type, identifier, notes)
    values (?, ?, ?, ?)
  `);

  const insertPolicyRule = db.prepare(`
    insert into policy_rules (program_id, rule_type, title, description)
    values (?, ?, ?, ?)
  `);

  const create = db.transaction((input: CreateProgramInput) => {
    const now = new Date().toISOString();
    const result = insertProgram.run({ ...input, now });
    const programId = Number(result.lastInsertRowid);

    for (const asset of input.scopeAssets) {
      insertScopeAsset.run(programId, asset.assetType, asset.identifier, asset.notes ?? "");
    }

    for (const rule of input.policyRules) {
      insertPolicyRule.run(programId, rule.ruleType, rule.title, rule.description);
    }

    return {
      id: programId,
      ...input,
      createdAt: now,
      updatedAt: now,
    };
  });

  return {
    create,
  };
}
