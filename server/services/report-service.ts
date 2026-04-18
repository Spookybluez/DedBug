import type Database from "better-sqlite3";

export type ReportEvidenceItem = {
  title: string;
  filePath: string;
};

export type ReportDraftInput = {
  title: string;
  summary: string;
  reproductionSteps: string;
  impactStatement: string;
  affectedAssetSummary: string;
  evidence: ReportEvidenceItem[];
};

export type ReportDraftSummary = {
  id: number;
  findingId: number;
  templateName: string;
  title: string;
  lastEditedAt: string;
};

export type RecentlyUpdatedFinding = {
  findingId: number;
  title: string;
  status: string;
  updatedAt: string;
};

export type ReportService = {
  listDrafts(): ReportDraftSummary[];
  listRecentlyUpdatedFindings(limit?: number): RecentlyUpdatedFinding[];
};

type ReportDraftRow = {
  id: number;
  finding_id: number;
  template_name: string;
  title: string;
  last_edited_at: string;
};

type RecentFindingRow = {
  id: number;
  title: string;
  status: string;
  updated_at: string;
};

export function renderReportDraft(input: ReportDraftInput) {
  return [
    `# ${input.title}`,
    "",
    "## Summary",
    input.summary,
    "",
    "## Affected Asset",
    input.affectedAssetSummary,
    "",
    "## Reproduction Steps",
    input.reproductionSteps,
    "",
    "## Impact",
    input.impactStatement,
    "",
    "## Evidence",
    ...input.evidence.map((item) => `- ${item.title}: ${item.filePath}`),
  ].join("\n");
}

function mapDraftRow(row: ReportDraftRow): ReportDraftSummary {
  return {
    id: row.id,
    findingId: row.finding_id,
    templateName: row.template_name,
    title: row.title,
    lastEditedAt: row.last_edited_at,
  };
}

function mapRecentFindingRow(row: RecentFindingRow): RecentlyUpdatedFinding {
  return {
    findingId: row.id,
    title: row.title,
    status: row.status,
    updatedAt: row.updated_at,
  };
}

export function createReportService(db: Database.Database): ReportService {
  const selectDrafts = db.prepare(`
    select id, finding_id, template_name, title, last_edited_at
    from report_drafts
    order by last_edited_at desc, id desc
  `);

  const selectRecentlyUpdatedFindings = db.prepare(`
    select id, title, status, updated_at
    from findings
    order by updated_at desc, id desc
    limit ?
  `);

  return {
    listDrafts() {
      return (selectDrafts.all() as ReportDraftRow[]).map(mapDraftRow);
    },
    listRecentlyUpdatedFindings(limit = 5) {
      return (selectRecentlyUpdatedFindings.all(limit) as RecentFindingRow[]).map(
        mapRecentFindingRow,
      );
    },
  };
}
