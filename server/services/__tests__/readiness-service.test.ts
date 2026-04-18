import { describe, expect, test } from "vitest";
import { evaluateReadiness } from "../readiness-service";

describe("readiness service", () => {
  test("blocks submission when required sections are missing", () => {
    const result = evaluateReadiness({
      title: "IDOR on billing page",
      summary: "",
      reproductionSteps: "",
      impactStatement: "",
      evidenceCount: 0,
      linkedScopeAssetIds: [],
      policyRules: [],
    });

    expect(result.blockers).toContain("Add a summary before submission.");
    expect(result.ready).toBe(false);
  });
});
