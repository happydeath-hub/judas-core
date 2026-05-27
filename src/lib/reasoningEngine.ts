export type ReasoningThought = {
  step: number;
  thought: string;
};

export type ReasoningResult = {
  strategy: string;
  complexity: number;
  confidence: number;

  thoughts: ReasoningThought[];
};

export async function runReasoning(
  message: string
): Promise<ReasoningResult> {
  const lower = message.toLowerCase();

  const thoughts: ReasoningThought[] = [];

  let strategy = "general";
  let complexity = 0.5;
  let confidence = 0.8;

  // =========================
  // ROBOTICS
  // =========================
  if (
    lower.includes("robot") ||
    lower.includes("esp32") ||
    lower.includes("servo")
  ) {
    strategy = "robotics_engineering";

    complexity = 0.9;

    thoughts.push(
      {
        step: 1,
        thought:
          "Identify robotics hardware involved",
      },
      {
        step: 2,
        thought:
          "Analyze sensor and actuator requirements",
      },
      {
        step: 3,
        thought:
          "Determine embedded control logic",
      },
      {
        step: 4,
        thought:
          "Evaluate real-world execution constraints",
      }
    );
  }

  // =========================
  // AI / SOFTWARE
  // =========================
  else if (
    lower.includes("ai") ||
    lower.includes("model") ||
    lower.includes("assistant")
  ) {
    strategy = "ai_system_design";

    complexity = 0.85;

    thoughts.push(
      {
        step: 1,
        thought:
          "Identify AI architecture requirements",
      },
      {
        step: 2,
        thought:
          "Determine memory and reasoning needs",
      },
      {
        step: 3,
        thought:
          "Analyze inference workflow",
      },
      {
        step: 4,
        thought:
          "Optimize autonomous behavior",
      }
    );
  }

  // =========================
  // SOFTWARE ENGINEERING
  // =========================
  else if (
    lower.includes("firebase") ||
    lower.includes("next") ||
    lower.includes("backend")
  ) {
    strategy = "software_engineering";

    complexity = 0.75;

    thoughts.push(
      {
        step: 1,
        thought:
          "Analyze software architecture",
      },
      {
        step: 2,
        thought:
          "Determine database structure",
      },
      {
        step: 3,
        thought:
          "Analyze API integration flow",
      },
      {
        step: 4,
        thought:
          "Check scalability and maintainability",
      }
    );
  }

  // =========================
  // DEBUGGING
  // =========================
  else if (
    lower.includes("error") ||
    lower.includes("bug") ||
    lower.includes("fix")
  ) {
    strategy = "debugging";

    complexity = 0.8;

    thoughts.push(
      {
        step: 1,
        thought:
          "Identify source of error",
      },
      {
        step: 2,
        thought:
          "Analyze failing component",
      },
      {
        step: 3,
        thought:
          "Determine root cause",
      },
      {
        step: 4,
        thought:
          "Generate stable fix",
      }
    );
  }

  // =========================
  // DEFAULT
  // =========================
  else {
    strategy = "general_reasoning";

    complexity = 0.5;

    thoughts.push(
      {
        step: 1,
        thought:
          "Understand user request",
      },
      {
        step: 2,
        thought:
          "Break problem into parts",
      },
      {
        step: 3,
        thought:
          "Generate structured response",
      }
    );
  }

  return {
    strategy,
    complexity,
    confidence,
    thoughts,
  };
}