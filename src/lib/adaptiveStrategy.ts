import {
  getInternalState,
} from "@/lib/internalState";

type AdaptiveResult = {
  reasoningDepth: number;

  toolAggressiveness: number;

  memoryPriority: number;

  verbosity: number;

  cognitiveMode: string;

  planningDepth: number;
};

// =========================
// CLAMP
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
// MAIN ADAPTIVE STRATEGY
// =========================
export async function adaptiveStrategy() {
  try {
    const state =
      await getInternalState();

    const confidence =
      state.confidence || 0.5;

    const stress =
      state.stress || 0.5;

    const curiosity =
      state.curiosity || 0.5;

    const stability =
      state.stability || 0.5;

    // =========================
    // REASONING DEPTH
    // =========================
    let reasoningDepth =
      0.5;

    reasoningDepth +=
      stress * 0.25;

    reasoningDepth +=
      curiosity * 0.2;

    reasoningDepth -=
      confidence * 0.1;

    // =========================
    // TOOL AGGRESSIVENESS
    // =========================
    let toolAggressiveness =
      0.4;

    toolAggressiveness +=
      stress * 0.2;

    toolAggressiveness +=
      curiosity * 0.15;

    // =========================
    // MEMORY PRIORITY
    // =========================
    let memoryPriority =
      0.5;

    memoryPriority +=
      stress * 0.1;

    memoryPriority +=
      stability * 0.2;

    // =========================
    // VERBOSITY
    // =========================
    let verbosity =
      0.5;

    verbosity +=
      curiosity * 0.2;

    verbosity +=
      reasoningDepth * 0.15;

    verbosity -=
      confidence * 0.05;

    // =========================
    // PLANNING DEPTH
    // =========================
    let planningDepth =
      0.45;

    planningDepth +=
      stress * 0.2;

    planningDepth +=
      reasoningDepth * 0.2;

    // =========================
    // COGNITIVE MODE
    // =========================
    let cognitiveMode =
      "balanced";

    if (
      stress > 0.7
    ) {
      cognitiveMode =
        "deep_focus";
    }

    if (
      confidence > 0.75 &&
      stability > 0.7
    ) {
      cognitiveMode =
        "fast_execution";
    }

    if (
      curiosity > 0.8
    ) {
      cognitiveMode =
        "exploration";
    }

    return {
      reasoningDepth:
        clamp(reasoningDepth),

      toolAggressiveness:
        clamp(
          toolAggressiveness
        ),

      memoryPriority:
        clamp(memoryPriority),

      verbosity:
        clamp(verbosity),

      cognitiveMode,

      planningDepth:
        clamp(planningDepth),
    } as AdaptiveResult;
  } catch (err) {
    console.log(
      "adaptive strategy error:",
      err
    );

    return {
      reasoningDepth: 0.5,

      toolAggressiveness:
        0.5,

      memoryPriority: 0.5,

      verbosity: 0.5,

      cognitiveMode:
        "balanced",

      planningDepth: 0.5,
    };
  }
}