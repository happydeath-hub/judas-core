import { SyntheticSelfModel } from "./syntheticSelfModel";
import { MetaCognitionResult } from "./metaCognitionControlLayer";
import { ExecutiveResult } from "./executiveCognitiveArbitrationLayer";
import { MemoryGravityResult } from "./memoryGravitySystem";
import { ObjectiveSynthesisResult } from "./autonomousObjectiveSynthesisEngine";
import { MonologueLoopResult } from "./internalMonologueLoopEvolution";
import { CognitiveFieldDynamicsResult } from "./cognitiveFieldDynamicsEngine";

// =========================
// TYPES
// =========================
export type ConsciousState = {
  awarenessVector: number;

  identityCoherence: number;

  narrativeFlow: string;

  dominantFocus: string;

  emotionalTone: string;

  systemStability: number;
};

export type GlobalConsciousStream = {
  state: ConsciousState;

  coherenceIndex: number;

  driftLevel: number;

  timestamp: number;
};

// =========================
// HELPERS
// =========================
function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}

// =========================
// MAIN STREAM ENGINE
// =========================
export function runGlobalConsciousStreamIntegrationLoop(
  selfModel: SyntheticSelfModel,
  meta: MetaCognitionResult,
  executive: ExecutiveResult,
  memory: MemoryGravityResult,
  objective: ObjectiveSynthesisResult,
  monologue: MonologueLoopResult,
  field: CognitiveFieldDynamicsResult
): GlobalConsciousStream {

  // =========================
  // 1. AWARENESS VECTOR
  // =========================
  const awarenessVector =
    clamp(
      (selfModel.selfConfidence +
        meta.metaStability +
        executive.systemCoherence) / 3
    );

  // =========================
  // 2. IDENTITY COHERENCE
  // =========================
  const identityCoherence =
    clamp(
      selfModel.selfContinuity *
        executive.systemCoherence
    );

  // =========================
  // 3. NARRATIVE FLOW
  // =========================
  const narrativeFlow =
    monologue.dominantFlow ||
    executive.decision.finalIntent;

  // =========================
  // 4. DOMINANT FOCUS
  // =========================
  const dominantFocus =
    executive.decision.selectedObjective ||
    objective.dominantObjective?.goal ||
    "idle_stream";

  // =========================
  // 5. EMOTIONAL TONE (EMERGENT)
  // =========================
  const emotionalTone =
    field.driftVector.emotional > 0.6
      ? "unstable_tension"
      : meta.state.reasoningMode === "reflective"
        ? "deep_reflection"
        : "balanced_processing";

  // =========================
  // 6. SYSTEM STABILITY
  // =========================
  const systemStability =
    clamp(
      selfModel.selfStateStability *
        meta.metaStability *
        (1 - field.driftVector.intensity * 0.4)
    );

  // =========================
  // 7. DRIFT LEVEL
  // =========================
  const driftLevel =
    clamp(field.driftVector.intensity);

  // =========================
  // RETURN GLOBAL STATE
  // =========================
  return {
    state: {
      awarenessVector,
      identityCoherence,
      narrativeFlow,
      dominantFocus,
      emotionalTone,
      systemStability,
    },

    coherenceIndex: clamp(
      (awarenessVector +
        identityCoherence +
        systemStability) / 3
    ),

    driftLevel,

    timestamp: Date.now(),
  };
}