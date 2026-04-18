import { describe, expect, test } from "vitest";
import { renderReportDraft } from "../report-service";

describe("report service", () => {
  test("renders a markdown report with the required sections", () => {
    const report = renderReportDraft({
      title: "IDOR on billing page",
      summary: "Users can access invoices that do not belong to them.",
      reproductionSteps:
        "1. Log in\n2. Modify invoice id\n3. Observe another account's invoice",
      impactStatement: "Leads to cross-account data exposure.",
      affectedAssetSummary: "billing.example.com",
      evidence: [{ title: "Screenshot", filePath: "evidence/screenshot.png" }],
    });

    expect(report).toContain("# IDOR on billing page");
    expect(report).toContain("## Reproduction Steps");
    expect(report).toContain("## Evidence");
  });
});
