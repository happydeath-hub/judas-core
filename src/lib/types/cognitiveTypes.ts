export type CognitivePolicy = {
  useReasoning: boolean;
  useTools: boolean;
  useMemory: boolean;

  complexity: "low" | "medium" | "high";

  reasoningDepth: number; // 0 - 1
  toolAggressiveness: number; // 0 - 1
};