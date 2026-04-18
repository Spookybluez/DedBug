import { describe, expect, test } from "vitest";
import { createInMemoryDb } from "../../db";
import { createProgramService } from "../program-service";
import { createFindingService } from "../finding-service";

describe("finding service", () => {
  test("creates a finding, links scope assets, and records activity", () => {
    const db = createInMemoryDb();
    const programService = createProgramService(db);
    const findingService = createFindingService(db);

    const program = programService.create({
      name: "Acme Bug Bounty",
      platform: "HackerOne",
      programUrl: "https://example.com/program",
      disclosurePolicySummary: "Coordinated disclosure",
      rewardNotes: "Rewards available",
      responseSlaNotes: "48 hours",
      deadlineAt: "2026-06-01T00:00:00.000Z",
      scopeAssets: [{ assetType: "domain", identifier: "app.example.com", notes: "Primary" }],
      policyRules: [{ ruleType: "exclusion", title: "No spam", description: "Mass spam prohibited" }],
    });
    const scopeAsset = db
      .prepare("select id from scope_assets where program_id = ? order by id limit 1")
      .get(program.id) as { id: number };

    const finding = findingService.create({
      programId: program.id,
      title: "IDOR on billing page",
      summary: "An attacker can view another user's invoice.",
      severity: "high",
      confidence: "high",
      status: "draft",
      reproductionSteps: "1. Log in\n2. Change invoice id",
      impactStatement: "Private billing data is exposed.",
      affectedAssetSummary: "Billing page and invoices",
      linkedScopeAssetIds: [scopeAsset.id],
      actor: "tester",
    });

    expect(finding).toMatchObject({
      id: 1,
      programId: program.id,
      title: "IDOR on billing page",
      summary: "An attacker can view another user's invoice.",
      severity: "high",
      confidence: "high",
      status: "draft",
      reproductionSteps: "1. Log in\n2. Change invoice id",
      impactStatement: "Private billing data is exposed.",
      affectedAssetSummary: "Billing page and invoices",
      linkedScopeAssetIds: [scopeAsset.id],
      readiness: {
        ready: false,
        blockers: [
          "Attach at least one evidence item before submission.",
        ],
        warnings: [
          "Check exclusion: No spam",
        ],
      },
    });

    const linkedAssets = db
      .prepare("select finding_id, scope_asset_id from finding_scope_assets order by scope_asset_id")
      .all() as Array<{ finding_id: number; scope_asset_id: number }>;
    const activity = db
      .prepare("select actor, event_type, related_type, related_id, details_json from activity_log order by id")
      .all() as Array<{
        actor: string;
        event_type: string;
        related_type: string;
        related_id: number;
        details_json: string;
      }>;

    expect(linkedAssets).toEqual([{ finding_id: finding.id, scope_asset_id: scopeAsset.id }]);
    expect(activity).toHaveLength(1);
    expect(activity[0]).toMatchObject({
      actor: "tester",
      event_type: "finding.created",
      related_type: "finding",
      related_id: 1,
    });
    expect(JSON.parse(activity[0].details_json)).toMatchObject({
      title: "IDOR on billing page",
      programId: program.id,
    });
  });
});
