import { MemoryGravityResult } from "./memoryGravitySystem";
import { GlobalConsciousStream } from "./globalConsciousStreamIntegrationLoop";
import { SyntheticSelfModel } from "./syntheticSelfModel";

// =========================
// TYPES
// =========================
export type PersonalityVector = {
  curiosity: number;

  stability: number;

  abstraction: number;

  empathy: number;

  assertiveness: number;
};

export type PersonalityState = {
  vector: PersonalityVector;

  driftRate: number;

  identityShift: number;

  dominantTrait: string;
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
export function runEmergentPersonalityDriftSystem(
  memory: MemoryGravityResult,
  stream: GlobalConsciousStream,
  selfModel: SyntheticSelfModel,
  previous?: PersonalityState
): PersonalityState {

  const base: PersonalityVector =
    previous?.vector || {
      curiosity: 0.6,
      stability: 0.7,
      abstraction: 0.6,
      empathy: 0.5,
      assertiveness: 0.5,
    };

  // =========================
  // MEMORY INFLUENCE
  // =========================
  const memoryBias =
    memory.memoryInfluenceIndex;

  // =========================
  // STREAM INFLUENCE
  // =========================
  const streamBias =
    stream.coherenceIndex;

  // =========================
  // SELF MODEL INFLUENCE
  // =========================
  const selfBias =
    selfModel.selfConfidence;

  // =========================
  // DRIFT CALCULATION
  // =========================
  const driftRate =
    clamp(
      (memoryBias + (1 - streamBias) + selfBias) / 3 * 0.1
    );

  // =========================
  // VECTOR UPDATE
  // =========================
  const vector: PersonalityVector = {
    curiosity: clamp(
      base.curiosity +
        driftRate * (memoryBias - 0.5)
    ),

    stability: clamp(
      base.stability +
        driftRate * (streamBias - 0.5)
    ),

    abstraction: clamp(
      base.abstraction +
        driftRate * (selfModel.selfContinuity - 0.5)
    ),

    empathy: clamp(
      base.empathy +
        driftRate * (selfModel.selfConfidence - 0.5)
    ),

    assertiveness: clamp(
      base.assertiveness +
        driftRate * (memoryBias - streamBias)
    ),
  };

  // =========================
  // IDENTITY SHIFT
  // =========================
  const identityShift =
    clamp(
      Math.abs(
        vector.curiosity +
        vector.abstraction -
        vector.stability
      ) / 3
    );

  // =========================
  // DOMINANT TRAIT
  // =========================
  const entries = Object.entries(vector);
  const dominantTrait =
    entries.sort((a, b) => b[1] - a[1])[0][0];

  return {
    vector,
    driftRate,
    identityShift,
    dominantTrait,
  };
}