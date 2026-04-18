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

  test("applies optional notes and database defaults", () => {
    const db = createInMemoryDb();
    const service = createProgramService(db);

    service.create({
      name: "Defaults Program",
      platform: "HackerOne",
      programUrl: "https://example.com/defaults",
      disclosurePolicySummary: "Coordinated disclosure",
      rewardNotes: "Rewards available",
      responseSlaNotes: "48 hours",
      deadlineAt: "2026-06-15T00:00:00.000Z",
      scopeAssets: [{ assetType: "domain", identifier: "defaults.example.com" }],
      policyRules: [{ ruleType: "rule", title: "Defaulted", description: "Uses schema defaults" }],
    });

    const scopeAsset = db
      .prepare(
        `
        select asset_type, identifier, notes, active
        from scope_assets
      `
      )
      .get() as
      | {
          asset_type: string;
          identifier: string;
          notes: string;
          active: number;
        }
      | undefined;

    const policyRule = db
      .prepare(
        `
        select rule_type, title, description, severity, source_reference
        from policy_rules
      `
      )
      .get() as
      | {
          rule_type: string;
          title: string;
          description: string;
          severity: string;
          source_reference: string;
        }
      | undefined;

    expect(scopeAsset).toEqual({
      asset_type: "domain",
      identifier: "defaults.example.com",
      notes: "",
      active: 1,
    });
    expect(policyRule).toEqual({
      rule_type: "rule",
      title: "Defaulted",
      description: "Uses schema defaults",
      severity: "info",
      source_reference: "",
    });
  });

  test("enforces foreign key constraints in sqlite", () => {
    const db = createInMemoryDb();

    expect(() =>
      db.prepare("insert into scope_assets (program_id, asset_type, identifier, notes) values (?, ?, ?, ?)")
        .run(999, "domain", "invalid.example.com", "")
    ).toThrow();
  });

  test("rolls back the program transaction when a child insert fails", () => {
    const db = createInMemoryDb();
    db.exec(`
      create trigger if not exists policy_rules_fail_insert
      before insert on policy_rules
      when new.title = 'Reject this rule'
      begin
        select raise(abort, 'policy rule rejected');
      end;
    `);
    const service = createProgramService(db);

    expect(() =>
      service.create({
        name: "Rollback Program",
        platform: "HackerOne",
        programUrl: "https://example.com/rollback",
        disclosurePolicySummary: "Coordinated disclosure",
        rewardNotes: "Rewards available",
        responseSlaNotes: "48 hours",
        deadlineAt: "2026-07-01T00:00:00.000Z",
        scopeAssets: [{ assetType: "domain", identifier: "rollback.example.com" }],
        policyRules: [{ ruleType: "rule", title: "Reject this rule", description: "Should abort" }],
      })
    ).toThrow(/policy rule rejected/);

    expect(db.prepare("select count(*) as count from programs").get()).toEqual({ count: 0 });
    expect(db.prepare("select count(*) as count from scope_assets").get()).toEqual({ count: 0 });
    expect(db.prepare("select count(*) as count from policy_rules").get()).toEqual({ count: 0 });
  });
});
