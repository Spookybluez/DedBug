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
