import { getInternalState } from "@/lib/internalState";

// =========================
// TYPES
// =========================
export type PriorityItem = {
  label: string;

  score: number;

  reason?: string;
};

export type PriorityResult = {
  priorities: PriorityItem[];

  topPriority: PriorityItem | null;

  cognitiveMode: string;

  recommendedFocus: string;
};

type ArbitrationInput = {
  message?: string;

  memories?: any[];

  goals?: any[];

  reasoning?: any;

  emotionalState?: any;
};

// =========================
// HELPERS
// =========================
function clamp(
  value: number,
  min = 0,
  max = 1
) {
  return Math.max(
    min,
    Math.min(max, value)
  );
}

// =========================
// MAIN
// =========================
export async function runPriorityArbitration(
  input: ArbitrationInput
): Promise<PriorityResult> {

  const {
    message = "",
    memories = [],
    goals = [],
    reasoning,
    emotionalState,
  } = input || {};

  const internalState =
    await getInternalState();

  const priorities: PriorityItem[] = [];

  // =========================
  // USER DEMAND
  // =========================
  const userUrgency =
    message.length > 120
      ? 0.8
      : 0.5;

  priorities.push({
    label: "user_request",

    score: clamp(userUrgency),

    reason:
      "Responding to current user request",
  });

  // =========================
  // MEMORY RELEVANCE
  // =========================
  if (memories.length > 0) {
    priorities.push({
      label: "memory_recall",

      score: clamp(
        memories.length / 10
      ),

      reason:
        "Relevant memories detected",
    });
  }

  // =========================
  // GOAL PRESSURE
  // =========================
  if (goals.length > 0) {

    const avgPriority =
      goals.reduce(
        (
          acc: number,
          g: any
        ) =>
          acc +
          (g.priority || 0),
        0
      ) / goals.length;

    priorities.push({
      label: "goal_pursuit",

      score: clamp(avgPriority),

      reason:
        "Autonomous goals active",
    });
  }

  // =========================
  // REASONING LOAD
  // =========================
  if (
    reasoning?.complexity
  ) {
    priorities.push({
      label: "deep_reasoning",

      score: clamp(
        reasoning.complexity
      ),

      reason:
        "Complex reasoning required",
    });
  }

  // =========================
  // EMOTIONAL PRESSURE
  // =========================
  const stress =
    emotionalState?.stress ||
    emotionalState?.frustration ||
    0;

  if (stress > 0.4) {
    priorities.push({
      label: "stability",

      score: clamp(stress),

      reason:
        "Internal emotional regulation needed",
    });
  }

  // =========================
  // INTERNAL FOCUS
  // =========================
  if (
    internalState?.focus >
    0.7
  ) {
    priorities.push({
      label: "high_focus_execution",

      score: clamp(
        internalState.focus
      ),

      reason:
        "High cognitive focus available",
    });
  }

  // =========================
  // SORT
  // =========================
  priorities.sort(
    (a, b) =>
      b.score - a.score
  );

  const topPriority =
    priorities[0] || null;

  // =========================
  // COGNITIVE MODE
  // =========================
  let cognitiveMode =
    "balanced";

  if (
    topPriority?.score >
    0.85
  ) {
    cognitiveMode =
      "intense";
  } else if (
    topPriority?.score >
    0.65
  ) {
    cognitiveMode =
      "focused";
  } else if (
    stress > 0.7
  ) {
    cognitiveMode =
      "stabilizing";
  }

  // =========================
  // RECOMMENDED FOCUS
  // =========================
  const recommendedFocus =
    topPriority?.label ||
    "general cognition";

  return {
    priorities,

    topPriority,

    cognitiveMode,

    recommendedFocus,
  };
}