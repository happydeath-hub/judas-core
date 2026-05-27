export type PlanStep = {
  id: string;
  task: string;
};

export type PlanResult = {
  steps: PlanStep[];
  strategy?: string;
  complexity?: number;
};