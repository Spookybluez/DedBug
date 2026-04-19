import type Database from "better-sqlite3";
import { createFsStore, type FsStore } from "../utils/fs-store";

export type ExportManifestInput = {
  findingId: number;
  title: string;
  exportPath: string;
  reportPath: string;
  evidence: Array<{ title: string; filePath: string }>;
  generatedAt?: string;
};

export type ExportRecord = {
  id: number;
  findingId: number;
  exportPath: string;
  manifestPath: string;
  createdAt: string;
};

export type ExportService = {
  createBundleExport(input: ExportManifestInput): ExportRecord;
};

type ReportExportRow = {
  id: number;
  finding_id: number;
  export_path: string;
  manifest_path: string;
  created_at: string;
};

export function createExportManifest(input: ExportManifestInput) {
  return {
    findingId: input.findingId,
    title: input.title,
    generatedAt: input.generatedAt ?? new Date().toISOString(),
    reportPath: input.reportPath,
    exportPath: input.exportPath,
    evidence: input.evidence,
  };
}

function mapExportRow(row: ReportExportRow): ExportRecord {
  return {
    id: row.id,
    findingId: row.finding_id,
    exportPath: row.export_path,
    manifestPath: row.manifest_path,
    createdAt: row.created_at,
  };
}

export function createExportService(
  db: Database.Database,
  fsStore: FsStore = createFsStore(),
): ExportService {
  let exportAttempt = 0;

  const insertReportExport = db.prepare(`
    insert into report_exports (
      finding_id,
      export_path,
      manifest_path,
      created_at
    ) values (?, ?, ?, ?)
  `);

  const selectReportExport = db.prepare(`
    select id, finding_id, export_path, manifest_path, created_at
    from report_exports
    where id = ?
  `);
  const selectFinding = db.prepare(`
    select id
    from findings
    where id = ?
  `);

  return {
    createBundleExport(input) {
      const finding = selectFinding.get(input.findingId);

      if (!finding) {
        throw new Error("finding not found");
      }

      const createdAt = input.generatedAt ?? new Date().toISOString();
      exportAttempt += 1;
      fsStore.ensureDir(input.exportPath);
      const manifestSuffix = `${createdAt.replace(/[:.]/g, "-")}-${exportAttempt}`;
      const manifestPath = fsStore.writeJson(
        `${input.exportPath}/manifest-${manifestSuffix}.json`,
        createExportManifest({ ...input, generatedAt: createdAt }),
      );
      const result = insertReportExport.run(input.findingId, input.exportPath, manifestPath, createdAt);
      const row = selectReportExport.get(Number(result.lastInsertRowid)) as ReportExportRow | undefined;

      if (!row) {
        throw new Error("report export insert failed");
      }

      return mapExportRow(row);
    },
  };
}
