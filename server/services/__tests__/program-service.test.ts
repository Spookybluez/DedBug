import { describe, expect, test } from "vitest";
import { createInMemoryDb } from "../../db";
import { createProgramService } from "../program-service";

describe("program service", () => {
  test("creates a program with scope assets and policy rules", () => {
    const db = createInMemoryDb();
    const service = createProgramService(db);

    const program = service.create({
      name: "Acme Bounty",
      platform: "HackerOne",
      programUrl: "https://example.com/acme",
      disclosurePolicySummary: "Standard coordinated disclosure",
      rewardNotes: "Critical rewards available",
      responseSlaNotes: "72 hours",
      deadlineAt: "2026-05-01T17:00:00.000Z",
      scopeAssets: [{ assetType: "domain", identifier: "app.example.com", notes: "Primary app" }],
      policyRules: [{ ruleType: "exclusion", title: "No phishing", description: "Social engineering prohibited" }],
    });

    expect(program.name).toBe("Acme Bounty");
    expect(program.deadlineAt).toBe("2026-05-01T17:00:00.000Z");
    expect(program.scopeAssets).toHaveLength(1);
    expect(program.policyRules).toHaveLength(1);

    const persistedProgram = db
      .prepare(
        `
        select name, platform, program_url, disclosure_policy_summary, reward_notes, response_sla_notes, deadline_at
        from programs
      `
      )
      .get() as
      | {
          name: string;
          platform: string;
          program_url: string;
          disclosure_policy_summary: string;
          reward_notes: string;
          response_sla_notes: string;
          deadline_at: string;
        }
      | undefined;

    const persistedScopeAssets = db
      .prepare(
        `
        select asset_type, identifier, notes, active
        from scope_assets
      `
      )
      .all() as Array<{
      asset_type: string;
      identifier: string;
      notes: string;
      active: number;
    }>;

    const persistedPolicyRules = db
      .prepare(
        `
        select rule_type, title, description, severity, source_reference
        from policy_rules
      `
      )
      .all() as Array<{
      rule_type: string;
      title: string;
      description: string;
      severity: string;
      source_reference: string;
    }>;

    expect(persistedProgram).toEqual({
      name: "Acme Bounty",
      platform: "HackerOne",
      program_url: "https://example.com/acme",
      disclosure_policy_summary: "Standard coordinated disclosure",
      reward_notes: "Critical rewards available",
      response_sla_notes: "72 hours",
      deadline_at: "2026-05-01T17:00:00.000Z",
    });
    expect(persistedScopeAssets).toEqual([
      {
        asset_type: "domain",
        identifier: "app.example.com",
        notes: "Primary app",
        active: 1,
      },
    ]);
    expect(persistedPolicyRules).toEqual([
      {
        rule_type: "exclusion",
        title: "No phishing",
        description: "Social engineering prohibited",
        severity: "info",
        source_reference: "",
      },
    ]);
  });
});
