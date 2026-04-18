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

    expect(result.blockers).toEqual([
      "Add a summary before submission.",
      "Add reproduction steps before submission.",
      "Add an impact statement before submission.",
      "Attach at least one evidence item before submission.",
      "Link at least one in-scope asset before submission.",
    ]);
    expect(result.warnings).toEqual([]);
    expect(result.ready).toBe(false);
  });

  test("adds exclusion warnings for exclusion rules", () => {
    const result = evaluateReadiness({
      title: "IDOR on billing page",
      summary: "Summary",
      reproductionSteps: "Repro",
      impactStatement: "Impact",
      evidenceCount: 1,
      linkedScopeAssetIds: [42],
      policyRules: [
        { ruleType: "exclusion", title: "No credential stuffing", description: "Mass login attempts are excluded." },
      ],
    });

    expect(result.blockers).toEqual([]);
    expect(result.warnings).toEqual(["Check exclusion: No credential stuffing"]);
    expect(result.ready).toBe(true);
  });
});
