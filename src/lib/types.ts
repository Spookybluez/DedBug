export type ScopeAsset = {
  assetType: string;
  identifier: string;
  notes?: string;
};

export type PolicyRule = {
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
  scopeAssets: ScopeAsset[];
  policyRules: PolicyRule[];
};

export type Program = CreateProgramRequest & {
  id: number;
  createdAt: string;
  updatedAt: string;
};

export type ProgramFormValues = Pick<CreateProgramRequest, "name" | "platform" | "deadlineAt">;
