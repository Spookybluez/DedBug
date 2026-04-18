export type CreateFindingRequest = {
  programId: number;
  title: string;
  summary: string;
  severity: string;
  confidence: string;
  status: string;
  reproductionSteps: string;
  impactStatement: string;
  affectedAssetSummary: string;
  linkedScopeAssetIds: number[];
  actor?: string;
};

export type FindingReadiness = {
  ready: boolean;
  blockers: string[];
  warnings: string[];
};

export type FindingResponse = {
  id: number;
  programId: number;
  title: string;
  summary: string;
  severity: string;
  confidence: string;
  status: string;
  reproductionSteps: string;
  impactStatement: string;
  affectedAssetSummary: string;
  linkedScopeAssetIds: number[];
  readiness: FindingReadiness;
  createdAt: string;
  updatedAt: string;
};

export type FindingService = {
  create(input: CreateFindingRequest): FindingResponse;
};
