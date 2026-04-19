export type ProgramFormValues = {
  name: string;
  platform: string;
  deadlineAt: string;
};

export type ReadinessResult = {
  ready: boolean;
  blockers: string[];
  warnings: string[];
};

export type ReportDraftSummary = {
  id: number;
  findingId: number;
  templateName: string;
  title: string;
  lastEditedAt: string;
};

export type ReportsResponse = {
  drafts: ReportDraftSummary[];
};

export type TaskSummary = {
  id: number;
  relatedType: string;
  relatedId: number;
  title: string;
  dueAt: string;
  status: string;
  automationSource: string;
};

export type TasksResponse = {
  tasks: TaskSummary[];
};

export type RecentlyUpdatedFinding = {
  findingId: number;
  title: string;
  status: string;
  updatedAt: string;
};

export type DashboardResponse = {
  overdueFollowUps: TaskSummary[];
  recentlyUpdatedFindings: RecentlyUpdatedFinding[];
};

export type Finding = {
  id: number;
  title: string;
  summary: string;
  severity: string;
  confidence: string;
  status: string;
  reproductionSteps: string;
  impactStatement: string;
  affectedAssetSummary: string;
};

export type FindingFormValues = {
  id: number;
  title: string;
  summary: string;
  severity: string;
  confidence: string;
  status: string;
  reproductionSteps: string;
  impactStatement: string;
  affectedAssetSummary: string;
};
