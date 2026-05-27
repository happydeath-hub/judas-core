export type ExecutiveState = {
  executiveMode: string;
  primaryFocus: string;
  cognitiveIntensity: number;

  allowDeepReasoning: boolean;
  allowPlanning: boolean;
  allowTools: boolean;

  prioritizeUser: boolean;
  prioritizeSelfGrowth: boolean;

  systemDirectives?: string[];
  activeGoalSummary?: string;
};