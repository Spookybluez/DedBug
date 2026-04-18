import { describe, expect, test } from "vitest";
import { createApp } from "../../app";
import { createInMemoryDb } from "../../db";
import { createFindingService } from "../../services/finding-service";
import { createProgramService } from "../../services/program-service";

describe("program routes", () => {
  test("POST /programs returns the created program", async () => {
    const db = createInMemoryDb();
    const app = createApp({
      programService: createProgramService(db),
      findingService: createFindingService(db),
    });

    const response = await app.inject({
      method: "POST",
      url: "/programs",
      payload: {
        name: "Route Program",
        platform: "HackerOne",
        programUrl: "https://example.com/route",
        disclosurePolicySummary: "Coordinated disclosure",
        rewardNotes: "Rewards available",
        responseSlaNotes: "48 hours",
        deadlineAt: "2026-06-01T00:00:00.000Z",
        scopeAssets: [{ assetType: "domain", identifier: "route.example.com", notes: "Primary" }],
        policyRules: [{ ruleType: "exclusion", title: "No spam", description: "Mass spam prohibited" }],
      },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toMatchObject({
      id: 1,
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
  });
});
