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
  });
});
