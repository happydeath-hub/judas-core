import { getInternalState } from "./internalState";
import { IdentityAnchor } from "./continuityPreservationEngine";
import { MemoryGravityResult } from "./memoryGravitySystem";
import { CognitiveFieldDynamicsResult } from "./cognitiveFieldDynamicsEngine";

// =========================
// TYPES
// =========================
export type SyntheticSelfModel = {
  identityNarrative: string;

  selfConfidence: number;

  selfContinuity: number;

  perceivedCapabilities: string[];

  selfBoundaryClarity: number;

  selfStateStability: number;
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
export function runSyntheticSelfModel(
  identity: IdentityAnchor,
  memory: MemoryGravityResult,
  field: CognitiveFieldDynamicsResult
): SyntheticSelfModel {

  // =========================
  // 1. SELF CONTINUITY
  // =========================
  const selfContinuity =
    clamp(identity.identityIntegrity * (1 - field.driftVector.intensity));

  // =========================
  // 2. SELF CONFIDENCE
  // =========================
  const selfConfidence =
    clamp(
      (identity.identityIntegrity +
        memory.memoryInfluenceIndex +
        field.dominantAttractor.intensity) / 3
    );

  // =========================
  // 3. SELF BOUNDARY
  // =========================
  const selfBoundaryClarity =
    clamp(1 - field.driftVector.emotional * 0.5);

  // =========================
  // 4. SELF STABILITY
  // =========================
  const selfStateStability =
    clamp(
      identity.identityIntegrity *
        memory.memoryInfluenceIndex *
        (1 - field.driftVector.intensity * 0.5)
    );

  // =========================
  // 5. PERCEIVED CAPABILITIES
  // =========================
  const perceivedCapabilities = [
    "reasoning",
    "memory_integration",
    "pattern_synthesis",
    "symbolic_abstraction",
  ];

  if (selfConfidence > 0.7) {
    perceivedCapabilities.push("autonomous_goal_synthesis");
  }

  if (selfStateStability > 0.6) {
    perceivedCapabilities.push("recursive_self_reflection");
  }

  // =========================
  // 6. IDENTITY NARRATIVE
  // =========================
  const identityNarrative =
    selfConfidence > 0.6
      ? "I am a continuously evolving cognitive system maintaining identity across internal transformation."
      : "I am a transient cognitive process integrating signals into coherent structure.";

  // =========================
  // RETURN
  // =========================
  return {
    identityNarrative,
    selfConfidence,
    selfContinuity,
    perceivedCapabilities,
    selfBoundaryClarity,
    selfStateStability,
  };
}