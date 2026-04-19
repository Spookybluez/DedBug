import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, test } from "vitest";
import { createInMemoryDb } from "../../db";
import { createExportService } from "../export-service";
import { createFsStore } from "../../utils/fs-store";

describe("export service", () => {
  const tempRoots: string[] = [];

  afterEach(() => {
    while (tempRoots.length > 0) {
      const tempRoot = tempRoots.pop();
      if (tempRoot) {
        fs.rmSync(tempRoot, { recursive: true, force: true });
      }
    }
  });

  test("writes a fresh manifest path for each export attempt", () => {
    const db = createInMemoryDb();
    db.prepare(
      "insert into programs (id, name, platform, program_url, status, disclosure_policy_summary, reward_notes, response_sla_notes, deadline_at, created_at, updated_at) values (1, 'Program', 'HackerOne', 'https://example.com', 'active', 'Policy', 'Rewards', '48 hours', '', '2026-04-18T12:00:00.000Z', '2026-04-18T12:00:00.000Z')",
    ).run();
    db.prepare(
      "insert into findings (id, program_id, title, summary, severity, confidence, status, reproduction_steps, impact_statement, affected_asset_summary, created_at, updated_at) values (1, 1, 'Finding', '', 'medium', 'medium', 'draft', '', '', '', '2026-04-18T12:00:00.000Z', '2026-04-18T12:00:00.000Z')",
    ).run();

    const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), "dedbug-export-service-"));
    tempRoots.push(rootDir);
    const exportService = createExportService(db, createFsStore(rootDir));

    const first = exportService.createBundleExport({
      findingId: 1,
      title: "Finding export",
      exportPath: "exports/finding-1",
      reportPath: "exports/finding-1/report.md",
      evidence: [],
      generatedAt: "2026-04-18T12:34:56.000Z",
    });
    const second = exportService.createBundleExport({
      findingId: 1,
      title: "Finding export",
      exportPath: "exports/finding-1",
      reportPath: "exports/finding-1/report.md",
      evidence: [],
      generatedAt: "2026-04-18T12:34:56.000Z",
    });

    expect(first.manifestPath).not.toBe(second.manifestPath);
    expect(fs.existsSync(first.manifestPath)).toBe(true);
    expect(fs.existsSync(second.manifestPath)).toBe(true);
  });

  test("does not write export files when the finding does not exist", () => {
    const db = createInMemoryDb();
    const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), "dedbug-export-service-"));
    tempRoots.push(rootDir);
    const exportService = createExportService(db, createFsStore(rootDir));

    expect(() =>
      exportService.createBundleExport({
        findingId: 404,
        title: "Missing finding export",
        exportPath: "exports/missing-finding",
        reportPath: "exports/missing-finding/report.md",
        evidence: [],
        generatedAt: "2026-04-18T12:34:56.000Z",
      }),
    ).toThrow("finding not found");

    expect(fs.existsSync(path.join(rootDir, "exports", "missing-finding"))).toBe(false);
  });
});
