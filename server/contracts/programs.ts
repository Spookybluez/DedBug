export type ScopeAssetInput = {
  assetType: string;
  identifier: string;
  notes?: string;
};

export type PolicyRuleInput = {
  ruleType: string;
  title: string;
  description: string;
};

export type CreateProgramRequest = {
  name: string;
  platform: string;
  programUrl: string;
  disclosurePolicySummary: string;
  rewardNotes: string;
  responseSlaNotes: string;
  deadlineAt: string;
  scopeAssets: ScopeAssetInput[];
  policyRules: PolicyRuleInput[];
};

export type ProgramResponse = CreateProgramRequest & {
  id: number;
  createdAt: string;
  updatedAt: string;
};

export type ProgramService = {
  create(input: CreateProgramRequest): ProgramResponse;
};

export type AppDependencies = {
  programService: ProgramService;
};
