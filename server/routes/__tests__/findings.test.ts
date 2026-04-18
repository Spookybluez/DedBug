import { describe, expect, test } from "vitest";
import { createApp } from "../../app";
import { createInMemoryDb } from "../../db";
import { createFindingService } from "../../services/finding-service";
import { createProgramService } from "../../services/program-service";

describe("finding routes", () => {
  test("POST /findings returns the created finding with readiness", async () => {
    const db = createInMemoryDb();
    const app = createApp({
      programService: createProgramService(db),
      findingService: createFindingService(db),
    });

    const program = createProgramService(db).create({
      name: "Route Program",
      platform: "HackerOne",
      programUrl: "https://example.com/route",
      disclosurePolicySummary: "Coordinated disclosure",
      rewardNotes: "Rewards available",
      responseSlaNotes: "48 hours",
      deadlineAt: "2026-06-01T00:00:00.000Z",
      scopeAssets: [{ assetType: "domain", identifier: "route.example.com", notes: "Primary" }],
      policyRules: [{ ruleType: "exclusion", title: "No spam", description: "Mass spam prohibited" }],
    });
    const scopeAsset = db
      .prepare("select id from scope_assets where program_id = ? order by id limit 1")
      .get(program.id) as { id: number };

    const response = await app.inject({
      method: "POST",
      url: "/findings",
      payload: {
        programId: program.id,
        title: "IDOR on billing page",
        summary: "Billing invoice can be accessed without authorization.",
        severity: "high",
        confidence: "high",
        status: "draft",
        reproductionSteps: "1. Log in\n2. Change the invoice id",
        impactStatement: "Sensitive billing data is exposed.",
        affectedAssetSummary: "Billing page",
        linkedScopeAssetIds: [scopeAsset.id],
      },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      id: 1,
      programId: program.id,
      title: "IDOR on billing page",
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
  });
});
