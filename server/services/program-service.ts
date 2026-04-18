import type Database from "better-sqlite3";
import type { CreateProgramRequest, ProgramResponse } from "../contracts/programs";

type ProgramRow = {
  id: number;
  name: string;
  platform: string;
  program_url: string;
  disclosure_policy_summary: string;
  reward_notes: string;
  response_sla_notes: string;
  deadline_at: string;
  created_at: string;
  updated_at: string;
};

type ScopeAssetRow = {
  asset_type: string;
  identifier: string;
  notes: string;
};

type PolicyRuleRow = {
  rule_type: string;
  title: string;
  description: string;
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

  const selectProgram = db.prepare(`
    select id, name, platform, program_url, disclosure_policy_summary, reward_notes, response_sla_notes, deadline_at, created_at, updated_at
    from programs
    where id = ?
  `);

  const selectScopeAssets = db.prepare(`
    select asset_type, identifier, notes
    from scope_assets
    where program_id = ?
    order by id
  `);

  const selectPolicyRules = db.prepare(`
    select rule_type, title, description
    from policy_rules
    where program_id = ?
    order by id
  `);

  const create = db.transaction((input: CreateProgramRequest): ProgramResponse => {
    const now = new Date().toISOString();
    const result = insertProgram.run({ ...input, now });
    const programId = Number(result.lastInsertRowid);

    for (const asset of input.scopeAssets) {
      insertScopeAsset.run(programId, asset.assetType, asset.identifier, asset.notes ?? "");
    }

    for (const rule of input.policyRules) {
      insertPolicyRule.run(programId, rule.ruleType, rule.title, rule.description);
    }

    const program = selectProgram.get(programId) as ProgramRow | undefined;
    const scopeAssets = selectScopeAssets.all(programId) as ScopeAssetRow[];
    const policyRules = selectPolicyRules.all(programId) as PolicyRuleRow[];

    if (!program) {
      throw new Error("program insert failed");
    }

    return {
      id: program.id,
      name: program.name,
      platform: program.platform,
      programUrl: program.program_url,
      disclosurePolicySummary: program.disclosure_policy_summary,
      rewardNotes: program.reward_notes,
      responseSlaNotes: program.response_sla_notes,
      deadlineAt: program.deadline_at,
      scopeAssets: scopeAssets.map((asset) => ({
        assetType: asset.asset_type,
        identifier: asset.identifier,
        notes: asset.notes,
      })),
      policyRules: policyRules.map((rule) => ({
        ruleType: rule.rule_type,
        title: rule.title,
        description: rule.description,
      })),
      createdAt: program.created_at,
      updatedAt: program.updated_at,
    };
  });

  return {
    create,
  };
}
