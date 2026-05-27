import { SyntheticSelfModel } from "./syntheticSelfModel";
import { MetaCognitionResult } from "./metaCognitionControlLayer";
import { ObjectiveSynthesisResult } from "./autonomousObjectiveSynthesisEngine";
import { MemoryGravityResult } from "./memoryGravitySystem";
import { CognitiveFieldDynamicsResult } from "./cognitiveFieldDynamicsEngine";
import { MonologueLoopResult } from "./internalMonologueLoopEvolution";

// =========================
// TYPES
// =========================
export type ExecutiveDecision = {
  selectedMode: string;

  selectedObjective: string;

  selectedThought: string;

  confidence: number;

  stabilityScore: number;

  finalIntent: string;
};

export type ExecutiveResult = {
  decision: ExecutiveDecision;

  arbitrationLog: string[];

  systemCoherence: number;
};

// =========================
// HELPERS
// =========================
function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}

// =========================
// CORE ARBITRATION ENGINE
// =========================
export function runExecutiveCognitiveArbitrationLayer(
  selfModel: SyntheticSelfModel,
  meta: MetaCognitionResult,
  objective: ObjectiveSynthesisResult,
  memory: MemoryGravityResult,
  field: CognitiveFieldDynamicsResult,
  monologue: MonologueLoopResult
): ExecutiveResult {

  const log: string[] = [];

  // =========================
  // 1. MODE SELECTION (META PRIORITY)
  // =========================
  const mode = meta.state.reasoningMode;
  log.push(`Selected reasoning mode: ${mode}`);

  // =========================
  // 2. OBJECTIVE SELECTION
  // =========================
  const selectedObjective =
    objective.dominantObjective?.goal ||
    "idle_cognition";

  log.push(`Selected objective: ${selectedObjective}`);

  // =========================
  // 3. THOUGHT SELECTION
  // =========================
  const selectedThought =
    monologue.cycles[monologue.cycles.length - 1]?.thought ||
    "baseline_thought";

  log.push(`Selected thought: ${selectedThought}`);

  // =========================
  // 4. CONFIDENCE CALCULATION
  // =========================
  const confidence =
    clamp(
      (selfModel.selfConfidence +
        meta.metaStability +
        memory.memoryInfluenceIndex) / 3
    );

  // =========================
  // 5. STABILITY SCORE
  // =========================
  const stabilityScore =
    clamp(
      selfModel.selfStateStability *
        meta.metaStability *
        (1 - field.driftVector.intensity * 0.5)
    );

  // =========================
  // 6. FINAL INTENT SYNTHESIS
  // =========================
  const finalIntent =
    `${mode} | ${selectedObjective} | focus_on: ${selectedThought}`;

  // =========================
  // 7. SYSTEM COHERENCE
  // =========================
  const systemCoherence =
    clamp(
      (confidence + stabilityScore + selfModel.selfContinuity) / 3
    );

  return {
    decision: {
      selectedMode: mode,
      selectedObjective,
      selectedThought,
      confidence,
      stabilityScore,
      finalIntent,
    },

    arbitrationLog: log,

    systemCoherence,
  };
}