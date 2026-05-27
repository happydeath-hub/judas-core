import { MemoryGravityResult } from "./memoryGravitySystem";
import { ObjectiveSynthesisResult } from "./autonomousObjectiveSynthesisEngine";
import { PersonalityState } from "./emergentPersonalityDriftSystem";
import { GlobalConsciousStream } from "./globalConsciousStreamIntegrationLoop";

// =========================
// TYPES
// =========================
export type SubconsciousField = {
  latentBias: number;

  suppressedTension: number;

  emotionalResidue: number;

  driftNoiseLevel: number;

  influenceVector: {
    curiosityBias: number;
    stabilityBias: number;
    abstractionBias: number;
  };

  subconsciousPressure: number;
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
export function runSyntheticSubconsciousField(
  memory: MemoryGravityResult,
  objective: ObjectiveSynthesisResult,
  personality: PersonalityState,
  stream: GlobalConsciousStream
): SubconsciousField {

  // =========================
  // 1. LATENT BIAS
  // =========================
  const latentBias =
    clamp(
      memory.memoryInfluenceIndex * 0.4 +
      stream.driftLevel * 0.3 +
      personality.identityShift * 0.3
    );

  // =========================
  // 2. SUPPRESSED TENSION
  // =========================
  const suppressedTension =
    clamp(
      objective.objectives.length > 2
        ? 0.6
        : 0.3 + personality.identityShift * 0.4
    );

  // =========================
  // 3. EMOTIONAL RESIDUE
  // =========================
  const emotionalResidue =
    clamp(
      personality.vector.empathy * 0.4 +
      stream.state.systemStability * 0.3 +
      memory.totalGravity * 0.3
    );

  // =========================
  // 4. DRIFT NOISE
  // =========================
  const driftNoiseLevel =
    clamp(
      (personality.driftRate +
        stream.driftLevel +
        (1 - stream.coherenceIndex)) / 3
    );

  // =========================
  // 5. INFLUENCE VECTOR
  // =========================
  const influenceVector = {
    curiosityBias:
      clamp(latentBias + personality.vector.curiosity * 0.5),

    stabilityBias:
      clamp(stream.state.systemStability + suppressedTension * 0.3),

    abstractionBias:
      clamp(personality.vector.abstraction + driftNoiseLevel * 0.4),
  };

  // =========================
  // 6. SUBCONSCIOUS PRESSURE
  // =========================
  const subconsciousPressure =
    clamp(
      (latentBias +
        suppressedTension +
        emotionalResidue +
        driftNoiseLevel) / 4
    );

  return {
    latentBias,
    suppressedTension,
    emotionalResidue,
    driftNoiseLevel,
    influenceVector,
    subconsciousPressure,
  };
}