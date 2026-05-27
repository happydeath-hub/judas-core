import { SyntheticSelfModel } from "./syntheticSelfModel";
import { MemoryGravityResult } from "./memoryGravitySystem";
import { CognitiveFieldDynamicsResult } from "./cognitiveFieldDynamicsEngine";
import { ObjectiveSynthesisResult } from "./autonomousObjectiveSynthesisEngine";

// =========================
// TYPES
// =========================
export type MetaCognitionState = {
  reasoningMode: "analytical" | "associative" | "reflective" | "exploratory";

  focusAllocation: number;

  stabilityControl: number;

  confidenceAdjustment: number;

  cognitiveStrategy: string;
};

export type MetaCognitionResult = {
  state: MetaCognitionState;

  adjustments: string[];

  metaStability: number;
};

// =========================
// HELPERS
// =========================
function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}

// =========================
// CORE ENGINE
// =========================
export function runMetaCognitionControlLayer(
  selfModel: SyntheticSelfModel,
  memory: MemoryGravityResult,
  field: CognitiveFieldDynamicsResult,
  objective: ObjectiveSynthesisResult
): MetaCognitionResult {

  const adjustments: string[] = [];

  // =========================
  // 1. MODE SELECTION
  // =========================
  let reasoningMode: MetaCognitionState["reasoningMode"] = "analytical";

  if (field.driftVector.intensity > 0.7) {
    reasoningMode = "reflective";
    adjustments.push("High drift detected → switching to reflective mode");
  }

  if (memory.memoryInfluenceIndex > 0.6) {
    reasoningMode = "associative";
    adjustments.push("Strong memory influence → associative mode");
  }

  if (objective.motivationPressure > 0.7) {
    reasoningMode = "exploratory";
    adjustments.push("High motivation pressure → exploratory mode");
  }

  // =========================
  // 2. FOCUS ALLOCATION
  // =========================
  const focusAllocation =
    clamp(
      selfModel.selfConfidence *
      (1 - field.driftVector.emotional)
    );

  // =========================
  // 3. STABILITY CONTROL
  // =========================
  const stabilityControl =
    clamp(
      selfModel.selfStateStability *
      (1 - field.driftVector.intensity * 0.5)
    );

  // =========================
  // 4. CONFIDENCE ADJUSTMENT
  // =========================
  const confidenceAdjustment =
    clamp(
      (selfModel.selfConfidence +
        memory.memoryInfluenceIndex) / 2
    );

  // =========================
  // 5. META STRATEGY STRING
  // =========================
  const cognitiveStrategy =
    `mode:${reasoningMode}_focus:${focusAllocation.toFixed(
      2
    )}_stability:${stabilityControl.toFixed(2)}`;

  // =========================
  // META STABILITY
  // =========================
  const metaStability =
    clamp(
      (stabilityControl +
        selfModel.selfContinuity +
        (1 - field.driftVector.intensity)) / 3
    );

  return {
    state: {
      reasoningMode,
      focusAllocation,
      stabilityControl,
      confidenceAdjustment,
      cognitiveStrategy,
    },

    adjustments,

    metaStability,
  };
}