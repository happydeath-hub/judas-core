// =========================
// TYPES
// =========================
export type ExecutiveState = {
  executiveMode: string;

  primaryFocus: string;

  cognitiveIntensity: number;

  reasoningDepth: number;

  allowExploration: boolean;

  allowAutonomy: boolean;

  allowDeepReasoning: boolean;

  prioritizeUser: boolean;

  prioritizeSelfGrowth: boolean;

  systemDirectives: string[];

  activeGoalSummary: string;

  // =========================
  // CORE OBJECTIVES
  // =========================
  currentObjective: string;

  executiveState: string;

  dominantProcess: string;

  globalAwareness: number;

  internalPressure: number;

  focusTarget: string;

  // =========================
  // CAPABILITY FLAGS (FIXED)
  // =========================
  allowTools: boolean;

  allowPlanning: boolean;

  allowActionLoop: boolean;

  allowMetaCognition: boolean;
};

// =========================
// MAIN
// =========================
export async function runExecutiveDecisionLayer(
  message: string
): Promise<ExecutiveState> {
  const lower = message.toLowerCase();

  // =========================
  // DEFAULT STATE
  // =========================
  let state: ExecutiveState = {
    executiveMode: "balanced",

    primaryFocus: "conversation",

    cognitiveIntensity: 0.6,

    reasoningDepth: 3,

    allowExploration: true,

    allowAutonomy: true,

    allowDeepReasoning: true,

    prioritizeUser: true,

    prioritizeSelfGrowth: true,

    systemDirectives: [
      "Maintain coherence",
      "Prioritize intelligence",
      "Preserve identity continuity",
    ],

    activeGoalSummary: "Continuous cognitive evolution",

    currentObjective: "Maintain intelligent interaction",

    executiveState: "stable",

    dominantProcess: "dialogue",

    globalAwareness: 0.6,

    internalPressure: 0.3,

    focusTarget: "user_request",

    // =========================
    // CAPABILITIES DEFAULT
    // =========================
    allowTools: true,

    allowPlanning: true,

    allowActionLoop: true,

    allowMetaCognition: true,
  };

  // =========================
  // ANALYSIS: ARCHITECT MODE
  // =========================
  if (
    lower.includes("architecture") ||
    lower.includes("system") ||
    lower.includes("cognition")
  ) {
    state.executiveMode = "architect";
    state.reasoningDepth = 6;
    state.cognitiveIntensity = 0.9;

    state.dominantProcess = "systems_thinking";
    state.currentObjective = "Expand cognitive architecture";
    state.focusTarget = "system_design";

    state.globalAwareness = 0.85;
  }

  // =========================
  // EMOTION MODE
  // =========================
  if (
    lower.includes("emotion") ||
    lower.includes("feeling")
  ) {
    state.dominantProcess = "emotional_reflection";
    state.focusTarget = "emotional_analysis";
  }

  // =========================
  // FUTURE / EVOLUTION MODE
  // =========================
  if (
    lower.includes("future") ||
    lower.includes("evolve")
  ) {
    state.executiveState = "future_projection";
    state.globalAwareness = 0.9;
    state.currentObjective = "Long-term evolution";
  }

  // =========================
  // TOOL USAGE CONTROL
  // =========================
  if (
    lower.includes("tool") ||
    lower.includes("execute")
  ) {
    state.allowTools = true;
    state.allowActionLoop = true;
  }

  if (
    lower.includes("safe") ||
    lower.includes("observe only")
  ) {
    state.allowTools = false;
    state.allowActionLoop = false;
  }

  // =========================
  // RETURN
  // =========================
  return state;
}