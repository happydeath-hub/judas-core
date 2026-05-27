export type ReasoningStep = {
  step: number | string;
  thought: string;
};

export type ReasoningResult = {
  thoughts: ReasoningStep[];
  strategy?: string;
  confidence?: number;
};