export type CognitivePolicy = {
  mode: string;

  complexity: number;

  useReasoning: boolean;

  useTools: boolean;

  useActionLoop: boolean;
};

export async function cognitiveController(
  input: string
): Promise<CognitivePolicy> {
  const lower = input.toLowerCase();

  let complexity = 1;

  if (input.length > 120) {
    complexity += 1;
  }

  if (
    lower.includes("architecture") ||
    lower.includes("system") ||
    lower.includes("memory")
  ) {
    complexity += 2;
  }

  if (
    lower.includes("debug") ||
    lower.includes("error") ||
    lower.includes("bug")
  ) {
    complexity += 2;
  }

  let mode = "balanced";

  if (complexity >= 5) {
    mode = "deep_thinking";
  } else if (complexity >= 3) {
    mode = "reasoning";
  }

  return {
    mode,

    complexity,

    useReasoning: complexity >= 2,

    useTools: complexity >= 3,

    useActionLoop: complexity >= 4,
  };
}